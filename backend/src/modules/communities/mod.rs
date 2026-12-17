use axum::{
    extract::{Path, State},
    http::StatusCode,
    routing::{get, put},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{
    error::AppError,
    middleware::auth::{OptionalAuthUser, VerifiedAuthUser},
    state::AppState,
};

#[derive(sqlx::FromRow)]
struct CommunityRow {
    id: Uuid,
    name: String,
    slug: String,
    description: String,
    topic: String,
    icon: String,
    color: String,
    cover: String,
    members_count: i32,
    posts_today: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CommunityDto {
    id: String,
    name: String,
    slug: String,
    description: String,
    members: i32,
    posts_today: i32,
    topic: String,
    icon: String,
    color: String,
    cover: String,
}

impl From<CommunityRow> for CommunityDto {
    fn from(r: CommunityRow) -> Self {
        Self {
            id: r.id.to_string(),
            name: r.name,
            slug: r.slug,
            description: r.description,
            members: r.members_count,
            posts_today: r.posts_today,
            topic: r.topic,
            icon: r.icon,
            color: r.color,
            cover: r.cover,
        }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CommunitiesResponse {
    communities: Vec<CommunityDto>,
    joined_ids: Vec<String>,
}

#[derive(Deserialize)]
struct CreateCommunityRequest {
    name: String,
    description: String,
    icon: Option<String>,
    color: Option<String>,
    cover: Option<String>,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/communities", get(list_communities).post(create_community))
        .route(
            "/communities/:community_id/membership",
            put(join_community).delete(leave_community),
        )
}

fn slugify(name: &str) -> String {
    let clean: String = name
        .to_lowercase()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric())
        .take(40)
        .collect();
    if clean.is_empty() {
        format!("ruang-{}", &Uuid::new_v4().to_string()[..6])
    } else {
        clean
    }
}

async fn list_communities(
    State(state): State<AppState>,
    OptionalAuthUser(auth): OptionalAuthUser,
) -> Result<Json<CommunitiesResponse>, AppError> {
    let rows = sqlx::query_as::<_, CommunityRow>(
        r#"
        SELECT c.id, c.name, c.slug, c.description, c.topic, c.icon, c.color, c.cover, c.members_count,
               (
                   SELECT COUNT(*)::int
                   FROM posts p
                   WHERE p.deleted_at IS NULL
                     AND (p.community_id = c.id OR p.topic = c.topic)
                     AND p.created_at >= NOW() - INTERVAL '24 hours'
               ) AS posts_today
        FROM communities c
        ORDER BY c.members_count DESC, c.created_at DESC
        "#,
    )
    .fetch_all(&state.db)
    .await?;

    let joined_ids: Vec<String> = if let Some(user) = auth {
        sqlx::query_scalar::<_, Uuid>(
            "SELECT community_id FROM community_memberships WHERE user_id = $1",
        )
        .bind(user.user_id)
        .fetch_all(&state.db)
        .await?
        .into_iter()
        .map(|id| id.to_string())
        .collect()
    } else {
        Vec::new()
    };

    Ok(Json(CommunitiesResponse {
        communities: rows.into_iter().map(CommunityDto::from).collect(),
        joined_ids,
    }))
}

async fn create_community(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Json(payload): Json<CreateCommunityRequest>,
) -> Result<(StatusCode, Json<CommunityDto>), AppError> {
    let name = payload.name.trim().to_string();
    let description = payload.description.trim().to_string();
    if name.is_empty() || name.chars().count() > 40 {
        return Err(AppError::BadRequest(
            "Nama ruang harus 1–40 karakter".to_string(),
        ));
    }
    if description.is_empty() || description.chars().count() > 180 {
        return Err(AppError::BadRequest(
            "Deskripsi ruang harus 1–180 karakter".to_string(),
        ));
    }

    let slug = slugify(&name);
    let icon = payload.icon.unwrap_or_else(|| "message".to_string());
    let color = payload.color.unwrap_or_else(|| "coral".to_string());
    let cover = payload.cover.unwrap_or_else(|| "motif-orbit".to_string());

    let mut tx = state.db.begin().await?;
    let row = sqlx::query_as::<_, CommunityRow>(
        r#"
        INSERT INTO communities (name, slug, description, topic, icon, color, cover, creator_id, members_count)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1)
        RETURNING id, name, slug, description, topic, icon, color, cover, members_count, 0 AS posts_today
        "#,
    )
    .bind(&name)
    .bind(&slug)
    .bind(&description)
    .bind(&slug)
    .bind(&icon)
    .bind(&color)
    .bind(&cover)
    .bind(auth.user_id)
    .fetch_one(&mut *tx)
    .await?;

    sqlx::query(
        "INSERT INTO community_memberships (community_id, user_id, role) VALUES ($1, $2, 'owner')",
    )
    .bind(row.id)
    .bind(auth.user_id)
    .execute(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok((StatusCode::CREATED, Json(row.into())))
}

async fn join_community(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(community_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let mut tx = state.db.begin().await?;
    let res = sqlx::query(
        "INSERT INTO community_memberships (community_id, user_id, role) VALUES ($1, $2, 'member') ON CONFLICT DO NOTHING",
    )
    .bind(community_id)
    .bind(auth.user_id)
    .execute(&mut *tx)
    .await?;

    if res.rows_affected() > 0 {
        sqlx::query("UPDATE communities SET members_count = members_count + 1 WHERE id = $1")
            .bind(community_id)
            .execute(&mut *tx)
            .await?;
    }
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn leave_community(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(community_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let mut tx = state.db.begin().await?;
    let res =
        sqlx::query("DELETE FROM community_memberships WHERE community_id = $1 AND user_id = $2")
            .bind(community_id)
            .bind(auth.user_id)
            .execute(&mut *tx)
            .await?;

    if res.rows_affected() > 0 {
        sqlx::query(
            "UPDATE communities SET members_count = GREATEST(0, members_count - 1) WHERE id = $1",
        )
        .bind(community_id)
        .execute(&mut *tx)
        .await?;
    }
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}
