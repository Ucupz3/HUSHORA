use axum::{
    async_trait,
    extract::FromRequestParts,
    http::{header::COOKIE, request::Parts, HeaderMap},
};
use rand::RngCore;
use sha2::{Digest, Sha256};
use uuid::Uuid;

use crate::{error::AppError, state::AppState};

pub const SESSION_COOKIE_NAME: &str = "unsaid_session";

#[derive(Clone, Debug)]
pub struct AuthUser {
    pub user_id: Uuid,
    pub session_id: Uuid,
    pub csrf_token: String,
}

#[derive(Clone, Debug)]
pub struct OptionalAuthUser(pub Option<AuthUser>);

#[derive(Clone, Debug)]
pub struct VerifiedAuthUser(pub AuthUser);

pub fn random_token() -> String {
    let mut bytes = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut bytes);
    hex::encode(bytes)
}

pub fn hash_token(raw: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(raw.as_bytes());
    hex::encode(hasher.finalize())
}

fn extract_cookie(headers: &HeaderMap, name: &str) -> Option<String> {
    let cookie_header = headers.get(COOKIE)?.to_str().ok()?;
    for pair in cookie_header.split(';') {
        let (k, v) = pair.trim().split_once('=')?;
        if k.trim() == name {
            return Some(v.trim().to_string());
        }
    }
    None
}

async fn resolve_session(parts: &Parts, state: &AppState) -> Result<Option<AuthUser>, AppError> {
    let Some(raw_token) = extract_cookie(&parts.headers, SESSION_COOKIE_NAME) else {
        return Ok(None);
    };
    let token_hash = hash_token(&raw_token);
    let row = sqlx::query_as::<_, (Uuid, Uuid, String)>(
        r#"
        SELECT s.id, s.user_id, s.csrf_token
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = $1
          AND s.revoked_at IS NULL
          AND s.expires_at > NOW()
          AND u.status = 'active'
        "#,
    )
    .bind(token_hash)
    .fetch_optional(&state.db)
    .await?;

    Ok(row.map(|(session_id, user_id, csrf_token)| AuthUser {
        user_id,
        session_id,
        csrf_token,
    }))
}

#[async_trait]
impl FromRequestParts<AppState> for OptionalAuthUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        Ok(OptionalAuthUser(resolve_session(parts, state).await?))
    }
}

#[async_trait]
impl FromRequestParts<AppState> for AuthUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        resolve_session(parts, state)
            .await?
            .ok_or_else(|| AppError::Unauthorized("Silakan masuk terlebih dahulu".to_string()))
    }
}

#[async_trait]
impl FromRequestParts<AppState> for VerifiedAuthUser {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let auth = AuthUser::from_request_parts(parts, state).await?;
        let header_token = parts
            .headers
            .get("x-csrf-token")
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");

        if header_token.is_empty() || header_token != auth.csrf_token {
            return Err(AppError::Forbidden(
                "Token keamanan CSRF tidak valid".to_string(),
            ));
        }
        Ok(VerifiedAuthUser(auth))
    }
}
