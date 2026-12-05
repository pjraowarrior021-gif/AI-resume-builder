import base64
from io import BytesIO
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app
from app.schemas.resume import (
    ContactInfo,
    EducationItem,
    ExperienceItem,
    ProjectItem,
    ResumeData,
    ResumeImage,
    SkillCategory,
    SkillsSection,
)
from app.services.exporter import export_docx, export_pdf
from app.services.parser import extract_text_from_file


def _tiny_png_data_url() -> str:
    buf = BytesIO()
    Image.new("RGB", (64, 64), color=(30, 58, 138)).save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def _rich_resume_with_images() -> ResumeData:
    data_url = _tiny_png_data_url()
    return ResumeData(
        contact=ContactInfo(
            name="Jordan Lee",
            email="jordan.lee@example.com",
            phone="555-0199",
            location="Austin, TX",
            links=["linkedin.com/in/jordanlee"],
        ),
        summary="Full-stack engineer specializing in TypeScript and Python.",
        experience=[
            ExperienceItem(
                id="exp-1",
                company="Northstar Labs",
                role="Senior Developer",
                startDate="2021",
                endDate="2026",
                location="Austin, TX",
                bullets=["Led migration to FastAPI & React, reducing deploy time by 40%."],
            )
        ],
        projects=[
            ProjectItem(
                id="proj-1",
                name="ResumeAgent",
                techStack=["React", "FastAPI"],
                link="github.com/jlee/resume-agent",
                bullets=["Built 4-stage ATS tailoring pipeline."],
            )
        ],
        skills=SkillsSection(
            categories=[SkillCategory(name="Core", items=["Python", "TypeScript", "React"])]
        ),
        education=[
            EducationItem(
                institution="UT Austin",
                degree="B.S. Computer Science",
                year="2020",
            )
        ],
        certifications=["AWS Certified Developer"],
        achievements=["1st Place Hackathon 2024"],
        images=[
            ResumeImage(id="img-avatar", label="Headshot", placement="header_avatar", dataUrl=data_url),
            ResumeImage(id="img-proj", label="Architecture Diagram", placement="projects", dataUrl=data_url),
        ],
    )


def test_pdf_and_docx_export_with_images_are_parseable() -> None:
    resume = _rich_resume_with_images()

    pdf_bytes = export_pdf(resume)
    assert pdf_bytes.startswith(b"%PDF")
    extracted_pdf = extract_text_from_file("resume.pdf", pdf_bytes)
    assert "Jordan Lee" in extracted_pdf
    assert "Northstar Labs" in extracted_pdf
    assert "Architecture Diagram" in extracted_pdf

    docx_bytes = export_docx(resume)
    assert len(docx_bytes) > 1500
    extracted_docx = extract_text_from_file("resume.docx", docx_bytes)
    assert "Jordan Lee" in extracted_docx
    assert "ResumeAgent" in extracted_docx


def test_export_endpoints() -> None:
    client = TestClient(app)
    payload = {"resume": _rich_resume_with_images().model_dump()}

    pdf_resp = client.post("/api/export/pdf", json=payload)
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"

    docx_resp = client.post("/api/export/docx", json=payload)
    assert docx_resp.status_code == 200
    assert "wordprocessingml" in docx_resp.headers["content-type"]
