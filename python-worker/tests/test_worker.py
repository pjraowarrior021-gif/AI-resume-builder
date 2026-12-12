import base64
from io import BytesIO
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app
from app.schemas.resume import (
    BulletRewriteResponse,
    BulletVariation,
    ContactInfo,
    ExecutiveBriefResponse,
    ExperienceItem,
    ResumeData,
    ResumeImage,
    SummaryRewriteResponse,
)
from app.services.exporter import export_docx, export_pdf
from app.services.parser import extract_text_from_file
from app.services.template_registry import ALL_TEMPLATE_IDS


def _sample_resume() -> ResumeData:
    buf = BytesIO()
    Image.new("RGB", (32, 32), color=(30, 58, 138)).save(buf, format="PNG")
    data_url = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")
    return ResumeData(
        contact=ContactInfo(name="Jordan Lee", email="jordan@example.com"),
        experience=[
            ExperienceItem(
                id="exp-1",
                company="Northstar",
                role="Engineer",
                startDate="2023",
                endDate="2026",
                bullets=["Built hybrid Rust + Python system."],
            )
        ],
        images=[ResumeImage(id="img-1", label="Headshot", placement="header_avatar", dataUrl=data_url)],
    )


def test_worker_health_and_exports() -> None:
    client = TestClient(app)
    h = client.get("/api/health")
    assert h.status_code == 200
    assert h.json()["role"] == "python-worker"

    resume = _sample_resume()
    pdf_bytes = export_pdf(resume)
    assert pdf_bytes.startswith(b"%PDF")
    assert "Jordan Lee" in extract_text_from_file("resume.pdf", pdf_bytes)

    docx_bytes = export_docx(resume)
    assert "Jordan Lee" in extract_text_from_file("resume.docx", docx_bytes)


def test_rewrite_bullet_and_summary_mocked(monkeypatch) -> None:
    class FakeLLMClient:
        async def generate_structured(self, *, response_model, **_kwargs):
            if response_model is BulletRewriteResponse:
                return BulletRewriteResponse(
                    variations=[
                        BulletVariation(
                            label="Impact & Metrics",
                            rewritten="Architected hybrid Rust + Python gateway reducing tail latency.",
                            rationale="Leads with strong verb and clear scope.",
                        )
                    ],
                    metricPrompt="What latency % reduction did you observe?",
                )
            if response_model is ExecutiveBriefResponse:
                return ExecutiveBriefResponse(
                    seniorityBand="Senior Engineer",
                    positioningStatement="Senior systems engineer specializing in Rust and Python.",
                    leverageAnchors=["Built hybrid Rust + Python system"],
                    scopeFramingTips=["Lead with latency and throughput ownership"],
                    recruiterScreenHook="I build high-throughput hybrid Rust and Python backends.",
                )
            return SummaryRewriteResponse(
                summary="Systems engineer building low-latency Rust and Python services.",
                rationale="Concise impact framing.",
            )

    monkeypatch.setattr("app.main.get_llm_client", lambda: FakeLLMClient())
    client = TestClient(app)

    res_b = client.post(
        "/api/rewrite-bullet",
        json={"bullet": "Worked on Rust + Python system", "role": "Engineer", "company": "Northstar"},
    )
    assert res_b.status_code == 200
    assert res_b.json()["variations"][0]["label"] == "Impact & Metrics"

    res_s = client.post(
        "/api/rewrite-summary",
        json={"resume": _sample_resume().model_dump(), "tone": "impact"},
    )
    assert res_s.status_code == 200
    assert "Systems engineer" in res_s.json()["summary"]

    res_e = client.post(
        "/api/executive-brief",
        json={"resume": _sample_resume().model_dump(), "jobDescription": "Staff Rust Engineer"},
    )
    assert res_e.status_code == 200
    assert res_e.json()["seniorityBand"] == "Senior Engineer"


def test_all_32_templates_export_pdf_and_docx() -> None:
    assert len(ALL_TEMPLATE_IDS) >= 32
    resume = _sample_resume()
    for tpl in ALL_TEMPLATE_IDS:
        pdf_bytes = export_pdf(resume, template=tpl)
        assert pdf_bytes.startswith(b"%PDF")
        docx_bytes = export_docx(resume, template=tpl)
        assert len(docx_bytes) > 1000
