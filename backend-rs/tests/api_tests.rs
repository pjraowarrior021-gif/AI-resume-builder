use std::future::Future;
use std::io::Cursor;
use std::pin::Pin;
use std::sync::{Arc, Mutex};
use axum::body::Body;
use axum::http::{Request, StatusCode};
use axum::routing::get;
use axum::Router;
use base64::Engine;
use foliopress_backend::config::Settings;
use foliopress_backend::exporter::{export_docx, export_pdf};
use foliopress_backend::gateway_app::{build_gateway_router, GatewayState};
use foliopress_backend::llm::{LlmBackend, LlmError};
use foliopress_backend::models::{
    ATSReport, AnalyzeResponse, ChatEditResponse, ClarifyingQuestion, ContactInfo, DiffEntry,
    EducationItem, ExperienceItem, GapAnalysisResult, ProjectItem, ResumeData, ResumeImage,
    SkillCategory, SkillsSection, TailoredResumeResult,
};
use foliopress_backend::parser::extract_text_from_file;
use foliopress_backend::router_app::{build_failover_router, FailoverState};
use foliopress_backend::server_app::{build_server_router, AppState};
use http_body_util::BodyExt;
use image::{ImageBuffer, Rgb};
use tower::ServiceExt;

struct MockLlm {
    responses: Mutex<Vec<String>>,
}

impl MockLlm {
    fn new(items: Vec<String>) -> Self {
        Self {
            responses: Mutex::new(items.into_iter().rev().collect()),
        }
    }
}

impl LlmBackend for MockLlm {
    fn complete_json<'a>(
        &'a self,
        _system_prompt: &'a str,
        _user_prompt: &'a str,
        _provider_override: Option<&'a str>,
        _model_override: Option<&'a str>,
    ) -> Pin<Box<dyn Future<Output = Result<String, LlmError>> + Send + 'a>> {
        Box::pin(async move {
            let mut guard = self.responses.lock().unwrap();
            guard
                .pop()
                .ok_or_else(|| LlmError::Invocation("No mock response queued".into()))
        })
    }
}

fn tiny_png_data_url() -> String {
    let img: ImageBuffer<Rgb<u8>, Vec<u8>> = ImageBuffer::from_pixel(32, 32, Rgb([30, 58, 138]));
    let mut buf = Vec::new();
    img.write_to(&mut Cursor::new(&mut buf), image::ImageOutputFormat::Png)
        .unwrap();
    format!(
        "data:image/png;base64,{}",
        base64::engine::general_purpose::STANDARD.encode(buf)
    )
}

fn sample_resume(with_img: bool) -> ResumeData {
    ResumeData {
        contact: ContactInfo {
            name: "Jordan Lee".into(),
            email: "jordan@example.com".into(),
            phone: "555-0199".into(),
            location: "Austin, TX".into(),
            links: vec!["github.com/jlee".into()],
        },
        summary: "Systems engineer specializing in Rust and TypeScript.".into(),
        experience: vec![ExperienceItem {
            id: "exp-1".into(),
            company: "Northstar Labs".into(),
            role: "Senior Developer".into(),
            start_date: "2022".into(),
            end_date: "2026".into(),
            location: "Remote".into(),
            bullets: vec!["Built Rust microservices cutting p95 latency by 45%.".into()],
        }],
        projects: vec![ProjectItem {
            id: "proj-1".into(),
            name: "FolioPress".into(),
            tech_stack: vec!["Rust".into(), "Axum".into()],
            link: "github.com/jlee/foliopress".into(),
            bullets: vec!["Rewrote backend in Rust.".into()],
        }],
        skills: SkillsSection {
            categories: vec![SkillCategory {
                name: "Core".into(),
                items: vec!["Rust".into(), "TypeScript".into()],
            }],
        },
        education: vec![EducationItem {
            institution: "UT Austin".into(),
            degree: "B.S. Computer Science".into(),
            year: "2020".into(),
            details: String::new(),
        }],
        certifications: vec!["AWS Certified Developer".into()],
        achievements: vec!["1st Place Hackathon".into()],
        images: if with_img {
            vec![ResumeImage {
                id: "img-1".into(),
                label: "Headshot".into(),
                placement: "header_avatar".into(),
                data_url: tiny_png_data_url(),
            }]
        } else {
            vec![]
        },
    }
}

fn test_settings() -> Settings {
    Settings {
        llm_provider: "gemini".into(),
        llm_model: "gemini-3.5-flash-lite".into(),
        gemini_api_key: "test-key".into(),
        openai_api_key: String::new(),
        llm_base_url: String::new(),
        port: 8000,
        cors_origins: vec!["*".into()],
    }
}

#[tokio::test]
async fn test_health_and_pipeline_preserve_images() {
    let mut parsed_no_data = sample_resume(true);
    let data_url = parsed_no_data.images[0].data_url.clone();
    parsed_no_data.images[0].data_url.clear();

    let analyze_resp = serde_json::to_string(&AnalyzeResponse {
        parsed_resume: parsed_no_data.clone(),
        gap_analysis: GapAnalysisResult {
            match_score: 84,
            matched_keywords: vec!["Rust".into()],
            missing_keywords: vec!["Kubernetes".into()],
            clarifying_questions: vec![ClarifyingQuestion {
                id: "q-1".into(),
                target_section: "experience".into(),
                question: "What throughput did you reach?".into(),
                reason: "JD mentions scale.".into(),
            }],
        },
    })
    .unwrap();

    let tailor_resp = serde_json::to_string(&TailoredResumeResult {
        tailored_resume: parsed_no_data.clone(),
        changes: vec![DiffEntry {
            section: "experience".into(),
            item_id: "exp-1".into(),
            before: "Built APIs".into(),
            after: "Built Rust microservices cutting p95 latency by 45%.".into(),
            rationale: "Quantified impact".into(),
        }],
        ats_report: ATSReport {
            overall_score: 93,
            page_estimate: 1,
            warnings: vec![],
            section_order: vec!["Summary".into(), "Experience".into()],
        },
    })
    .unwrap();

    let chat_resp = serde_json::to_string(&ChatEditResponse {
        updated_resume: parsed_no_data,
        assistant_message: "Updated summary.".into(),
        changes: vec![],
    })
    .unwrap();

    let app = build_server_router(
        AppState {
            settings: test_settings(),
            llm: Arc::new(MockLlm::new(vec![analyze_resp, tailor_resp, chat_resp])),
        },
        None,
    );

    let h = app
        .clone()
        .oneshot(Request::get("/api/health").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(h.status(), StatusCode::OK);

    let analyze_body = serde_json::json!({
        "resumeText": "Jordan Lee - Senior Developer",
        "additionalInfo": "Rust backend",
        "jobDescription": "Rust Engineer",
        "images": [{
            "id": "img-1",
            "label": "Headshot",
            "placement": "header_avatar",
            "dataUrl": data_url,
        }]
    });
    let r_an = app
        .clone()
        .oneshot(
            Request::post("/api/analyze")
                .header("content-type", "application/json")
                .body(Body::from(analyze_body.to_string()))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(r_an.status(), StatusCode::OK);
    let an_bytes = r_an.into_body().collect().await.unwrap().to_bytes();
    let an_json: AnalyzeResponse = serde_json::from_slice(&an_bytes).unwrap();
    assert_eq!(an_json.gap_analysis.match_score, 84);
    assert_eq!(an_json.parsed_resume.images[0].data_url, data_url);

    let tailor_body = serde_json::json!({
        "parsedResume": an_json.parsed_resume,
        "additionalInfo": "",
        "jobDescription": "Rust Engineer",
        "answers": []
    });
    let r_tl = app
        .clone()
        .oneshot(
            Request::post("/api/tailor")
                .header("content-type", "application/json")
                .body(Body::from(tailor_body.to_string()))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(r_tl.status(), StatusCode::OK);
    let tl_bytes = r_tl.into_body().collect().await.unwrap().to_bytes();
    let tl_json: TailoredResumeResult = serde_json::from_slice(&tl_bytes).unwrap();
    assert_eq!(tl_json.ats_report.overall_score, 93);
    assert_eq!(tl_json.tailored_resume.images[0].data_url, data_url);

    let chat_body = serde_json::json!({
        "currentResume": tl_json.tailored_resume,
        "instruction": "Polish summary"
    });
    let r_ch = app
        .oneshot(
            Request::post("/api/chat-edit")
                .header("content-type", "application/json")
                .body(Body::from(chat_body.to_string()))
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(r_ch.status(), StatusCode::OK);
}

#[test]
fn test_pdf_and_docx_export_with_images() {
    let resume = sample_resume(true);
    let pdf = export_pdf(&resume);
    assert!(pdf.starts_with(b"%PDF"));
    assert!(pdf.len() > 1200);

    let docx = export_docx(&resume);
    assert!(docx.len() > 1500);
    let extracted = extract_text_from_file("resume.docx", &docx).unwrap();
    assert!(extracted.contains("Jordan Lee"));
    assert!(extracted.contains("Northstar Labs"));
}

#[tokio::test]
async fn test_failover_router_switches_to_backup_when_primary_down() {
    let primary_listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let primary_addr = primary_listener.local_addr().unwrap();
    let primary_app = Router::new().route("/api/health", get(|| async { "primary-ok" }));
    let primary_handle = tokio::spawn(async move {
        let _ = axum::serve(primary_listener, primary_app).await;
    });

    let backup_listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let backup_addr = backup_listener.local_addr().unwrap();
    let backup_app = Router::new().route("/api/health", get(|| async { "backup-ok" }));
    let _backup_handle = tokio::spawn(async move {
        let _ = axum::serve(backup_listener, backup_app).await;
    });

    let state = FailoverState::new(
        format!("http://{primary_addr}"),
        format!("http://{backup_addr}"),
    );
    let router = build_failover_router(state);

    let r1 = router
        .clone()
        .oneshot(Request::get("/api/health").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(r1.status(), StatusCode::OK);
    assert_eq!(r1.headers().get("x-served-by").unwrap(), "primary");

    // Kill primary
    primary_handle.abort();
    tokio::time::sleep(std::time::Duration::from_millis(50)).await;

    let r2 = router
        .clone()
        .oneshot(Request::get("/api/health").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(r2.status(), StatusCode::OK);
    assert_eq!(r2.headers().get("x-served-by").unwrap(), "backup");

    let st = router
        .oneshot(Request::get("/proxy/status").body(Body::empty()).unwrap())
        .await
        .unwrap();
    let st_bytes = st.into_body().collect().await.unwrap().to_bytes();
    let st_val: serde_json::Value = serde_json::from_slice(&st_bytes).unwrap();
    assert_eq!(st_val["activeTarget"], "backup");
    assert_eq!(st_val["failoverCount"], 1);
}

#[tokio::test]
async fn test_rust_gateway_forwards_and_sets_security_headers() {
    let worker_listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let worker_addr = worker_listener.local_addr().unwrap();
    let worker_app = Router::new()
        .route("/api/health", get(|| async { "worker-ok" }))
        .route("/api/ping", get(|| async { "pong" }));
    tokio::spawn(async move {
        let _ = axum::serve(worker_listener, worker_app).await;
    });

    let gw_state = GatewayState::new(
        format!("http://{worker_addr}"),
        "gemini".into(),
        "gemini-3.5-flash-lite".into(),
    );
    let gw = build_gateway_router(gw_state, &["*".into()], None);

    let r_health = gw
        .clone()
        .oneshot(Request::get("/api/health").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(r_health.status(), StatusCode::OK);
    assert_eq!(
        r_health.headers().get("x-content-type-options").unwrap(),
        "nosniff"
    );
    assert_eq!(r_health.headers().get("x-frame-options").unwrap(), "DENY");

    let r_ping = gw
        .oneshot(Request::get("/api/ping").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(r_ping.status(), StatusCode::OK);
    assert_eq!(r_ping.headers().get("x-gateway").unwrap(), "rust-axum");
}
