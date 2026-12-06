use std::net::SocketAddr;
use foliopress_backend::router_app::{build_failover_router, spawn_health_monitor, FailoverState};

#[tokio::main]
async fn main() {
    let primary_url =
        std::env::var("PRIMARY_URL").unwrap_or_else(|_| "http://127.0.0.1:8001".into());
    let backup_url =
        std::env::var("BACKUP_URL").unwrap_or_else(|_| "http://127.0.0.1:8002".into());
    let interval_secs: f64 = std::env::var("HEALTH_INTERVAL_SEC")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(5.0);
    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|v| v.parse().ok())
        .unwrap_or(8000);

    let state = FailoverState::new(primary_url, backup_url);
    spawn_health_monitor(state.clone(), interval_secs);

    let app = build_failover_router(state);
    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    println!("foliopress-router (Rust HA proxy) listening on http://{addr}");
    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("bind router port");
    axum::serve(listener, app).await.expect("serve router");
}
