use std::path::PathBuf;
use std::sync::Arc;
use axum::extract::{Multipart, State};
use axum::http::{header, HeaderValue, Method, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use serde_json::json;
use tower_http::cors::{Any, CorsLayer};
use tower_http::services::{ServeDir, ServeFile};
use crate::config::Settings;
use crate::exporter::{export_docx, export_pdf};
use crate::llm::{LlmBackend, LlmError};
use crate::models::{
    AnalyzeRequest, ChatEditRequest, ExportRequest, TailorRequest,
};
use crate::parser::extract_text_from_file;
use crate::pipeline::{run_analyze_pipeline, run_chat_edit, run_tailor_pipeline};

#[derive(Clone)]
pub struct AppState {
    pub settings: Settings,
    pub llm: Arc<dyn LlmBackend>,
}

fn api_error(status: StatusCode, msg: impl Into<String>) -> Response {
    (status, Json(json!({ "detail": msg.into() }))).into_response()
}

fn map_llm_error(err: LlmError) -> Response {
    match err {
        LlmError::Config(m) => api_error(StatusCode::BAD_REQUEST, m),
        LlmError::Invocation(m) => api_error(StatusCode::BAD_GATEWAY, m),
    }
}

async fn health(State(state): State<AppState>) -> impl IntoResponse {
    Json(json!({
        "status": "ok",
        "runtime": "rust-axum",
        "provider": state.settings.llm_provider,
        "model": state.settings.llm_model,
    }))
}

async fn parse_file(mut multipart: Multipart) -> Response {
    let mut filename = "resume.txt".to_string();
    let mut bytes: Vec<u8> = Vec::new();

    while let Ok(Some(field)) = multipart.next_field().await {
        if field.name() == Some("file") {
            if let Some(name) = field.file_name() {
                filename = name.to_string();
            }
            match field.bytes().await {
                Ok(data) => bytes = data.to_vec(),
                Err(e) => return api_error(StatusCode::BAD_REQUEST, format!("Read error: {e}")),
            }
            break;
        }
    }

    match extract_text_from_file(&filename, &bytes) {
        Ok(text) => Json(json!({ "filename": filename, "text": text })).into_response(),
        Err(e) => api_error(StatusCode::BAD_REQUEST, e.to_string()),
    }
}

async fn analyze(
    State(state): State<AppState>,
    Json(payload): Json<AnalyzeRequest>,
) -> Response {
    if payload.resume_text.trim().is_empty() {
        return api_error(StatusCode::BAD_REQUEST, "resumeText must not be empty.");
    }
    if payload.job_description.trim().is_empty() {
        return api_error(StatusCode::BAD_REQUEST, "jobDescription must not be empty.");
    }

    match run_analyze_pipeline(
        &payload.resume_text,
        &payload.additional_info,
        &payload.job_description,
        &payload.preferences,
        &payload.images,
        state.llm.as_ref(),
        payload.llm_provider.as_deref(),
        payload.llm_model.as_deref(),
    )
    .await
    {
        Ok(res) => Json(res).into_response(),
        Err(err) => map_llm_error(err),
    }
}

async fn tailor(
    State(state): State<AppState>,
    Json(payload): Json<TailorRequest>,
) -> Response {
    if payload.job_description.trim().is_empty() {
        return api_error(StatusCode::BAD_REQUEST, "jobDescription must not be empty.");
    }

    match run_tailor_pipeline(
        &payload.parsed_resume,
        &payload.additional_info,
        &payload.job_description,
        &payload.preferences,
        &payload.answers,
        state.llm.as_ref(),
        payload.llm_provider.as_deref(),
        payload.llm_model.as_deref(),
    )
    .await
    {
        Ok(res) => Json(res).into_response(),
        Err(err) => map_llm_error(err),
    }
}

async fn chat_edit(
    State(state): State<AppState>,
    Json(payload): Json<ChatEditRequest>,
) -> Response {
    if payload.instruction.trim().is_empty() {
        return api_error(StatusCode::BAD_REQUEST, "instruction must not be empty.");
    }

    match run_chat_edit(
        &payload.current_resume,
        &payload.instruction,
        &payload.job_description,
        &payload.preferences,
        state.llm.as_ref(),
        payload.llm_provider.as_deref(),
        payload.llm_model.as_deref(),
    )
    .await
    {
        Ok(res) => Json(res).into_response(),
        Err(err) => map_llm_error(err),
    }
}

async fn download_pdf(Json(payload): Json<ExportRequest>) -> Response {
    let bytes = export_pdf(&payload.resume);
    (
        StatusCode::OK,
        [
            (header::CONTENT_TYPE, "application/pdf"),
            (
                header::CONTENT_DISPOSITION,
                r#"attachment; filename="tailored-resume.pdf""#,
            ),
        ],
        bytes,
    )
        .into_response()
}

async fn download_docx(Json(payload): Json<ExportRequest>) -> Response {
    let bytes = export_docx(&payload.resume);
    (
        StatusCode::OK,
        [
            (
                header::CONTENT_TYPE,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ),
            (
                header::CONTENT_DISPOSITION,
                r#"attachment; filename="tailored-resume.docx""#,
            ),
        ],
        bytes,
    )
        .into_response()
}

pub fn build_server_router(state: AppState, dist_dir: Option<PathBuf>) -> Router {
    let cors = if state.settings.cors_origins.iter().any(|o| o == "*") {
        CorsLayer::new()
            .allow_origin(Any)
            .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
            .allow_headers(Any)
    } else {
        let origins: Vec<HeaderValue> = state
            .settings
            .cors_origins
            .iter()
            .filter_map(|o| HeaderValue::from_str(o).ok())
            .collect();
        CorsLayer::new()
            .allow_origin(origins)
            .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
            .allow_headers(Any)
    };

    let mut router = Router::new()
        .route("/api/health", get(health))
        .route("/api/parse-file", post(parse_file))
        .route("/api/analyze", post(analyze))
        .route("/api/tailor", post(tailor))
        .route("/api/chat-edit", post(chat_edit))
        .route("/api/export/pdf", post(download_pdf))
        .route("/api/export/docx", post(download_docx))
        .with_state(state)
        .layer(cors);

    if let Some(dir) = dist_dir {
        if dir.exists() {
            let index_html = dir.join("index.html");
            let serve = ServeDir::new(&dir).not_found_service(ServeFile::new(index_html));
            router = router.fallback_service(serve);
        }
    }

    router
}
