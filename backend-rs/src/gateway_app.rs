use std::collections::HashMap;
use std::net::IpAddr;
use std::path::PathBuf;
use std::sync::Arc;
use std::time::{Duration, Instant};
use axum::body::Body;
use axum::extract::{ConnectInfo, State};
use axum::http::{HeaderName, HeaderValue, Method, Request, StatusCode};
use axum::middleware::{self, Next};
use axum::response::{IntoResponse, Response};
use axum::routing::{any, get};
use axum::{Json, Router};
use serde_json::json;
use tokio::sync::Mutex;
use tower_http::cors::{Any, CorsLayer};
use tower_http::services::{ServeDir, ServeFile};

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
pub struct RateLimiter {
    buckets: Arc<Mutex<HashMap<String, (u32, Instant)>>>,
    max_requests: u32,
    window: Duration,
}

impl RateLimiter {
    pub fn new(max_requests: u32, window: Duration) -> Self {
        Self {
            buckets: Arc::new(Mutex::new(HashMap::new())),
            max_requests,
            window,
        }
    }

    pub async fn allow(&self, key: &str) -> bool {
        let mut guard = self.buckets.lock().await;
        let now = Instant::now();
        let entry = guard.entry(key.to_string()).or_insert((0, now));
        if now.duration_since(entry.1) >= self.window {
            *entry = (1, now);
            return true;
        }
        if entry.0 >= self.max_requests {
            return false;
        }
        entry.0 += 1;
        true
    }
}

#[derive(Clone)]
pub struct GatewayState {
    pub worker_url: String,
    pub client: reqwest::Client,
    pub rate_limiter: RateLimiter,
    pub llm_provider: String,
    pub llm_model: String,
}

impl GatewayState {
    pub fn new(worker_url: String, llm_provider: String, llm_model: String) -> Self {
        let client = reqwest::Client::builder()
            .connect_timeout(Duration::from_secs(2))
            .timeout(Duration::from_secs(75))
            .pool_max_idle_per_host(24)
            .build()
            .expect("gateway reqwest client");
        Self {
            worker_url: worker_url.trim_end_matches('/').to_string(),
            client,
            rate_limiter: RateLimiter::new(120, Duration::from_secs(60)),
            llm_provider,
            llm_model,
        }
    }
}

async fn security_headers(req: Request<Body>, next: Next) -> Response {
    let mut resp = next.run(req).await;
    let headers = resp.headers_mut();
    headers.insert(
        HeaderName::from_static("x-content-type-options"),
        HeaderValue::from_static("nosniff"),
    );
    headers.insert(
        HeaderName::from_static("x-frame-options"),
        HeaderValue::from_static("DENY"),
    );
    headers.insert(
        HeaderName::from_static("referrer-policy"),
        HeaderValue::from_static("strict-origin-when-cross-origin"),
    );
    resp
}

async fn gateway_health(State(state): State<GatewayState>) -> impl IntoResponse {
    let worker_ok = match state
        .client
        .get(format!("{}/api/health", state.worker_url))
        .timeout(Duration::from_millis(1200))
        .send()
        .await
    {
        Ok(r) => r.status().is_success(),
        Err(_) => false,
    };

    let status = if worker_ok {
        StatusCode::OK
    } else {
        StatusCode::SERVICE_UNAVAILABLE
    };

    (
        status,
        Json(json!({
            "status": if worker_ok { "ok" } else { "degraded" },
            "runtime": "rust-gateway+python-worker",
            "workerHealthy": worker_ok,
            "provider": state.llm_provider,
            "model": state.llm_model,
        })),
    )
}

async fn proxy_to_worker(
    State(state): State<GatewayState>,
    req: Request<Body>,
) -> Response {
    let client_ip = req
        .extensions()
        .get::<ConnectInfo<std::net::SocketAddr>>()
        .map(|ci| ci.0.ip().to_string())
        .or_else(|| {
            req.headers()
                .get("x-forwarded-for")
                .and_then(|v| v.to_str().ok())
                .and_then(|s| s.split(',').next())
                .map(|s| s.trim().to_string())
        })
        .unwrap_or_else(|| IpAddr::from([127, 0, 0, 1]).to_string());

    if !state.rate_limiter.allow(&client_ip).await {
        return (
            StatusCode::TOO_MANY_REQUESTS,
            Json(json!({ "detail": "Rate limit exceeded. Please wait a moment." })),
        )
            .into_response();
    }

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
            return (
                StatusCode::BAD_REQUEST,
                Json(json!({ "detail": format!("Invalid request body: {e}") })),
            )
                .into_response()
        }
    };

    let target_url = format!("{}{}", state.worker_url, path_and_query);
    let req_method = match reqwest::Method::from_bytes(method.as_str().as_bytes()) {
        Ok(m) => m,
        Err(_) => return (StatusCode::METHOD_NOT_ALLOWED, "Unsupported method").into_response(),
    };

    match state
        .client
        .request(req_method, &target_url)
        .headers(fwd_headers)
        .body(body_bytes)
        .send()
        .await
    {
        Ok(upstream) => {
            let status_u16 = upstream.status().as_u16();
            let mut builder = Response::builder()
                .status(StatusCode::from_u16(status_u16).unwrap_or(StatusCode::OK));
            if let Some(headers) = builder.headers_mut() {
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
                    HeaderName::from_static("x-gateway"),
                    HeaderValue::from_static("rust-axum"),
                );
            }
            let bytes = upstream.bytes().await.unwrap_or_default();
            builder
                .body(Body::from(bytes))
                .unwrap_or_else(|_| StatusCode::INTERNAL_SERVER_ERROR.into_response())
        }
        Err(e) => (
            StatusCode::BAD_GATEWAY,
            Json(json!({ "detail": format!("Python AI worker unavailable: {e}") })),
        )
            .into_response(),
    }
}

pub fn build_gateway_router(
    state: GatewayState,
    cors_origins: &[String],
    dist_dir: Option<PathBuf>,
) -> Router {
    let cors = if cors_origins.iter().any(|o| o == "*") {
        CorsLayer::new()
            .allow_origin(Any)
            .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
            .allow_headers(Any)
    } else {
        let origins: Vec<HeaderValue> = cors_origins
            .iter()
            .filter_map(|o| HeaderValue::from_str(o).ok())
            .collect();
        CorsLayer::new()
            .allow_origin(origins)
            .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
            .allow_headers(Any)
    };

    let mut router = Router::new()
        .route("/api/health", get(gateway_health))
        .route("/api/{*rest}", any(proxy_to_worker))
        .with_state(state)
        .layer(middleware::from_fn(security_headers))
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
