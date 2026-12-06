import base64
from io import BytesIO
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app
from app.schemas.resume import ContactInfo, ExperienceItem, ResumeData, ResumeImage
from app.services.exporter import export_docx, export_pdf
from app.services.parser import extract_text_from_file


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
