use std::env;
use std::path::Path;

#[derive(Clone, Debug)]
pub struct Settings {
    pub llm_provider: String,
    pub llm_model: String,
    pub gemini_api_key: String,
    pub openai_api_key: String,
    pub llm_base_url: String,
    pub port: u16,
    pub cors_origins: Vec<String>,
}

impl Settings {
    pub fn from_env() -> Self {
        let root_env = Path::new("..").join(".env");
        if root_env.exists() {
            let _ = dotenvy::from_path(&root_env);
        } else {
            let _ = dotenvy::dotenv();
        }

        let cors_raw = env::var("CORS_ORIGINS").unwrap_or_else(|_| "http://localhost:5173".into());
        let cors_origins = cors_raw
            .split(',')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect();

        let port = env::var("PORT")
            .ok()
            .and_then(|v| v.parse::<u16>().ok())
            .or_else(|| {
                env::var("BACKEND_PORT")
                    .ok()
                    .and_then(|v| v.parse::<u16>().ok())
            })
            .unwrap_or(8000);

        Self {
            llm_provider: env::var("LLM_PROVIDER").unwrap_or_else(|_| "gemini".into()),
            llm_model: env::var("LLM_MODEL").unwrap_or_else(|_| "gemini-3.5-flash-lite".into()),
            gemini_api_key: env::var("GEMINI_API_KEY").unwrap_or_default(),
            openai_api_key: env::var("OPENAI_API_KEY").unwrap_or_default(),
            llm_base_url: env::var("LLM_BASE_URL").unwrap_or_default(),
            port,
            cors_origins,
        }
    }
}
