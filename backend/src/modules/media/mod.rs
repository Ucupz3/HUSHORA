use axum::{
    body::Bytes,
    extract::{DefaultBodyLimit, Path, Query, State},
    http::{header::CONTENT_TYPE, HeaderValue, StatusCode},
    response::IntoResponse,
    routing::{get, post, put},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{
    error::AppError,
    middleware::auth::{hash_token, VerifiedAuthUser},
    state::AppState,
};

const MAX_IMAGE_BYTES: usize = 4 * 1024 * 1024;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PresignRequest {
    #[allow(dead_code)]
    file_name: String,
    content_type: String,
    byte_size: i32,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct PresignResponse {
    media_id: String,
    upload_url: String,
    public_url: String,
}

#[derive(Deserialize)]
struct UploadQuery {
    token: String,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/media/presign", post(presign_upload))
        .route(
            "/media/upload/:media_id",
            put(upload_file).layer(DefaultBodyLimit::max(5 * 1024 * 1024)),
        )
        .route("/media/files/:object_key", get(serve_file))
}

fn extension_for_mime(mime: &str) -> Option<&'static str> {
    match mime {
        "image/jpeg" => Some("jpg"),
        "image/png" => Some("png"),
        "image/webp" => Some("webp"),
        _ => None,
    }
}

fn is_valid_object_key(object_key: &str) -> bool {
    !object_key.is_empty()
        && !object_key.contains("..")
        && !object_key.contains('/')
        && !object_key.contains('\\')
}

fn storage_object_url(state: &AppState, object_key: &str) -> String {
    format!(
        "{}/storage/v1/object/{}/{}",
        state.config.supabase_url, state.config.supabase_storage_bucket, object_key
    )
}

fn with_storage_auth(request: reqwest::RequestBuilder, api_key: &str) -> reqwest::RequestBuilder {
    let request = request.header("apikey", api_key);
    if api_key.starts_with("sb_secret_") {
        // Supabase's new secret API keys are opaque, not JWTs. Sending one as
        // Authorization: Bearer makes the gateway reject it as an invalid JWT.
        request
    } else {
        // Legacy service_role keys are JWTs and must also set the request role.
        request.bearer_auth(api_key)
    }
}

fn storage_request(state: &AppState, url: String) -> reqwest::RequestBuilder {
    with_storage_auth(
        state.http_client.get(url),
        &state.config.supabase_service_role_key,
    )
}

fn sign_upload(media_id: Uuid, secret: &str) -> String {
    hash_token(&format!("{media_id}:{secret}"))
}

async fn presign_upload(
    State(state): State<AppState>,
    VerifiedAuthUser(auth): VerifiedAuthUser,
    Json(payload): Json<PresignRequest>,
) -> Result<Json<PresignResponse>, AppError> {
    let ext = extension_for_mime(&payload.content_type).ok_or_else(|| {
        AppError::BadRequest("Format gambar harus JPEG, PNG, atau WebP".to_string())
    })?;

    if payload.byte_size <= 0 || payload.byte_size as usize > MAX_IMAGE_BYTES {
        return Err(AppError::BadRequest(
            "Ukuran gambar maksimal 4 MB".to_string(),
        ));
    }

    let media_id = Uuid::new_v4();
    let object_key = format!("{media_id}.{ext}");
    let public_url = format!("/api/v1/media/files/{object_key}");

    sqlx::query(
        r#"
        INSERT INTO post_media (id, owner_id, object_key, public_url, mime_type, byte_size)
        VALUES ($1, $2, $3, $4, $5, $6)
        "#,
    )
    .bind(media_id)
    .bind(auth.user_id)
    .bind(&object_key)
    .bind(&public_url)
    .bind(&payload.content_type)
    .bind(payload.byte_size)
    .execute(&state.db)
    .await?;

    let token = sign_upload(media_id, &state.config.upload_secret);
    let upload_url = format!("/api/v1/media/upload/{media_id}?token={token}");

    Ok(Json(PresignResponse {
        media_id: media_id.to_string(),
        upload_url,
        public_url,
    }))
}

async fn upload_file(
    State(state): State<AppState>,
    Path(media_id): Path<Uuid>,
    Query(query): Query<UploadQuery>,
    body: Bytes,
) -> Result<StatusCode, AppError> {
    let expected = sign_upload(media_id, &state.config.upload_secret);
    if query.token != expected {
        return Err(AppError::Forbidden(
            "Tanda tangan unggah tidak valid".to_string(),
        ));
    }
    if body.is_empty() || body.len() > MAX_IMAGE_BYTES {
        return Err(AppError::BadRequest(
            "Ukuran gambar tidak valid".to_string(),
        ));
    }

    let (object_key, mime, expected_size): (String, String, i32) =
        sqlx::query_as("SELECT object_key, mime_type, byte_size FROM post_media WHERE id = $1")
            .bind(media_id)
            .fetch_one(&state.db)
            .await?;
    if body.len() != expected_size as usize {
        return Err(AppError::BadRequest(
            "Ukuran file tidak sesuai metadata".to_string(),
        ));
    }

    let response = with_storage_auth(
        state
            .http_client
            .put(storage_object_url(&state, &object_key)),
        &state.config.supabase_service_role_key,
    )
    .header(CONTENT_TYPE, &mime)
    .header("x-upsert", "false")
    .body(body)
    .send()
    .await
    .map_err(|err| {
        tracing::error!("Supabase Storage upload request failed: {err}");
        AppError::Internal
    })?;

    if !response.status().is_success() {
        tracing::error!(
            "Supabase Storage upload failed with status {}",
            response.status()
        );
        return Err(AppError::Internal);
    }

    Ok(StatusCode::OK)
}

async fn serve_file(
    State(state): State<AppState>,
    Path(object_key): Path<String>,
) -> Result<impl IntoResponse, AppError> {
    if !is_valid_object_key(&object_key) {
        return Err(AppError::BadRequest("Nama file tidak valid".to_string()));
    }

    let row: Option<(String,)> =
        sqlx::query_as("SELECT mime_type FROM post_media WHERE object_key = $1")
            .bind(&object_key)
            .fetch_optional(&state.db)
            .await?;
    let (mime,) = row.ok_or_else(|| AppError::NotFound("Gambar tidak ditemukan".to_string()))?;
    if extension_for_mime(&mime).is_none() {
        return Err(AppError::NotFound("Gambar tidak ditemukan".to_string()));
    }

    let response = storage_request(&state, storage_object_url(&state, &object_key))
        .send()
        .await
        .map_err(|err| {
            tracing::error!("Supabase Storage read request failed: {err}");
            AppError::Internal
        })?;
    if response.status() == reqwest::StatusCode::NOT_FOUND {
        return Err(AppError::NotFound("Gambar tidak ditemukan".to_string()));
    }
    if !response.status().is_success() {
        tracing::error!(
            "Supabase Storage read failed with status {}",
            response.status()
        );
        return Err(AppError::Internal);
    }

    let bytes = response.bytes().await.map_err(|err| {
        tracing::error!("Supabase Storage response could not be read: {err}");
        AppError::Internal
    })?;
    let content_type = HeaderValue::from_str(&mime).map_err(|_| AppError::Internal)?;
    Ok(([(CONTENT_TYPE, content_type)], bytes))
}

#[cfg(test)]
mod tests {
    use super::{extension_for_mime, is_valid_object_key, with_storage_auth};
    use reqwest::header::AUTHORIZATION;

    #[test]
    fn accepts_only_supported_image_mime_types() {
        assert_eq!(extension_for_mime("image/jpeg"), Some("jpg"));
        assert_eq!(extension_for_mime("image/png"), Some("png"));
        assert_eq!(extension_for_mime("image/webp"), Some("webp"));
        assert_eq!(extension_for_mime("image/svg+xml"), None);
    }

    #[test]
    fn rejects_traversal_and_empty_storage_keys() {
        assert!(is_valid_object_key("a1b2c3.jpg"));
        assert!(!is_valid_object_key(""));
        assert!(!is_valid_object_key("../secret"));
        assert!(!is_valid_object_key("folder/file.png"));
        assert!(!is_valid_object_key("folder\\file.png"));
    }

    #[test]
    fn sends_new_secret_keys_only_as_api_keys() {
        let request = with_storage_auth(
            reqwest::Client::new().get("https://example.test/storage"),
            "sb_secret_example",
        )
        .build()
        .expect("request should build");

        assert_eq!(request.headers()["apikey"], "sb_secret_example");
        assert!(!request.headers().contains_key(AUTHORIZATION));
    }

    #[test]
    fn sends_legacy_service_role_as_bearer_jwt() {
        let request = with_storage_auth(
            reqwest::Client::new().get("https://example.test/storage"),
            "legacy-service-role-jwt",
        )
        .build()
        .expect("request should build");

        assert_eq!(request.headers()["apikey"], "legacy-service-role-jwt");
        assert_eq!(
            request.headers()[AUTHORIZATION],
            "Bearer legacy-service-role-jwt"
        );
    }
}
