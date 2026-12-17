use argon2::{
    password_hash::{PasswordHash, SaltString},
    Argon2, PasswordHasher, PasswordVerifier,
};
use axum::{
    extract::State,
    http::{header::SET_COOKIE, HeaderValue, StatusCode},
    response::IntoResponse,
    routing::post,
    Json, Router,
};
use chrono::{Duration, Utc};
use rand::{Rng, RngCore};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{
    error::AppError,
    middleware::auth::{hash_token, random_token, OptionalAuthUser, SESSION_COOKIE_NAME},
    modules::users::{UserDto, UserRow},
    state::AppState,
};

const SESSION_DAYS: i64 = 14;

#[derive(Deserialize)]
struct RegisterRequest {
    name: String,
    email: String,
    password: String,
    username: Option<String>,
}

#[derive(Deserialize)]
struct LoginRequest {
    email: String,
    password: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SessionResponse {
    user: UserDto,
    csrf_token: String,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/auth/register", post(register))
        .route("/auth/login", post(login))
        .route("/auth/logout", post(logout))
}

fn hash_password(password: &str) -> Result<String, AppError> {
    let mut salt_bytes = [0u8; 16];
    rand::thread_rng().fill_bytes(&mut salt_bytes);
    let salt = SaltString::encode_b64(&salt_bytes).map_err(|_| AppError::Internal)?;
    Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .map(|h| h.to_string())
        .map_err(|_| AppError::Internal)
}

fn verify_password(password: &str, hash: &str) -> bool {
    let Ok(parsed) = PasswordHash::new(hash) else {
        return false;
    };
    Argon2::default()
        .verify_password(password.as_bytes(), &parsed)
        .is_ok()
}

fn generate_username(name: &str) -> String {
    let base: String = name
        .to_lowercase()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '.')
        .take(18)
        .collect();
    let suffix: u16 = rand::thread_rng().gen_range(1000..9999);
    let prefix = if base.len() >= 3 {
        base
    } else {
        "pencerita".to_string()
    };
    format!("{prefix}{suffix}")
}

fn build_session_cookie(raw_token: &str, secure: bool, max_age_secs: i64) -> HeaderValue {
    let secure_flag = if secure { "; Secure" } else { "" };
    let value = format!(
        "{SESSION_COOKIE_NAME}={raw_token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={max_age_secs}{secure_flag}"
    );
    HeaderValue::from_str(&value).expect("valid cookie header")
}

async fn create_session(state: &AppState, user_id: Uuid) -> Result<(String, String), AppError> {
    let raw_token = random_token();
    let token_hash = hash_token(&raw_token);
    let csrf_token = random_token();
    let expires_at = Utc::now() + Duration::days(SESSION_DAYS);

    sqlx::query(
        "INSERT INTO sessions (user_id, token_hash, csrf_token, expires_at) VALUES ($1, $2, $3, $4)",
    )
    .bind(user_id)
    .bind(token_hash)
    .bind(&csrf_token)
    .bind(expires_at)
    .execute(&state.db)
    .await?;

    Ok((raw_token, csrf_token))
}

async fn register(
    State(state): State<AppState>,
    Json(payload): Json<RegisterRequest>,
) -> Result<impl IntoResponse, AppError> {
    let name = payload.name.trim().to_string();
    let email = payload.email.trim().to_lowercase();
    if name.is_empty() || name.chars().count() > 60 {
        return Err(AppError::BadRequest("Nama harus 1–60 karakter".to_string()));
    }
    if !email.contains('@') {
        return Err(AppError::BadRequest("Format email tidak valid".to_string()));
    }
    if payload.password.len() < 6 || payload.password.len() > 128 {
        return Err(AppError::BadRequest(
            "Kata sandi minimal 6 karakter".to_string(),
        ));
    }

    let username = payload
        .username
        .map(|u| u.trim().to_string())
        .filter(|u| !u.is_empty())
        .unwrap_or_else(|| generate_username(&name));

    let password_hash = hash_password(&payload.password)?;

    let user = sqlx::query_as::<_, UserRow>(
        r#"
        INSERT INTO users (email, password_hash, name, username)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, username, avatar_url, bio, interests, verified
        "#,
    )
    .bind(&email)
    .bind(&password_hash)
    .bind(&name)
    .bind(&username)
    .fetch_one(&state.db)
    .await?;

    // Siapkan koleksi default "Favorit"
    let _ = sqlx::query(
        "INSERT INTO bookmark_collections (user_id, name) VALUES ($1, 'Favorit') ON CONFLICT DO NOTHING",
    )
    .bind(user.id)
    .execute(&state.db)
    .await;

    let (raw_token, csrf_token) = create_session(&state, user.id).await?;
    let cookie = build_session_cookie(&raw_token, state.config.cookie_secure, SESSION_DAYS * 86400);

    Ok((
        StatusCode::CREATED,
        [(SET_COOKIE, cookie)],
        Json(SessionResponse {
            user: user.into(),
            csrf_token,
        }),
    ))
}

async fn login(
    State(state): State<AppState>,
    Json(payload): Json<LoginRequest>,
) -> Result<impl IntoResponse, AppError> {
    let email = payload.email.trim().to_lowercase();
    let row = sqlx::query_as::<
        _,
        (
            Uuid,
            String,
            String,
            String,
            String,
            String,
            Vec<String>,
            bool,
        ),
    >(
        r#"
        SELECT id, password_hash, name, username, avatar_url, bio, interests, verified
        FROM users
        WHERE LOWER(email) = $1 AND status = 'active'
        "#,
    )
    .bind(&email)
    .fetch_optional(&state.db)
    .await?;

    let Some((id, password_hash, name, username, avatar_url, bio, interests, verified)) = row
    else {
        return Err(AppError::Unauthorized(
            "Email atau kata sandi tidak sesuai".to_string(),
        ));
    };

    if !verify_password(&payload.password, &password_hash) {
        return Err(AppError::Unauthorized(
            "Email atau kata sandi tidak sesuai".to_string(),
        ));
    }

    let user = UserRow {
        id,
        name,
        username,
        avatar_url,
        bio,
        interests,
        verified,
    };

    let (raw_token, csrf_token) = create_session(&state, user.id).await?;
    let cookie = build_session_cookie(&raw_token, state.config.cookie_secure, SESSION_DAYS * 86400);

    Ok((
        StatusCode::OK,
        [(SET_COOKIE, cookie)],
        Json(SessionResponse {
            user: user.into(),
            csrf_token,
        }),
    ))
}

async fn logout(
    State(state): State<AppState>,
    OptionalAuthUser(auth): OptionalAuthUser,
) -> Result<impl IntoResponse, AppError> {
    if let Some(session) = auth {
        sqlx::query("UPDATE sessions SET revoked_at = NOW() WHERE id = $1")
            .bind(session.session_id)
            .execute(&state.db)
            .await?;
    }
    let clear_cookie = build_session_cookie("", state.config.cookie_secure, 0);
    Ok((StatusCode::NO_CONTENT, [(SET_COOKIE, clear_cookie)]))
}
