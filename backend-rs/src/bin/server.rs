use std::net::SocketAddr;
use std::path::PathBuf;
use std::sync::Arc;
use foliopress_backend::config::Settings;
use foliopress_backend::llm::ReqwestLlmClient;
use foliopress_backend::server_app::{build_server_router, AppState};

#[tokio::main]
async fn main() {
    let settings = Settings::from_env();
    let port = settings.port;

    let dist_dir = std::env::var("FRONTEND_DIST")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from("../frontend/dist"));

    let llm = Arc::new(ReqwestLlmClient::new(settings.clone()));
    let state = AppState { settings, llm };
    let app = build_server_router(state, Some(dist_dir));

    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    println!("foliopress-server (Rust axum) listening on http://{addr}");
    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("bind server port");
    axum::serve(listener, app).await.expect("serve axum");
}
