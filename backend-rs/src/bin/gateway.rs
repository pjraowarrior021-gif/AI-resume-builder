use std::net::SocketAddr;
use std::path::PathBuf;
use foliopress_backend::config::Settings;
use foliopress_backend::gateway_app::{build_gateway_router, GatewayState};

#[tokio::main]
async fn main() {
    let settings = Settings::from_env();
    let worker_url =
        std::env::var("PYTHON_WORKER_URL").unwrap_or_else(|_| "http://127.0.0.1:8005".into());
    let dist_dir = std::env::var("FRONTEND_DIST")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from("../frontend/dist"));

    let state = GatewayState::new(
        worker_url.clone(),
        settings.llm_provider.clone(),
        settings.llm_model.clone(),
    );
    let app = build_gateway_router(state, &settings.cors_origins, Some(dist_dir));

    let addr = SocketAddr::from(([0, 0, 0, 0], settings.port));
    println!("foliopress-gateway (Rust edge) listening on http://{addr} -> worker {worker_url}");
    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("bind gateway port");
    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .await
    .expect("serve gateway");
}
