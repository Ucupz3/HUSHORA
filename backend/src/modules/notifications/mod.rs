use axum::{
    extract::{Path, State},
    http::StatusCode,
    routing::{get, patch, post},
    Json, Router,
};
use chrono::{DateTime, Utc};
use serde::Serialize;
use sqlx::PgPool;
use std::collections::HashSet;
use uuid::Uuid;

use crate::{
    error::AppError,
    middleware::auth::{AuthUser, VerifiedAuthUser},
    modules::{
        stories::format_relative_time,
        users::{UserDto, UserRow},
    },
    state::AppState,
};

#[derive(sqlx::FromRow)]
struct NotificationRow {
    id: Uuid,
    actor_id: Uuid,
    kind: String,
    post_id: Option<Uuid>,
    text: Option<String>,
    is_read: bool,
    created_at: DateTime<Utc>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ActivityItemDto {
    id: String,
    #[serde(rename = "type")]
    kind: String,
    actor_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    post_id: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    text: Option<String>,
    created_at: String,
    read: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct NotificationsResponse {
    items: Vec<ActivityItemDto>,
    users: Vec<UserDto>,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/notifications", get(list_notifications))
        .route("/notifications/read-all", post(mark_all_read))
        .route("/notifications/:notification_id/read", patch(mark_one_read))
}

pub async fn record_notification(
    db: &PgPool,
    recipient_id: Uuid,
    actor_id: Uuid,
    kind: &str,
    post_id: Option<Uuid>,
    text: Option<&str>,
) {
    if recipient_id == actor_id {
        return;
    }

    let suppressed: bool = sqlx::query_scalar(
        r#"
        SELECT EXISTS(
            SELECT 1 FROM blocks
            WHERE (blocker_id = $1 AND blocked_id = $2)
               OR (blocker_id = $2 AND blocked_id = $1)
        ) OR EXISTS(
            SELECT 1 FROM mutes
            WHERE muter_id = $1 AND muted_id = $2
        )
        "#,
    )
    .bind(recipient_id)
    .bind(actor_id)
    .fetch_one(db)
    .await
    .unwrap_or(false);

    if suppressed {
        return;
    }

    let clipped = text.map(|t| t.chars().take(240).collect::<String>());
    let _ = sqlx::query(
        r#"
        INSERT INTO notifications (recipient_id, actor_id, kind, post_id, text)
        VALUES ($1, $2, $3, $4, $5)
        "#,
    )
    .bind(recipient_id)
    .bind(actor_id)
    .bind(kind)
    .bind(post_id)
    .bind(clipped)
    .execute(db)
    .await;
}

async fn list_notifications(
    State(state): State<AppState>,
    auth: AuthUser,
) -> Result<Json<NotificationsResponse>, AppError> {
    let rows = sqlx::query_as::<_, NotificationRow>(
        r#"
        SELECT n.id, n.actor_id, n.kind, n.post_id, n.text, n.is_read, n.created_at
        FROM notifications n
        WHERE n.recipient_id = $1
          AND NOT EXISTS (
              SELECT 1 FROM blocks b
              WHERE (b.blocker_id = $1 AND b.blocked_id = n.actor_id)
                 OR (b.blocker_id = n.actor_id AND b.blocked_id = $1)
          )
        ORDER BY n.created_at DESC
        LIMIT 50
        "#,
    )
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;

    let actor_ids: Vec<Uuid> = rows
        .iter()
        .map(|r| r.actor_id)
        .collect::<HashSet<_>>()
        .into_iter()
        .collect();

    let users: Vec<UserDto> = if actor_ids.is_empty() {
        Vec::new()
    } else {
        sqlx::query_as::<_, UserRow>(
            "SELECT id, name, username, avatar_url, bio, interests, verified FROM users WHERE id = ANY($1)",
        )
        .bind(&actor_ids)
        .fetch_all(&state.db)
        .await?
        .into_iter()
        .map(UserDto::from)
        .collect()
    };

    let items = rows
        .into_iter()
        .map(|r| ActivityItemDto {
            id: r.id.to_string(),
            kind: r.kind,
            actor_id: r.actor_id.to_string(),
            post_id: r.post_id.map(|id| id.to_string()),
            text: r.text,
            created_at: format_relative_time(r.created_at),
            read: r.is_read,
        })
        .collect();

    Ok(Json(NotificationsResponse { items, users }))
}

async fn mark_one_read(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(notification_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    sqlx::query("UPDATE notifications SET is_read = TRUE WHERE id = $1 AND recipient_id = $2")
        .bind(notification_id)
        .bind(auth.user_id)
        .execute(&state.db)
        .await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn mark_all_read(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
) -> Result<StatusCode, AppError> {
    sqlx::query(
        "UPDATE notifications SET is_read = TRUE WHERE recipient_id = $1 AND is_read = FALSE",
    )
    .bind(auth.user_id)
    .execute(&state.db)
    .await?;
    Ok(StatusCode::NO_CONTENT)
}
