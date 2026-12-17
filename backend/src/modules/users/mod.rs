use axum::{
    extract::{Path, Query, State},
    routing::get,
    Json, Router,
};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use uuid::Uuid;

use crate::{
    error::AppError,
    middleware::auth::{AuthUser, OptionalAuthUser, VerifiedAuthUser},
    modules::stories::{hydrate_posts, PostDto, PostRow},
    state::AppState,
};

#[derive(sqlx::FromRow, Clone, Debug)]
pub struct UserRow {
    pub id: Uuid,
    pub name: String,
    pub username: String,
    pub avatar_url: String,
    pub bio: String,
    pub interests: Vec<String>,
    pub verified: bool,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct UserDto {
    pub id: String,
    pub name: String,
    pub username: String,
    pub avatar: String,
    pub bio: String,
    pub interests: Vec<String>,
    pub verified: bool,
}

impl From<UserRow> for UserDto {
    fn from(row: UserRow) -> Self {
        Self {
            id: row.id.to_string(),
            name: row.name,
            username: row.username,
            avatar: row.avatar_url,
            bio: row.bio,
            interests: row.interests,
            verified: row.verified,
        }
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct MeResponse {
    user: UserDto,
    csrf_token: String,
    followed_ids: Vec<String>,
    muted_ids: Vec<String>,
    blocked_ids: Vec<String>,
    joined_ids: Vec<String>,
    followers_count: i32,
    following_count: i32,
    collections: Vec<String>,
    saved_collections: HashMap<String, Vec<String>>,
}

#[derive(Deserialize)]
struct UpdateMeRequest {
    name: Option<String>,
    username: Option<String>,
    bio: Option<String>,
    interests: Option<Vec<String>>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ProfileResponse {
    user: UserDto,
    followers_count: i32,
    following_count: i32,
    posts: Vec<PostDto>,
    users: Vec<UserDto>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct TrendingTopicDto {
    tag: String,
    posts: i32,
    note: String,
}

#[derive(Deserialize)]
struct DiscoverQuery {
    q: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DiscoverResponse {
    people: Vec<UserDto>,
    posts: Vec<PostDto>,
    users: Vec<UserDto>,
    trending: Vec<TrendingTopicDto>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SavedPostsResponse {
    items: Vec<PostDto>,
    users: Vec<UserDto>,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/me", get(get_me).patch(update_me))
        .route("/users/suggestions", get(get_suggestions))
        .route("/users/:username", get(get_profile_by_username))
        .route("/discover", get(get_discover))
        .route("/saved", get(get_saved_posts))
}

async fn get_me(
    State(state): State<AppState>,
    auth: AuthUser,
) -> Result<Json<MeResponse>, AppError> {
    let user = sqlx::query_as::<_, UserRow>(
        "SELECT id, name, username, avatar_url, bio, interests, verified FROM users WHERE id = $1",
    )
    .bind(auth.user_id)
    .fetch_one(&state.db)
    .await?;

    let followed_ids: Vec<String> =
        sqlx::query_scalar::<_, Uuid>("SELECT followed_id FROM follows WHERE follower_id = $1")
            .bind(auth.user_id)
            .fetch_all(&state.db)
            .await?
            .into_iter()
            .map(|id| id.to_string())
            .collect();

    let followers_count: i32 =
        sqlx::query_scalar("SELECT COUNT(*)::int FROM follows WHERE followed_id = $1")
            .bind(auth.user_id)
            .fetch_one(&state.db)
            .await?;

    let following_count = followed_ids.len() as i32;

    let muted_ids: Vec<String> =
        sqlx::query_scalar::<_, Uuid>("SELECT muted_id FROM mutes WHERE muter_id = $1")
            .bind(auth.user_id)
            .fetch_all(&state.db)
            .await?
            .into_iter()
            .map(|id| id.to_string())
            .collect();

    let blocked_ids: Vec<String> =
        sqlx::query_scalar::<_, Uuid>("SELECT blocked_id FROM blocks WHERE blocker_id = $1")
            .bind(auth.user_id)
            .fetch_all(&state.db)
            .await?
            .into_iter()
            .map(|id| id.to_string())
            .collect();

    let joined_ids: Vec<String> = sqlx::query_scalar::<_, Uuid>(
        "SELECT community_id FROM community_memberships WHERE user_id = $1",
    )
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?
    .into_iter()
    .map(|id| id.to_string())
    .collect();

    let mut collections: Vec<String> = sqlx::query_scalar::<_, String>(
        "SELECT name FROM bookmark_collections WHERE user_id = $1 ORDER BY created_at ASC",
    )
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;

    if collections.is_empty() {
        collections = vec!["Favorit".to_string()];
    }

    let bookmark_rows = sqlx::query_as::<_, (String, Uuid)>(
        r#"
        SELECT bc.name, b.post_id
        FROM bookmarks b
        JOIN bookmark_collections bc ON bc.id = b.collection_id
        WHERE b.user_id = $1
        ORDER BY b.created_at DESC
        "#,
    )
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;

    let mut saved_collections: HashMap<String, Vec<String>> = HashMap::new();
    for (col_name, post_id) in bookmark_rows {
        saved_collections
            .entry(col_name)
            .or_default()
            .push(post_id.to_string());
    }

    Ok(Json(MeResponse {
        user: user.into(),
        csrf_token: auth.csrf_token,
        followed_ids,
        muted_ids,
        blocked_ids,
        joined_ids,
        followers_count,
        following_count,
        collections,
        saved_collections,
    }))
}

async fn update_me(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Json(payload): Json<UpdateMeRequest>,
) -> Result<Json<UserDto>, AppError> {
    if let Some(ref name) = payload.name {
        let trimmed = name.trim();
        if trimmed.is_empty() || trimmed.chars().count() > 60 {
            return Err(AppError::BadRequest("Nama harus 1–60 karakter".to_string()));
        }
    }

    if let Some(ref username) = payload.username {
        let valid = username.len() >= 3
            && username.len() <= 30
            && username.to_lowercase() != "suggestions"
            && username
                .chars()
                .all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '_');
        if !valid {
            return Err(AppError::BadRequest(
                "Username hanya boleh huruf, angka, titik, atau garis bawah (3–30 karakter)"
                    .to_string(),
            ));
        }
    }

    if let Some(ref bio) = payload.bio {
        if bio.chars().count() > 160 {
            return Err(AppError::BadRequest(
                "Bio maksimal 160 karakter".to_string(),
            ));
        }
    }

    let updated = sqlx::query_as::<_, UserRow>(
        r#"
        UPDATE users
        SET name = COALESCE($2, name),
            username = COALESCE($3, username),
            bio = COALESCE($4, bio),
            interests = COALESCE($5, interests),
            updated_at = NOW()
        WHERE id = $1
        RETURNING id, name, username, avatar_url, bio, interests, verified
        "#,
    )
    .bind(auth.user_id)
    .bind(payload.name.map(|v| v.trim().to_string()))
    .bind(payload.username)
    .bind(payload.bio)
    .bind(payload.interests)
    .fetch_one(&state.db)
    .await?;

    Ok(Json(updated.into()))
}

async fn get_suggestions(
    State(state): State<AppState>,
    OptionalAuthUser(auth): OptionalAuthUser,
) -> Result<Json<Vec<UserDto>>, AppError> {
    let viewer_id = auth.map(|a| a.user_id);
    let rows = sqlx::query_as::<_, UserRow>(
        r#"
        SELECT u.id, u.name, u.username, u.avatar_url, u.bio, u.interests, u.verified
        FROM users u
        WHERE u.status = 'active'
          AND ($1::uuid IS NULL OR u.id <> $1)
          AND ($1::uuid IS NULL OR NOT EXISTS (
                SELECT 1 FROM blocks b
                WHERE (b.blocker_id = $1 AND b.blocked_id = u.id)
                   OR (b.blocker_id = u.id AND b.blocked_id = $1)
          ))
        ORDER BY u.created_at DESC
        LIMIT 6
        "#,
    )
    .bind(viewer_id)
    .fetch_all(&state.db)
    .await?;

    Ok(Json(rows.into_iter().map(UserDto::from).collect()))
}

async fn get_profile_by_username(
    State(state): State<AppState>,
    OptionalAuthUser(auth): OptionalAuthUser,
    Path(username): Path<String>,
) -> Result<Json<ProfileResponse>, AppError> {
    let viewer_id = auth.map(|a| a.user_id);
    let target = sqlx::query_as::<_, UserRow>(
        r#"
        SELECT id, name, username, avatar_url, bio, interests, verified
        FROM users
        WHERE LOWER(username) = LOWER($1) AND status = 'active'
        "#,
    )
    .bind(&username)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Profil tidak ditemukan".to_string()))?;

    let is_owner = viewer_id == Some(target.id);

    let followers_count: i32 =
        sqlx::query_scalar("SELECT COUNT(*)::int FROM follows WHERE followed_id = $1")
            .bind(target.id)
            .fetch_one(&state.db)
            .await?;

    let following_count: i32 =
        sqlx::query_scalar("SELECT COUNT(*)::int FROM follows WHERE follower_id = $1")
            .bind(target.id)
            .fetch_one(&state.db)
            .await?;

    // Sembunyikan postingan anonim di profil publik orang lain
    let post_rows = sqlx::query_as::<_, PostRow>(
        r#"
        SELECT p.id, p.author_id, p.community_id, p.content, p.topic, p.is_anonymous,
               p.music_id, p.likes_count, p.replies_count, p.reposts_count, p.pinned, p.created_at
        FROM posts p
        WHERE p.author_id = $1
          AND p.deleted_at IS NULL
          AND ($2::bool OR p.is_anonymous = FALSE)
        ORDER BY p.created_at DESC, p.id DESC
        LIMIT 30
        "#,
    )
    .bind(target.id)
    .bind(is_owner)
    .fetch_all(&state.db)
    .await?;

    let (posts, mut users) = hydrate_posts(&state, post_rows, viewer_id).await?;
    let target_dto: UserDto = target.into();
    if !users.iter().any(|u| u.id == target_dto.id) {
        users.push(target_dto.clone());
    }

    Ok(Json(ProfileResponse {
        user: target_dto,
        followers_count,
        following_count,
        posts,
        users,
    }))
}

async fn get_discover(
    State(state): State<AppState>,
    OptionalAuthUser(auth): OptionalAuthUser,
    Query(query): Query<DiscoverQuery>,
) -> Result<Json<DiscoverResponse>, AppError> {
    let viewer_id = auth.map(|a| a.user_id);
    let raw_q = query.q.unwrap_or_default().trim().to_string();
    let clean_q = raw_q.trim_start_matches('#');

    let topic_rows = sqlx::query_as::<_, (String, i32)>(
        r#"
        SELECT topic, COUNT(*)::int AS cnt
        FROM posts
        WHERE deleted_at IS NULL
        GROUP BY topic
        ORDER BY cnt DESC, MAX(created_at) DESC
        LIMIT 6
        "#,
    )
    .fetch_all(&state.db)
    .await?;

    let trending: Vec<TrendingTopicDto> = topic_rows
        .into_iter()
        .map(|(tag, posts)| TrendingTopicDto {
            note: format!("Topik #{tag} sedang dibicarakan"),
            tag,
            posts,
        })
        .collect();

    let (people, post_rows) = if clean_q.is_empty() {
        let latest = sqlx::query_as::<_, PostRow>(
            r#"
            SELECT p.id, p.author_id, p.community_id, p.content, p.topic, p.is_anonymous,
                   p.music_id, p.likes_count, p.replies_count, p.reposts_count, p.pinned, p.created_at
            FROM posts p
            WHERE p.deleted_at IS NULL
              AND ($1::uuid IS NULL OR NOT EXISTS (
                    SELECT 1 FROM blocks b
                    WHERE (b.blocker_id = $1 AND b.blocked_id = p.author_id)
                       OR (b.blocker_id = p.author_id AND b.blocked_id = $1)
              ))
              AND ($1::uuid IS NULL OR NOT EXISTS (
                    SELECT 1 FROM mutes m
                    WHERE m.muter_id = $1 AND m.muted_id = p.author_id
              ))
            ORDER BY p.created_at DESC, p.id DESC
            LIMIT 12
            "#,
        )
        .bind(viewer_id)
        .fetch_all(&state.db)
        .await?;
        (Vec::new(), latest)
    } else {
        let pattern = format!("%{clean_q}%");
        let matched_people = sqlx::query_as::<_, UserRow>(
            r#"
            SELECT u.id, u.name, u.username, u.avatar_url, u.bio, u.interests, u.verified
            FROM users u
            WHERE u.status = 'active'
              AND ($1::uuid IS NULL OR u.id <> $1)
              AND ($1::uuid IS NULL OR NOT EXISTS (
                    SELECT 1 FROM blocks b
                    WHERE (b.blocker_id = $1 AND b.blocked_id = u.id)
                       OR (b.blocker_id = u.id AND b.blocked_id = $1)
              ))
              AND (u.name ILIKE $2 OR u.username ILIKE $2 OR u.bio ILIKE $2)
            ORDER BY u.created_at DESC
            LIMIT 10
            "#,
        )
        .bind(viewer_id)
        .bind(&pattern)
        .fetch_all(&state.db)
        .await?
        .into_iter()
        .map(UserDto::from)
        .collect();

        // Jangan bocorkan postingan anonim lewat pencarian nama/username penulis
        let matched_posts = sqlx::query_as::<_, PostRow>(
            r#"
            SELECT p.id, p.author_id, p.community_id, p.content, p.topic, p.is_anonymous,
                   p.music_id, p.likes_count, p.replies_count, p.reposts_count, p.pinned, p.created_at
            FROM posts p
            JOIN users u ON u.id = p.author_id
            WHERE p.deleted_at IS NULL
              AND ($1::uuid IS NULL OR NOT EXISTS (
                    SELECT 1 FROM blocks b
                    WHERE (b.blocker_id = $1 AND b.blocked_id = p.author_id)
                       OR (b.blocker_id = p.author_id AND b.blocked_id = $1)
              ))
              AND ($1::uuid IS NULL OR NOT EXISTS (
                    SELECT 1 FROM mutes m
                    WHERE m.muter_id = $1 AND m.muted_id = p.author_id
              ))
              AND (
                    p.content ILIKE $2
                 OR p.topic ILIKE $2
                 OR (NOT p.is_anonymous AND (u.name ILIKE $2 OR u.username ILIKE $2))
              )
            ORDER BY p.created_at DESC, p.id DESC
            LIMIT 20
            "#,
        )
        .bind(viewer_id)
        .bind(&pattern)
        .fetch_all(&state.db)
        .await?;

        (matched_people, matched_posts)
    };

    let (posts, users) = hydrate_posts(&state, post_rows, viewer_id).await?;
    Ok(Json(DiscoverResponse {
        people,
        posts,
        users,
        trending,
    }))
}

async fn get_saved_posts(
    State(state): State<AppState>,
    auth: AuthUser,
) -> Result<Json<SavedPostsResponse>, AppError> {
    let rows = sqlx::query_as::<_, PostRow>(
        r#"
        SELECT DISTINCT ON (p.id)
               p.id, p.author_id, p.community_id, p.content, p.topic, p.is_anonymous,
               p.music_id, p.likes_count, p.replies_count, p.reposts_count, p.pinned, p.created_at
        FROM bookmarks bk
        JOIN posts p ON p.id = bk.post_id
        WHERE bk.user_id = $1
          AND p.deleted_at IS NULL
          AND NOT EXISTS (
              SELECT 1 FROM blocks b
              WHERE (b.blocker_id = $1 AND b.blocked_id = p.author_id)
                 OR (b.blocker_id = p.author_id AND b.blocked_id = $1)
          )
        ORDER BY p.id, bk.created_at DESC
        "#,
    )
    .bind(auth.user_id)
    .fetch_all(&state.db)
    .await?;

    let (items, users) = hydrate_posts(&state, rows, Some(auth.user_id)).await?;
    Ok(Json(SavedPostsResponse { items, users }))
}
