use std::sync::Arc;
use std::time::Duration;
use axum::body::Body;
use axum::extract::State;
use axum::http::{HeaderName, HeaderValue, Request, StatusCode};
use axum::response::{IntoResponse, Response};
use axum::routing::{any, get};
use axum::{Json, Router};
use chrono::Utc;
use serde_json::json;
use tokio::sync::RwLock;

const HOP_BY_HOP: &[&str] = &[
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailers",
    "transfer-encoding",
    "upgrade",
    "content-length",
    "content-encoding",
    "accept-encoding",
    "host",
];

#[derive(Clone)]
pub struct FailoverState {
    pub primary_url: String,
    pub backup_url: String,
    pub client: reqwest::Client,
    pub inner: Arc<RwLock<FailoverStatus>>,
}

#[derive(Clone, Debug)]
pub struct FailoverStatus {
    pub primary_healthy: bool,
    pub backup_healthy: bool,
    pub failover_count: u64,
    pub last_failover_at: Option<String>,
}

impl FailoverState {
    pub fn new(primary_url: String, backup_url: String) -> Self {
        let client = reqwest::Client::builder()
            .connect_timeout(Duration::from_secs(2))
            .timeout(Duration::from_secs(65))
            .pool_max_idle_per_host(20)
            .build()
            .expect("reqwest proxy client");
        Self {
            primary_url: primary_url.trim_end_matches('/').to_string(),
            backup_url: backup_url.trim_end_matches('/').to_string(),
            client,
            inner: Arc::new(RwLock::new(FailoverStatus {
                primary_healthy: true,
                backup_healthy: true,
                failover_count: 0,
                last_failover_at: None,
            })),
        }
    }

    pub async fn mark_primary_down(&self) {
        let mut guard = self.inner.write().await;
        if guard.primary_healthy {
            guard.failover_count += 1;
            guard.last_failover_at = Some(Utc::now().to_rfc3339());
        }
        guard.primary_healthy = false;
    }
}

async fn check_node(client: &reqwest::Client, base_url: &str) -> bool {
    match client
        .get(format!("{base_url}/api/health"))
        .timeout(Duration::from_millis(1500))
        .send()
        .await
    {
        Ok(r) => r.status().is_success(),
        Err(_) => false,
    }
}

pub fn spawn_health_monitor(state: FailoverState, interval_secs: f64) {
    tokio::spawn(async move {
        let delay = Duration::from_secs_f64(interval_secs.max(1.0));
        loop {
            let (p_ok, b_ok) = tokio::join!(
                check_node(&state.client, &state.primary_url),
                check_node(&state.client, &state.backup_url)
            );
            {
                let mut guard = state.inner.write().await;
                if guard.primary_healthy && !p_ok {
                    guard.failover_count += 1;
                    guard.last_failover_at = Some(Utc::now().to_rfc3339());
                    guard.primary_healthy = false;
                } else if p_ok {
                    guard.primary_healthy = true;
                }
                guard.backup_healthy = b_ok;
            }
            tokio::time::sleep(delay).await;
        }
    });
}

async fn proxy_status(State(state): State<FailoverState>) -> impl IntoResponse {
    let guard = state.inner.read().await;
    let active_target = if guard.primary_healthy {
        "primary"
    } else {
        "backup"
    };
    Json(json!({
        "activeTarget": active_target,
        "runtime": "rust-axum",
        "primaryUrl": state.primary_url,
        "backupUrl": state.backup_url,
        "primaryHealthy": guard.primary_healthy,
        "backupHealthy": guard.backup_healthy,
        "failoverCount": guard.failover_count,
        "lastFailoverAt": guard.last_failover_at,
    }))
}

async fn forward_request(State(state): State<FailoverState>, req: Request<Body>) -> Response {
    let method = req.method().clone();
    let path_and_query = req
        .uri()
        .path_and_query()
        .map(|pq| pq.as_str().to_string())
        .unwrap_or_else(|| "/".to_string());

    let mut fwd_headers = reqwest::header::HeaderMap::new();
    for (k, v) in req.headers() {
        if !HOP_BY_HOP.contains(&k.as_str().to_lowercase().as_str()) {
            if let (Ok(name), Ok(val)) = (
                reqwest::header::HeaderName::from_bytes(k.as_str().as_bytes()),
                reqwest::header::HeaderValue::from_bytes(v.as_bytes()),
            ) {
                fwd_headers.insert(name, val);
            }
        }
    }

    let body_bytes = match axum::body::to_bytes(req.into_body(), 25 * 1024 * 1024).await {
        Ok(b) => b,
        Err(e) => {
            return (StatusCode::BAD_REQUEST, format!("Invalid request body: {e}")).into_response()
        }
    };

    let primary_healthy = state.inner.read().await.primary_healthy;
    let order = if primary_healthy {
        [
            ("primary", state.primary_url.as_str()),
            ("backup", state.backup_url.as_str()),
        ]
    } else {
        [
            ("backup", state.backup_url.as_str()),
            ("primary", state.primary_url.as_str()),
        ]
    };

    let mut last_error = "Both primary and backup servers are unavailable.".to_string();

    for (label, base_url) in order {
        let target_url = format!("{base_url}{path_and_query}");
        let req_method = match reqwest::Method::from_bytes(method.as_str().as_bytes()) {
            Ok(m) => m,
            Err(_) => return (StatusCode::METHOD_NOT_ALLOWED, "Unsupported method").into_response(),
        };

        let res = state
            .client
            .request(req_method, &target_url)
            .headers(fwd_headers.clone())
            .body(body_bytes.clone())
            .send()
            .await;

        match res {
            Ok(upstream) => {
                let status_u16 = upstream.status().as_u16();
                if matches!(status_u16, 502..=504) && label == "primary" {
                    state.mark_primary_down().await;
                    continue;
                }

                {
                    let mut guard = state.inner.write().await;
                    if label == "primary" {
                        guard.primary_healthy = true;
                    } else {
                        guard.backup_healthy = true;
                    }
                }

                let mut resp_builder = Response::builder()
                    .status(StatusCode::from_u16(status_u16).unwrap_or(StatusCode::OK));
                if let Some(headers) = resp_builder.headers_mut() {
                    for (k, v) in upstream.headers() {
                        if !HOP_BY_HOP.contains(&k.as_str().to_lowercase().as_str()) {
                            if let (Ok(name), Ok(val)) = (
                                HeaderName::from_bytes(k.as_str().as_bytes()),
                                HeaderValue::from_bytes(v.as_bytes()),
                            ) {
                                headers.insert(name, val);
                            }
                        }
                    }
                    headers.insert(
                        HeaderName::from_static("x-served-by"),
                        HeaderValue::from_static(label),
                    );
                }

                let bytes = upstream.bytes().await.unwrap_or_default();
                return resp_builder
                    .body(Body::from(bytes))
                    .unwrap_or_else(|_| StatusCode::INTERNAL_SERVER_ERROR.into_response());
            }
            Err(e) => {
                last_error = format!("{label} unreachable: {e}");
                if label == "primary" {
                    state.mark_primary_down().await;
                } else {
                    state.inner.write().await.backup_healthy = false;
                }
            }
        }
    }

    (StatusCode::SERVICE_UNAVAILABLE, last_error).into_response()
}

pub fn build_failover_router(state: FailoverState) -> Router {
    Router::new()
        .route("/proxy/status", get(proxy_status))
        .fallback(any(forward_request))
        .with_state(state)
}
