use axum::{extract::State, http::StatusCode, routing::post, Json, Router};
use serde::Deserialize;
use uuid::Uuid;

use crate::{error::AppError, middleware::auth::VerifiedAuthUser, state::AppState};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CreateReportRequest {
    target_type: String,
    target_id: Uuid,
    reason: String,
    details: Option<String>,
}

pub fn router() -> Router<AppState> {
    Router::new().route("/reports", post(create_report))
}

async fn create_report(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Json(payload): Json<CreateReportRequest>,
) -> Result<StatusCode, AppError> {
    if !matches!(payload.target_type.as_str(), "post" | "reply" | "user") {
        return Err(AppError::BadRequest("targetType tidak valid".to_string()));
    }

    let mut tx = state.db.begin().await?;
    sqlx::query(
        r#"
        INSERT INTO reports (reporter_id, target_type, target_id, reason, details)
        VALUES ($1, $2, $3, $4, $5)
        "#,
    )
    .bind(auth.user_id)
    .bind(&payload.target_type)
    .bind(payload.target_id)
    .bind(payload.reason.trim().chars().take(40).collect::<String>())
    .bind(
        payload
            .details
            .unwrap_or_default()
            .trim()
            .chars()
            .take(500)
            .collect::<String>(),
    )
    .execute(&mut *tx)
    .await?;

    sqlx::query(
        "INSERT INTO audit_events (actor_id, action, target_type, target_id) VALUES ($1, 'report.created', $2, $3)",
    )
    .bind(auth.user_id)
    .bind(&payload.target_type)
    .bind(payload.target_id)
    .execute(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(StatusCode::CREATED)
}
