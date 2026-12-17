use axum::{
    extract::{Path, State},
    http::StatusCode,
    routing::put,
    Router,
};
use uuid::Uuid;

use crate::{
    error::AppError, middleware::auth::VerifiedAuthUser,
    modules::notifications::record_notification, state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route(
            "/users/:user_id/follow",
            put(follow_user).delete(unfollow_user),
        )
        .route("/users/:user_id/mute", put(mute_user).delete(unmute_user))
        .route(
            "/users/:user_id/block",
            put(block_user).delete(unblock_user),
        )
}

async fn follow_user(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(target_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    if auth.user_id == target_id {
        return Err(AppError::BadRequest(
            "Tidak dapat mengikuti akun sendiri".to_string(),
        ));
    }

    let blocked: bool = sqlx::query_scalar(
        r#"
        SELECT EXISTS(
            SELECT 1 FROM blocks
            WHERE (blocker_id = $1 AND blocked_id = $2)
               OR (blocker_id = $2 AND blocked_id = $1)
        )
        "#,
    )
    .bind(auth.user_id)
    .bind(target_id)
    .fetch_one(&state.db)
    .await?;

    if blocked {
        return Err(AppError::Forbidden("Akun tidak dapat diikuti".to_string()));
    }

    let res = sqlx::query(
        "INSERT INTO follows (follower_id, followed_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    )
    .bind(auth.user_id)
    .bind(target_id)
    .execute(&state.db)
    .await?;

    if res.rows_affected() > 0 {
        record_notification(&state.db, target_id, auth.user_id, "follow", None, None).await;
    }

    Ok(StatusCode::NO_CONTENT)
}

async fn unfollow_user(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(target_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    sqlx::query("DELETE FROM follows WHERE follower_id = $1 AND followed_id = $2")
        .bind(auth.user_id)
        .bind(target_id)
        .execute(&state.db)
        .await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn mute_user(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(target_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    if auth.user_id == target_id {
        return Err(AppError::BadRequest(
            "Tidak dapat menyenyapkan akun sendiri".to_string(),
        ));
    }
    sqlx::query("INSERT INTO mutes (muter_id, muted_id) VALUES ($1, $2) ON CONFLICT DO NOTHING")
        .bind(auth.user_id)
        .bind(target_id)
        .execute(&state.db)
        .await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn unmute_user(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(target_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    sqlx::query("DELETE FROM mutes WHERE muter_id = $1 AND muted_id = $2")
        .bind(auth.user_id)
        .bind(target_id)
        .execute(&state.db)
        .await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn block_user(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(target_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    if auth.user_id == target_id {
        return Err(AppError::BadRequest(
            "Tidak dapat memblokir akun sendiri".to_string(),
        ));
    }
    let mut tx = state.db.begin().await?;
    sqlx::query(
        "INSERT INTO blocks (blocker_id, blocked_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    )
    .bind(auth.user_id)
    .bind(target_id)
    .execute(&mut *tx)
    .await?;
    sqlx::query(
        r#"
        DELETE FROM follows
        WHERE (follower_id = $1 AND followed_id = $2)
           OR (follower_id = $2 AND followed_id = $1)
        "#,
    )
    .bind(auth.user_id)
    .bind(target_id)
    .execute(&mut *tx)
    .await?;
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn unblock_user(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(target_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    sqlx::query("DELETE FROM blocks WHERE blocker_id = $1 AND blocked_id = $2")
        .bind(auth.user_id)
        .bind(target_id)
        .execute(&state.db)
        .await?;
    Ok(StatusCode::NO_CONTENT)
}
