use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    routing::{get, post, put},
    Json, Router,
};
use chrono::{DateTime, Duration, Utc};
use serde::{Deserialize, Serialize};
use std::collections::{HashMap, HashSet};
use uuid::Uuid;

use crate::{
    error::AppError,
    middleware::auth::{OptionalAuthUser, VerifiedAuthUser},
    modules::{
        notifications::record_notification,
        users::{UserDto, UserRow},
    },
    state::AppState,
};

#[derive(sqlx::FromRow)]
pub struct PostRow {
    pub id: Uuid,
    pub author_id: Uuid,
    pub community_id: Option<Uuid>,
    pub content: String,
    pub topic: String,
    pub is_anonymous: bool,
    pub music_id: Option<String>,
    pub likes_count: i32,
    pub replies_count: i32,
    pub reposts_count: i32,
    pub pinned: bool,
    pub created_at: DateTime<Utc>,
}

#[derive(sqlx::FromRow)]
struct ReplyRow {
    id: Uuid,
    post_id: Uuid,
    author_id: Uuid,
    parent_id: Option<Uuid>,
    content: String,
    likes_count: i32,
    created_at: DateTime<Utc>,
}

#[derive(sqlx::FromRow)]
struct MediaRow {
    post_id: Option<Uuid>,
    public_url: String,
    alt_text: String,
}

#[derive(sqlx::FromRow)]
struct PollRow {
    id: Uuid,
    post_id: Uuid,
    question: String,
    closes_at: DateTime<Utc>,
}

#[derive(sqlx::FromRow)]
struct PollOptionRow {
    id: Uuid,
    poll_id: Uuid,
    label: String,
    votes_count: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PollOptionDto {
    id: String,
    label: String,
    votes: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PollDto {
    question: String,
    options: Vec<PollOptionDto>,
    closes_at: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    voted_option_id: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReplyDto {
    id: String,
    user_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    parent_id: Option<String>,
    content: String,
    created_at: String,
    likes: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PostDto {
    id: String,
    user_id: String,
    created_at: String,
    content: String,
    topic: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    community_id: Option<String>,
    likes: i32,
    reply_count: i32,
    reposts: i32,
    liked: bool,
    reposted: bool,
    bookmarked: bool,
    anonymous: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    music_id: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    media: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    media_alt: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    poll: Option<PollDto>,
    replies: Vec<ReplyDto>,
    pinned: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct FeedPageResponse {
    items: Vec<PostDto>,
    users: Vec<UserDto>,
    next_cursor: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct PostDetailResponse {
    post: PostDto,
    users: Vec<UserDto>,
}

#[derive(Deserialize)]
struct FeedQuery {
    tab: Option<String>,
    cursor: Option<String>,
    limit: Option<i64>,
    community_id: Option<Uuid>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PollInput {
    question: String,
    options: Vec<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct UpsertPostRequest {
    content: Option<String>,
    topic: Option<String>,
    community_id: Option<String>,
    anonymous: Option<bool>,
    music_id: Option<String>,
    media_id: Option<String>,
    poll: Option<PollInput>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct CreateReplyRequest {
    content: String,
    parent_id: Option<Uuid>,
    anonymous: Option<bool>,
}

#[derive(Deserialize)]
struct BookmarkRequest {
    collection: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct VotePollRequest {
    option_id: Uuid,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/feed", get(get_feed))
        .route("/posts", post(create_post))
        .route(
            "/posts/:post_id",
            get(get_post).patch(update_post).delete(delete_post),
        )
        .route("/posts/:post_id/replies", post(create_reply))
        .route(
            "/posts/:post_id/reaction",
            put(like_post).delete(unlike_post),
        )
        .route(
            "/posts/:post_id/repost",
            put(repost_post).delete(unrepost_post),
        )
        .route(
            "/posts/:post_id/bookmark",
            put(save_bookmark).delete(remove_bookmark),
        )
        .route("/posts/:post_id/poll/vote", post(vote_poll))
}

pub fn format_relative_time(dt: DateTime<Utc>) -> String {
    let secs = (Utc::now() - dt).num_seconds().max(0);
    if secs < 60 {
        return "baru saja".to_string();
    }
    let mins = secs / 60;
    if mins < 60 {
        return format!("{mins}m");
    }
    let hours = mins / 60;
    if hours < 24 {
        return format!("{hours}j");
    }
    let days = hours / 24;
    format!("{days}h")
}

fn format_poll_closes(closes_at: DateTime<Utc>) -> String {
    let remaining = closes_at - Utc::now();
    if remaining.num_seconds() <= 0 {
        return "Ditutup".to_string();
    }
    let days = remaining.num_days();
    if days >= 1 {
        return format!("{days} hari lagi");
    }
    let hours = remaining.num_hours().max(1);
    format!("{hours} jam lagi")
}

fn parse_cursor(raw: Option<&str>) -> Result<(Option<DateTime<Utc>>, Option<Uuid>), AppError> {
    let Some(cursor) = raw.filter(|s| !s.is_empty()) else {
        return Ok((None, None));
    };
    let Some((ts_str, id_str)) = cursor.split_once('|') else {
        return Err(AppError::BadRequest(
            "Format cursor tidak valid".to_string(),
        ));
    };
    let ts = DateTime::parse_from_rfc3339(ts_str)
        .map_err(|_| AppError::BadRequest("Timestamp cursor tidak valid".to_string()))?
        .with_timezone(&Utc);
    let id = Uuid::parse_str(id_str)
        .map_err(|_| AppError::BadRequest("ID cursor tidak valid".to_string()))?;
    Ok((Some(ts), Some(id)))
}

pub async fn hydrate_posts(
    state: &AppState,
    rows: Vec<PostRow>,
    viewer_id: Option<Uuid>,
) -> Result<(Vec<PostDto>, Vec<UserDto>), AppError> {
    if rows.is_empty() {
        return Ok((Vec::new(), Vec::new()));
    }

    let post_ids: Vec<Uuid> = rows.iter().map(|p| p.id).collect();

    let media_rows = sqlx::query_as::<_, MediaRow>(
        "SELECT post_id, public_url, alt_text FROM post_media WHERE post_id = ANY($1) ORDER BY created_at ASC",
    )
    .bind(&post_ids)
    .fetch_all(&state.db)
    .await?;

    let mut media_by_post: HashMap<Uuid, (String, String)> = HashMap::new();
    for m in media_rows {
        if let Some(pid) = m.post_id {
            media_by_post
                .entry(pid)
                .or_insert((m.public_url, m.alt_text));
        }
    }

    let reply_rows = sqlx::query_as::<_, ReplyRow>(
        r#"
        SELECT id, post_id, author_id, parent_id, content, likes_count, created_at
        FROM replies
        WHERE post_id = ANY($1) AND deleted_at IS NULL
        ORDER BY created_at ASC, id ASC
        "#,
    )
    .bind(&post_ids)
    .fetch_all(&state.db)
    .await?;

    let mut replies_by_post: HashMap<Uuid, Vec<ReplyRow>> = HashMap::new();
    for r in reply_rows {
        replies_by_post.entry(r.post_id).or_default().push(r);
    }

    let poll_rows = sqlx::query_as::<_, PollRow>(
        "SELECT id, post_id, question, closes_at FROM polls WHERE post_id = ANY($1)",
    )
    .bind(&post_ids)
    .fetch_all(&state.db)
    .await?;

    let poll_ids: Vec<Uuid> = poll_rows.iter().map(|p| p.id).collect();
    let mut poll_options_by_poll: HashMap<Uuid, Vec<PollOptionRow>> = HashMap::new();
    let mut voted_by_poll: HashMap<Uuid, Uuid> = HashMap::new();

    if !poll_ids.is_empty() {
        let option_rows = sqlx::query_as::<_, PollOptionRow>(
            "SELECT id, poll_id, label, votes_count FROM poll_options WHERE poll_id = ANY($1) ORDER BY position ASC",
        )
        .bind(&poll_ids)
        .fetch_all(&state.db)
        .await?;
        for opt in option_rows {
            poll_options_by_poll
                .entry(opt.poll_id)
                .or_default()
                .push(opt);
        }

        if let Some(uid) = viewer_id {
            let votes = sqlx::query_as::<_, (Uuid, Uuid)>(
                "SELECT poll_id, option_id FROM poll_votes WHERE poll_id = ANY($1) AND user_id = $2",
            )
            .bind(&poll_ids)
            .bind(uid)
            .fetch_all(&state.db)
            .await?;
            for (poll_id, option_id) in votes {
                voted_by_poll.insert(poll_id, option_id);
            }
        }
    }

    let poll_by_post: HashMap<Uuid, PollRow> =
        poll_rows.into_iter().map(|p| (p.post_id, p)).collect();

    let (mut liked_set, mut reposted_set, mut bookmarked_set) =
        (HashSet::new(), HashSet::new(), HashSet::new());

    if let Some(uid) = viewer_id {
        let likes: Vec<Uuid> = sqlx::query_scalar(
            "SELECT post_id FROM reactions WHERE user_id = $1 AND post_id = ANY($2)",
        )
        .bind(uid)
        .bind(&post_ids)
        .fetch_all(&state.db)
        .await?;
        liked_set.extend(likes);

        let reposts: Vec<Uuid> = sqlx::query_scalar(
            "SELECT post_id FROM reposts WHERE user_id = $1 AND post_id = ANY($2)",
        )
        .bind(uid)
        .bind(&post_ids)
        .fetch_all(&state.db)
        .await?;
        reposted_set.extend(reposts);

        let bookmarks: Vec<Uuid> = sqlx::query_scalar(
            "SELECT DISTINCT post_id FROM bookmarks WHERE user_id = $1 AND post_id = ANY($2)",
        )
        .bind(uid)
        .bind(&post_ids)
        .fetch_all(&state.db)
        .await?;
        bookmarked_set.extend(bookmarks);
    }

    let mut visible_user_ids: HashSet<Uuid> = HashSet::new();
    for p in &rows {
        if !p.is_anonymous || viewer_id == Some(p.author_id) {
            visible_user_ids.insert(p.author_id);
        }
        if let Some(rs) = replies_by_post.get(&p.id) {
            for r in rs {
                visible_user_ids.insert(r.author_id);
            }
        }
    }

    let user_id_vec: Vec<Uuid> = visible_user_ids.into_iter().collect();
    let users: Vec<UserDto> = if user_id_vec.is_empty() {
        Vec::new()
    } else {
        sqlx::query_as::<_, UserRow>(
            "SELECT id, name, username, avatar_url, bio, interests, verified FROM users WHERE id = ANY($1)",
        )
        .bind(&user_id_vec)
        .fetch_all(&state.db)
        .await?
        .into_iter()
        .map(UserDto::from)
        .collect()
    };

    let items = rows
        .into_iter()
        .map(|p| {
            let is_owner = viewer_id == Some(p.author_id);
            let projected_user_id = if p.is_anonymous && !is_owner {
                format!("anon-{}", &p.id.to_string()[..8])
            } else {
                p.author_id.to_string()
            };

            let (media, media_alt) = media_by_post
                .get(&p.id)
                .map(|(url, alt)| (Some(url.clone()), Some(alt.clone())))
                .unwrap_or((None, None));

            let poll = poll_by_post.get(&p.id).map(|pl| {
                let options = poll_options_by_poll
                    .get(&pl.id)
                    .map(|opts| {
                        opts.iter()
                            .map(|o| PollOptionDto {
                                id: o.id.to_string(),
                                label: o.label.clone(),
                                votes: o.votes_count,
                            })
                            .collect()
                    })
                    .unwrap_or_default();
                PollDto {
                    question: pl.question.clone(),
                    options,
                    closes_at: format_poll_closes(pl.closes_at),
                    voted_option_id: voted_by_poll.get(&pl.id).map(|id| id.to_string()),
                }
            });

            let replies = replies_by_post
                .remove(&p.id)
                .unwrap_or_default()
                .into_iter()
                .map(|r| ReplyDto {
                    id: r.id.to_string(),
                    user_id: r.author_id.to_string(),
                    parent_id: r.parent_id.map(|id| id.to_string()),
                    content: r.content,
                    created_at: format_relative_time(r.created_at),
                    likes: r.likes_count,
                })
                .collect();

            PostDto {
                id: p.id.to_string(),
                user_id: projected_user_id,
                created_at: format_relative_time(p.created_at),
                content: p.content,
                topic: p.topic,
                community_id: p.community_id.map(|id| id.to_string()),
                likes: p.likes_count,
                reply_count: p.replies_count,
                reposts: p.reposts_count,
                liked: liked_set.contains(&p.id),
                reposted: reposted_set.contains(&p.id),
                bookmarked: bookmarked_set.contains(&p.id),
                anonymous: p.is_anonymous,
                music_id: p.music_id,
                media,
                media_alt,
                poll,
                replies,
                pinned: p.pinned,
            }
        })
        .collect();

    Ok((items, users))
}

async fn get_feed(
    State(state): State<AppState>,
    OptionalAuthUser(auth): OptionalAuthUser,
    Query(query): Query<FeedQuery>,
) -> Result<Json<FeedPageResponse>, AppError> {
    let viewer_id = auth.map(|a| a.user_id);
    let limit = query.limit.unwrap_or(20).clamp(1, 50);
    let following_only = query.tab.as_deref() == Some("following");
    let (cursor_ts, cursor_id) = parse_cursor(query.cursor.as_deref())?;

    let mut rows = sqlx::query_as::<_, PostRow>(
        r#"
        SELECT p.id, p.author_id, p.community_id, p.content, p.topic, p.is_anonymous,
               p.music_id, p.likes_count, p.replies_count, p.reposts_count, p.pinned, p.created_at
        FROM posts p
        WHERE p.deleted_at IS NULL
          AND ($1::timestamptz IS NULL OR (p.created_at, p.id) < ($1, $2))
          AND ($3::uuid IS NULL OR NOT EXISTS (
                SELECT 1 FROM blocks b
                WHERE (b.blocker_id = $3 AND b.blocked_id = p.author_id)
                   OR (b.blocker_id = p.author_id AND b.blocked_id = $3)
          ))
          AND ($3::uuid IS NULL OR NOT EXISTS (
                SELECT 1 FROM mutes m
                WHERE m.muter_id = $3 AND m.muted_id = p.author_id
          ))
          AND (NOT $4::bool OR $3::uuid IS NULL OR p.author_id = $3 OR EXISTS (
                SELECT 1 FROM follows f
                WHERE f.follower_id = $3 AND f.followed_id = p.author_id
          ))
          AND ($5::uuid IS NULL OR p.community_id = $5)
        ORDER BY p.created_at DESC, p.id DESC
        LIMIT $6
        "#,
    )
    .bind(cursor_ts)
    .bind(cursor_id)
    .bind(viewer_id)
    .bind(following_only)
    .bind(query.community_id)
    .bind(limit + 1)
    .fetch_all(&state.db)
    .await?;

    let next_cursor = if rows.len() as i64 > limit {
        rows.pop();
        rows.last()
            .map(|last| format!("{}|{}", last.created_at.to_rfc3339(), last.id))
    } else {
        None
    };

    let (items, users) = hydrate_posts(&state, rows, viewer_id).await?;
    Ok(Json(FeedPageResponse {
        items,
        users,
        next_cursor,
    }))
}

async fn get_post(
    State(state): State<AppState>,
    OptionalAuthUser(auth): OptionalAuthUser,
    Path(post_id): Path<Uuid>,
) -> Result<Json<PostDetailResponse>, AppError> {
    let viewer_id = auth.map(|a| a.user_id);
    let row = sqlx::query_as::<_, PostRow>(
        r#"
        SELECT p.id, p.author_id, p.community_id, p.content, p.topic, p.is_anonymous,
               p.music_id, p.likes_count, p.replies_count, p.reposts_count, p.pinned, p.created_at
        FROM posts p
        WHERE p.id = $1 AND p.deleted_at IS NULL
          AND ($2::uuid IS NULL OR NOT EXISTS (
                SELECT 1 FROM blocks b
                WHERE (b.blocker_id = $2 AND b.blocked_id = p.author_id)
                   OR (b.blocker_id = p.author_id AND b.blocked_id = $2)
          ))
        "#,
    )
    .bind(post_id)
    .bind(viewer_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| AppError::NotFound("Cerita tidak ditemukan".to_string()))?;

    let (mut items, users) = hydrate_posts(&state, vec![row], viewer_id).await?;
    let post = items
        .pop()
        .ok_or_else(|| AppError::NotFound("Cerita tidak ditemukan".to_string()))?;
    Ok(Json(PostDetailResponse { post, users }))
}

async fn create_post(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Json(payload): Json<UpsertPostRequest>,
) -> Result<(StatusCode, Json<PostDetailResponse>), AppError> {
    let content = payload.content.unwrap_or_default().trim().to_string();
    if content.chars().count() > 1000 {
        return Err(AppError::BadRequest(
            "Cerita maksimal 1000 karakter".to_string(),
        ));
    }

    let media_uuid = payload
        .media_id
        .as_deref()
        .filter(|s| !s.is_empty())
        .map(Uuid::parse_str)
        .transpose()
        .map_err(|_| AppError::BadRequest("mediaId tidak valid".to_string()))?;

    if content.is_empty()
        && media_uuid.is_none()
        && payload.poll.is_none()
        && payload.music_id.is_none()
    {
        return Err(AppError::BadRequest(
            "Tulis sesuatu dulu sebelum membagikan".to_string(),
        ));
    }

    let topic = payload
        .topic
        .unwrap_or_else(|| "cerita".to_string())
        .trim()
        .trim_start_matches('#')
        .chars()
        .take(50)
        .collect::<String>();
    let topic = if topic.is_empty() {
        "cerita".to_string()
    } else {
        topic
    };

    let community_uuid = payload
        .community_id
        .as_deref()
        .and_then(|s| Uuid::parse_str(s).ok());

    let mut tx = state.db.begin().await?;

    let row = sqlx::query_as::<_, PostRow>(
        r#"
        INSERT INTO posts (author_id, community_id, content, topic, is_anonymous, music_id)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, author_id, community_id, content, topic, is_anonymous,
                  music_id, likes_count, replies_count, reposts_count, pinned, created_at
        "#,
    )
    .bind(auth.user_id)
    .bind(community_uuid)
    .bind(&content)
    .bind(&topic)
    .bind(payload.anonymous.unwrap_or(false))
    .bind(&payload.music_id)
    .fetch_one(&mut *tx)
    .await?;

    if let Some(mid) = media_uuid {
        sqlx::query("UPDATE post_media SET post_id = $1 WHERE id = $2 AND owner_id = $3")
            .bind(row.id)
            .bind(mid)
            .bind(auth.user_id)
            .execute(&mut *tx)
            .await?;
    }

    if let Some(poll) = payload.poll {
        let options: Vec<String> = poll
            .options
            .into_iter()
            .map(|o| o.trim().to_string())
            .filter(|o| !o.is_empty())
            .take(4)
            .collect();
        if options.len() < 2 {
            return Err(AppError::BadRequest(
                "Polling perlu minimal 2 pilihan".to_string(),
            ));
        }
        let question = if poll.question.trim().is_empty() {
            "Pilih yang paling menggambarkanmu".to_string()
        } else {
            poll.question.trim().chars().take(200).collect()
        };
        let poll_id: Uuid = sqlx::query_scalar(
            "INSERT INTO polls (post_id, question, closes_at) VALUES ($1, $2, $3) RETURNING id",
        )
        .bind(row.id)
        .bind(question)
        .bind(Utc::now() + Duration::days(3))
        .fetch_one(&mut *tx)
        .await?;

        for (idx, label) in options.into_iter().enumerate() {
            sqlx::query("INSERT INTO poll_options (poll_id, position, label) VALUES ($1, $2, $3)")
                .bind(poll_id)
                .bind(idx as i16)
                .bind(label.chars().take(80).collect::<String>())
                .execute(&mut *tx)
                .await?;
        }
    }

    tx.commit().await?;

    let (mut items, users) = hydrate_posts(&state, vec![row], Some(auth.user_id)).await?;
    let post = items.pop().ok_or(AppError::Internal)?;
    Ok((
        StatusCode::CREATED,
        Json(PostDetailResponse { post, users }),
    ))
}

async fn update_post(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
    Json(payload): Json<UpsertPostRequest>,
) -> Result<Json<PostDetailResponse>, AppError> {
    let content = payload.content.unwrap_or_default().trim().to_string();
    if content.chars().count() > 1000 {
        return Err(AppError::BadRequest(
            "Cerita maksimal 1000 karakter".to_string(),
        ));
    }
    let topic = payload
        .topic
        .unwrap_or_else(|| "cerita".to_string())
        .trim()
        .trim_start_matches('#')
        .chars()
        .take(50)
        .collect::<String>();
    let community_uuid = payload
        .community_id
        .as_deref()
        .and_then(|s| Uuid::parse_str(s).ok());

    let row = sqlx::query_as::<_, PostRow>(
        r#"
        UPDATE posts
        SET content = $3,
            topic = $4,
            community_id = $5,
            is_anonymous = COALESCE($6, is_anonymous),
            music_id = $7,
            updated_at = NOW()
        WHERE id = $1 AND author_id = $2 AND deleted_at IS NULL
        RETURNING id, author_id, community_id, content, topic, is_anonymous,
                  music_id, likes_count, replies_count, reposts_count, pinned, created_at
        "#,
    )
    .bind(post_id)
    .bind(auth.user_id)
    .bind(&content)
    .bind(if topic.is_empty() { "cerita" } else { &topic })
    .bind(community_uuid)
    .bind(payload.anonymous)
    .bind(&payload.music_id)
    .fetch_optional(&state.db)
    .await?
    .ok_or_else(|| {
        AppError::Forbidden("Kamu tidak memiliki izin mengedit cerita ini".to_string())
    })?;

    let (mut items, users) = hydrate_posts(&state, vec![row], Some(auth.user_id)).await?;
    let post = items.pop().ok_or(AppError::Internal)?;
    Ok(Json(PostDetailResponse { post, users }))
}

async fn delete_post(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let result = sqlx::query(
        "UPDATE posts SET deleted_at = NOW() WHERE id = $1 AND author_id = $2 AND deleted_at IS NULL",
    )
    .bind(post_id)
    .bind(auth.user_id)
    .execute(&state.db)
    .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::Forbidden(
            "Cerita tidak ditemukan atau bukan milikmu".to_string(),
        ));
    }
    Ok(StatusCode::NO_CONTENT)
}

async fn create_reply(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
    Json(payload): Json<CreateReplyRequest>,
) -> Result<(StatusCode, Json<ReplyDto>), AppError> {
    let clean = payload.content.trim().to_string();
    if clean.is_empty() || clean.chars().count() > 1000 {
        return Err(AppError::BadRequest(
            "Balasan harus 1–1000 karakter".to_string(),
        ));
    }

    let post_author_id: Uuid =
        sqlx::query_scalar("SELECT author_id FROM posts WHERE id = $1 AND deleted_at IS NULL")
            .bind(post_id)
            .fetch_one(&state.db)
            .await?;

    let mut tx = state.db.begin().await?;
    let reply = sqlx::query_as::<_, ReplyRow>(
        r#"
        INSERT INTO replies (post_id, author_id, parent_id, content, is_anonymous)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, post_id, author_id, parent_id, content, likes_count, created_at
        "#,
    )
    .bind(post_id)
    .bind(auth.user_id)
    .bind(payload.parent_id)
    .bind(&clean)
    .bind(payload.anonymous.unwrap_or(false))
    .fetch_one(&mut *tx)
    .await?;

    sqlx::query("UPDATE posts SET replies_count = replies_count + 1 WHERE id = $1")
        .bind(post_id)
        .execute(&mut *tx)
        .await?;

    tx.commit().await?;

    record_notification(
        &state.db,
        post_author_id,
        auth.user_id,
        "reply",
        Some(post_id),
        Some(&clean),
    )
    .await;

    Ok((
        StatusCode::CREATED,
        Json(ReplyDto {
            id: reply.id.to_string(),
            user_id: reply.author_id.to_string(),
            parent_id: reply.parent_id.map(|id| id.to_string()),
            content: reply.content,
            created_at: format_relative_time(reply.created_at),
            likes: reply.likes_count,
        }),
    ))
}

async fn like_post(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let mut tx = state.db.begin().await?;
    let res = sqlx::query(
        "INSERT INTO reactions (post_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    )
    .bind(post_id)
    .bind(auth.user_id)
    .execute(&mut *tx)
    .await?;
    let mut author_id: Option<Uuid> = None;
    if res.rows_affected() > 0 {
        author_id = sqlx::query_scalar(
            "UPDATE posts SET likes_count = likes_count + 1 WHERE id = $1 RETURNING author_id",
        )
        .bind(post_id)
        .fetch_optional(&mut *tx)
        .await?;
    }
    tx.commit().await?;

    if let Some(target_user) = author_id {
        record_notification(
            &state.db,
            target_user,
            auth.user_id,
            "like",
            Some(post_id),
            None,
        )
        .await;
    }
    Ok(StatusCode::OK)
}

async fn unlike_post(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let mut tx = state.db.begin().await?;
    let res = sqlx::query("DELETE FROM reactions WHERE post_id = $1 AND user_id = $2")
        .bind(post_id)
        .bind(auth.user_id)
        .execute(&mut *tx)
        .await?;
    if res.rows_affected() > 0 {
        sqlx::query("UPDATE posts SET likes_count = GREATEST(0, likes_count - 1) WHERE id = $1")
            .bind(post_id)
            .execute(&mut *tx)
            .await?;
    }
    tx.commit().await?;
    Ok(StatusCode::OK)
}

async fn repost_post(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let mut tx = state.db.begin().await?;
    let res = sqlx::query(
        "INSERT INTO reposts (post_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    )
    .bind(post_id)
    .bind(auth.user_id)
    .execute(&mut *tx)
    .await?;
    let mut author_id: Option<Uuid> = None;
    if res.rows_affected() > 0 {
        author_id = sqlx::query_scalar(
            "UPDATE posts SET reposts_count = reposts_count + 1 WHERE id = $1 RETURNING author_id",
        )
        .bind(post_id)
        .fetch_optional(&mut *tx)
        .await?;
    }
    tx.commit().await?;

    if let Some(target_user) = author_id {
        record_notification(
            &state.db,
            target_user,
            auth.user_id,
            "repost",
            Some(post_id),
            None,
        )
        .await;
    }
    Ok(StatusCode::OK)
}

async fn unrepost_post(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    let mut tx = state.db.begin().await?;
    let res = sqlx::query("DELETE FROM reposts WHERE post_id = $1 AND user_id = $2")
        .bind(post_id)
        .bind(auth.user_id)
        .execute(&mut *tx)
        .await?;
    if res.rows_affected() > 0 {
        sqlx::query(
            "UPDATE posts SET reposts_count = GREATEST(0, reposts_count - 1) WHERE id = $1",
        )
        .bind(post_id)
        .execute(&mut *tx)
        .await?;
    }
    tx.commit().await?;
    Ok(StatusCode::OK)
}

async fn save_bookmark(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
    payload: Option<Json<BookmarkRequest>>,
) -> Result<StatusCode, AppError> {
    let collection_name = payload
        .and_then(|Json(p)| p.collection)
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "Favorit".to_string());

    let mut tx = state.db.begin().await?;
    let collection_id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO bookmark_collections (user_id, name)
        VALUES ($1, $2)
        ON CONFLICT (user_id, name) DO UPDATE SET name = EXCLUDED.name
        RETURNING id
        "#,
    )
    .bind(auth.user_id)
    .bind(&collection_name)
    .fetch_one(&mut *tx)
    .await?;

    sqlx::query(
        "INSERT INTO bookmarks (collection_id, post_id, user_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
    )
    .bind(collection_id)
    .bind(post_id)
    .bind(auth.user_id)
    .execute(&mut *tx)
    .await?;

    tx.commit().await?;
    Ok(StatusCode::OK)
}

async fn remove_bookmark(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
) -> Result<StatusCode, AppError> {
    sqlx::query("DELETE FROM bookmarks WHERE user_id = $1 AND post_id = $2")
        .bind(auth.user_id)
        .bind(post_id)
        .execute(&state.db)
        .await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn vote_poll(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Path(post_id): Path<Uuid>,
    Json(payload): Json<VotePollRequest>,
) -> Result<StatusCode, AppError> {
    let mut tx = state.db.begin().await?;
    let poll_id: Uuid = sqlx::query_scalar("SELECT id FROM polls WHERE post_id = $1")
        .bind(post_id)
        .fetch_one(&mut *tx)
        .await?;

    let inserted = sqlx::query(
        r#"
        INSERT INTO poll_votes (poll_id, option_id, user_id)
        VALUES ($1, $2, $3)
        ON CONFLICT (poll_id, user_id) DO NOTHING
        "#,
    )
    .bind(poll_id)
    .bind(payload.option_id)
    .bind(auth.user_id)
    .execute(&mut *tx)
    .await?;

    if inserted.rows_affected() > 0 {
        sqlx::query(
            "UPDATE poll_options SET votes_count = votes_count + 1 WHERE id = $1 AND poll_id = $2",
        )
        .bind(payload.option_id)
        .bind(poll_id)
        .execute(&mut *tx)
        .await?;
    }
    tx.commit().await?;
    Ok(StatusCode::OK)
}
