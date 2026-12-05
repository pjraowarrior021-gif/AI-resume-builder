from unittest.mock import AsyncMock
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.schemas.resume import (
    ATSReport,
    AnalyzeResponse,
    ChatEditResponse,
    ClarifyingQuestion,
    ContactInfo,
    DiffEntry,
    ExperienceItem,
    GapAnalysisResult,
    ResumeData,
    ResumeImage,
    SkillCategory,
    SkillsSection,
    TailoredResumeResult,
)


def _sample_resume() -> ResumeData:
    return ResumeData(
        contact=ContactInfo(
            name="Alex Rivera",
            email="alex@example.com",
            phone="+1-555-0100",
            location="San Francisco, CA",
            links=["github.com/arivera"],
        ),
        summary="Backend engineer with 4 years of Python and FastAPI experience.",
        experience=[
            ExperienceItem(
                id="exp-1",
                company="Acme Cloud",
                role="Software Engineer",
                startDate="2022-01",
                endDate="Present",
                location="Remote",
                bullets=["Built REST APIs in FastAPI serving internal services."],
            )
        ],
        skills=SkillsSection(
            categories=[SkillCategory(name="Backend", items=["Python", "FastAPI", "PostgreSQL"])]
        ),
        images=[
            ResumeImage(
                id="img-1",
                label="Profile Photo",
                placement="header_avatar",
                dataUrl="data:image/png;base64,iVBORw0KGgo=",
            )
        ],
    )


def test_analyze_tailor_and_chat_edit_preserve_images() -> None:
    parsed = _sample_resume()
    gap = GapAnalysisResult(
        matchScore=78,
        matchedKeywords=["Python", "FastAPI", "PostgreSQL"],
        missingKeywords=["Kubernetes", "Redis"],
        clarifyingQuestions=[
            ClarifyingQuestion(
                id="q-1",
                targetSection="experience",
                question="What latency or throughput improvement did your FastAPI APIs achieve?",
                reason="JD emphasizes high-throughput API optimization.",
            )
        ],
    )
    analyze_out = AnalyzeResponse(
        parsedResume=parsed.model_copy(
            update={"images": [parsed.images[0].model_copy(update={"dataUrl": ""})]}
        ),
        gapAnalysis=gap,
    )
    tailored_resume = parsed.model_copy(
        update={
            "experience": [
                ExperienceItem(
                    id="exp-1",
                    company="Acme Cloud",
                    role="Software Engineer",
                    startDate="2022-01",
                    endDate="Present",
                    location="Remote",
                    bullets=[
                        "Architected high-throughput FastAPI REST APIs, cutting p95 latency by 35%."
                    ],
                )
            ],
            "images": [parsed.images[0].model_copy(update={"dataUrl": ""})],
        }
    )
    tailor_out = TailoredResumeResult(
        tailoredResume=tailored_resume,
        changes=[
            DiffEntry(
                section="experience",
                itemId="exp-1",
                before="Built REST APIs in FastAPI serving internal services.",
                after="Architected high-throughput FastAPI REST APIs, cutting p95 latency by 35%.",
                rationale="Added user-verified latency metric.",
            )
        ],
        atsReport=ATSReport(
            overallScore=91,
            pageEstimate=1,
            warnings=[],
            sectionOrder=["Summary", "Experience", "Skills", "Education"],
        ),
    )
    chat_out = ChatEditResponse(
        updatedResume=tailored_resume.model_copy(
            update={"summary": "Senior Backend Engineer specializing in FastAPI and Redis."}
        ),
        assistantMessage="Updated your summary to highlight FastAPI and Redis.",
        changes=[
            DiffEntry(
                section="summary",
                itemId="summary",
                before=tailored_resume.summary,
                after="Senior Backend Engineer specializing in FastAPI and Redis.",
                rationale="Applied user chat instruction.",
            )
        ],
    )

    mock_client = AsyncMock()
    mock_client.generate_structured.side_effect = [analyze_out, tailor_out, chat_out]

    client = TestClient(app)
    with pytest.MonkeyPatch.context() as mp:
        mp.setattr("app.main.get_llm_client", lambda: mock_client)

        analyze_resp = client.post(
            "/api/analyze",
            json={
                "resumeText": "Alex Rivera - Software Engineer at Acme Cloud",
                "additionalInfo": "Built Redis cache layer in side project",
                "jobDescription": "Looking for Senior Python/FastAPI engineer with Redis and Kubernetes.",
                "images": [parsed.images[0].model_dump()],
            },
        )
        assert analyze_resp.status_code == 200
        analyze_data = analyze_resp.json()
        assert analyze_data["parsedResume"]["images"][0]["dataUrl"] == "data:image/png;base64,iVBORw0KGgo="

        tailor_resp = client.post(
            "/api/tailor",
            json={
                "parsedResume": analyze_data["parsedResume"],
                "additionalInfo": "Built Redis cache layer",
                "jobDescription": "Senior Python/FastAPI engineer",
                "answers": [{"questionId": "q-1", "answer": "Reduced p95 latency by 35%"}],
            },
        )
        assert tailor_resp.status_code == 200
        tailor_data = tailor_resp.json()
        assert tailor_data["atsReport"]["overallScore"] == 91
        assert tailor_data["tailoredResume"]["images"][0]["dataUrl"] == "data:image/png;base64,iVBORw0KGgo="

        chat_resp = client.post(
            "/api/chat-edit",
            json={
                "currentResume": tailor_data["tailoredResume"],
                "instruction": "Make my summary highlight FastAPI and Redis",
            },
        )
        assert chat_resp.status_code == 200
        chat_data = chat_resp.json()
        assert "Redis" in chat_data["updatedResume"]["summary"]
        assert chat_data["updatedResume"]["images"][0]["dataUrl"] == "data:image/png;base64,iVBORw0KGgo="


def test_analyze_rejects_empty_inputs() -> None:
    client = TestClient(app)
    resp = client.post(
        "/api/analyze",
        json={"resumeText": "   ", "jobDescription": "Python Engineer"},
    )
    assert resp.status_code == 400
