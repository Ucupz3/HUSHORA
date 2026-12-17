use std::env;

#[derive(Clone)]
pub struct Config {
    pub database_url: String,
    pub port: u16,
    pub cors_origin: String,
    pub cookie_secure: bool,
    pub upload_secret: String,
    pub supabase_url: String,
    pub supabase_service_role_key: String,
    pub supabase_storage_bucket: String,
}

impl Config {
    pub fn from_env() -> Self {
        let is_deployed =
            env::var("VERCEL_ENV").is_ok() || env::var("APP_ENV").as_deref() == Ok("production");
        let upload_secret = env::var("UPLOAD_SECRET").unwrap_or_else(|_| {
            assert!(!is_deployed, "UPLOAD_SECRET wajib diisi di deployment");
            "unsaid-dev-upload-secret".to_string()
        });
        assert!(
            !is_deployed || upload_secret.len() >= 32,
            "UPLOAD_SECRET harus minimal 32 karakter di deployment"
        );

        Self {
            database_url: env::var("DATABASE_URL").expect("DATABASE_URL wajib diisi"),
            port: env::var("PORT")
                .ok()
                .and_then(|v| v.parse().ok())
                .unwrap_or(8080),
            cors_origin: env::var("CORS_ORIGIN")
                .unwrap_or_else(|_| "http://localhost:5173".to_string()),
            cookie_secure: env::var("COOKIE_SECURE")
                .map(|v| v == "true" || v == "1")
                .unwrap_or(is_deployed),
            upload_secret,
            supabase_url: env::var("SUPABASE_URL")
                .expect("SUPABASE_URL wajib diisi")
                .trim_end_matches('/')
                .to_string(),
            supabase_service_role_key: env::var("SUPABASE_SERVICE_ROLE_KEY")
                .expect("SUPABASE_SERVICE_ROLE_KEY wajib diisi"),
            supabase_storage_bucket: env::var("SUPABASE_STORAGE_BUCKET")
                .unwrap_or_else(|_| "unsaid-media".to_string()),
        }
    }
}
