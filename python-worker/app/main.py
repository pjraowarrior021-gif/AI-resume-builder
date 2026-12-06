from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import Response
from app.config import get_settings
from app.schemas.resume import (
    AnalyzeRequest,
    AnalyzeResponse,
    BulletRewriteRequest,
    BulletRewriteResponse,
    ChatEditRequest,
    ChatEditResponse,
    CoverLetterRequest,
    CoverLetterResponse,
    ExecutiveBriefRequest,
    ExecutiveBriefResponse,
    ExportRequest,
    InterviewPrepRequest,
    InterviewPrepResponse,
    LinkedInOptimizeRequest,
    LinkedInOptimizeResponse,
    SummaryRewriteRequest,
    SummaryRewriteResponse,
    TailoredResumeResult,
    TailorRequest,
)
from app.services.exporter import export_docx, export_pdf
from app.services.llm_client import LLMClient, LLMConfigurationError, LLMInvocationError
from app.services.parser import extract_text_from_file
from app.services.pipeline import (
    run_analyze_pipeline,
    run_chat_edit,
    run_cover_letter,
    run_executive_brief,
    run_interview_prep,
    run_linkedin_optimize,
    run_rewrite_bullet,
    run_rewrite_summary,
    run_tailor_pipeline,
)

app = FastAPI(title="FolioPress Python AI & PDF Worker", version="3.0.0")


def get_llm_client() -> LLMClient:
    return LLMClient(settings=get_settings())


@app.get("/api/health")
def health() -> dict[str, str]:
    s = get_settings()
    return {
        "status": "ok",
        "role": "python-worker",
        "provider": s.llm_provider,
        "model": s.llm_model,
    }


@app.post("/api/parse-file")
async def parse_file(file: UploadFile = File(...)) -> dict[str, str]:
    content = await file.read()
    try:
        text = extract_text_from_file(file.filename or "resume.txt", content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"filename": file.filename or "resume.txt", "text": text}


@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze(payload: AnalyzeRequest) -> AnalyzeResponse:
    if not payload.resumeText.strip():
        raise HTTPException(status_code=400, detail="resumeText must not be empty.")
    if not payload.jobDescription.strip():
        raise HTTPException(status_code=400, detail="jobDescription must not be empty.")

    try:
        parsed_resume, gap_analysis = await run_analyze_pipeline(
            resume_text=payload.resumeText,
            additional_info=payload.additionalInfo,
            job_description=payload.jobDescription,
            preferences=payload.preferences,
            llm_client=get_llm_client(),
            images=payload.images,
            provider=payload.llmProvider,
            model=payload.llmModel,
        )
        return AnalyzeResponse(parsedResume=parsed_resume, gapAnalysis=gap_analysis)
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMInvocationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/tailor", response_model=TailoredResumeResult)
async def tailor(payload: TailorRequest) -> TailoredResumeResult:
    if not payload.jobDescription.strip():
        raise HTTPException(status_code=400, detail="jobDescription must not be empty.")

    try:
        return await run_tailor_pipeline(
            parsed_resume=payload.parsedResume,
            additional_info=payload.additionalInfo,
            job_description=payload.jobDescription,
            preferences=payload.preferences,
            answers=payload.answers,
            llm_client=get_llm_client(),
            provider=payload.llmProvider,
            model=payload.llmModel,
        )
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMInvocationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/chat-edit", response_model=ChatEditResponse)
async def chat_edit(payload: ChatEditRequest) -> ChatEditResponse:
    if not payload.instruction.strip():
        raise HTTPException(status_code=400, detail="instruction must not be empty.")

    try:
        return await run_chat_edit(
            current_resume=payload.currentResume,
            instruction=payload.instruction,
            job_description=payload.jobDescription,
            preferences=payload.preferences,
            llm_client=get_llm_client(),
            provider=payload.llmProvider,
            model=payload.llmModel,
        )
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMInvocationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/cover-letter", response_model=CoverLetterResponse)
async def cover_letter(payload: CoverLetterRequest) -> CoverLetterResponse:
    if not payload.jobDescription.strip():
        raise HTTPException(status_code=400, detail="jobDescription must not be empty.")
    try:
        return await run_cover_letter(
            resume=payload.resume,
            job_description=payload.jobDescription,
            preferences=payload.preferences,
            llm_client=get_llm_client(),
            provider=payload.llmProvider,
            model=payload.llmModel,
        )
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMInvocationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/interview-prep", response_model=InterviewPrepResponse)
async def interview_prep(payload: InterviewPrepRequest) -> InterviewPrepResponse:
    if not payload.jobDescription.strip():
        raise HTTPException(status_code=400, detail="jobDescription must not be empty.")
    try:
        return await run_interview_prep(
            resume=payload.resume,
            job_description=payload.jobDescription,
            missing_keywords=payload.missingKeywords,
            llm_client=get_llm_client(),
            provider=payload.llmProvider,
            model=payload.llmModel,
        )
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMInvocationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/linkedin-optimize", response_model=LinkedInOptimizeResponse)
async def linkedin_optimize(payload: LinkedInOptimizeRequest) -> LinkedInOptimizeResponse:
    try:
        return await run_linkedin_optimize(
            resume=payload.resume,
            job_description=payload.jobDescription,
            preferences=payload.preferences,
            llm_client=get_llm_client(),
            provider=payload.llmProvider,
            model=payload.llmModel,
        )
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMInvocationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/rewrite-bullet", response_model=BulletRewriteResponse)
async def rewrite_bullet(payload: BulletRewriteRequest) -> BulletRewriteResponse:
    if not payload.bullet.strip():
        raise HTTPException(status_code=400, detail="bullet must not be empty.")
    try:
        return await run_rewrite_bullet(
            bullet=payload.bullet,
            role=payload.role,
            company=payload.company,
            job_description=payload.jobDescription,
            focus=payload.focus,
            llm_client=get_llm_client(),
            provider=payload.llmProvider,
            model=payload.llmModel,
        )
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMInvocationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/rewrite-summary", response_model=SummaryRewriteResponse)
async def rewrite_summary(payload: SummaryRewriteRequest) -> SummaryRewriteResponse:
    try:
        return await run_rewrite_summary(
            resume=payload.resume,
            job_description=payload.jobDescription,
            tone=payload.tone,
            llm_client=get_llm_client(),
            provider=payload.llmProvider,
            model=payload.llmModel,
        )
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMInvocationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/executive-brief", response_model=ExecutiveBriefResponse)
async def executive_brief(payload: ExecutiveBriefRequest) -> ExecutiveBriefResponse:
    try:
        return await run_executive_brief(
            resume=payload.resume,
            job_description=payload.jobDescription,
            llm_client=get_llm_client(),
            provider=payload.llmProvider,
            model=payload.llmModel,
        )
    except LLMConfigurationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except LLMInvocationError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@app.post("/api/export/pdf")
def download_pdf(payload: ExportRequest) -> Response:
    pdf_bytes = export_pdf(payload.resume, payload.template, payload.density, payload.fontStyle)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="tailored-resume.pdf"'},
    )


@app.post("/api/export/docx")
def download_docx(payload: ExportRequest) -> Response:
    docx_bytes = export_docx(payload.resume, payload.template, payload.density, payload.fontStyle)
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": 'attachment; filename="tailored-resume.docx"'},
    )
