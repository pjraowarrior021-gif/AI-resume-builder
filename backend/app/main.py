from pathlib import Path
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles
from app.config import get_settings
from app.schemas.resume import (
    AnalyzeRequest,
    AnalyzeResponse,
    ChatEditRequest,
    ChatEditResponse,
    ExportRequest,
    TailoredResumeResult,
    TailorRequest,
)
from app.services.exporter import export_docx, export_pdf
from app.services.llm_client import LLMClient, LLMConfigurationError, LLMInvocationError
from app.services.parser import extract_text_from_file
from app.services.pipeline import run_analyze_pipeline, run_chat_edit, run_tailor_pipeline

settings = get_settings()
app = FastAPI(title="FolioPress Resume Studio API", version="2.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_llm_client() -> LLMClient:
    return LLMClient(settings=get_settings())


@app.get("/api/health")
def health() -> dict[str, str]:
    s = get_settings()
    return {
        "status": "ok",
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


@app.post("/api/export/pdf")
def download_pdf(payload: ExportRequest) -> Response:
    pdf_bytes = export_pdf(payload.resume)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="tailored-resume.pdf"'},
    )


@app.post("/api/export/docx")
def download_docx(payload: ExportRequest) -> Response:
    docx_bytes = export_docx(payload.resume)
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": 'attachment; filename="tailored-resume.docx"'},
    )


FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str) -> FileResponse:
        target = FRONTEND_DIST / full_path
        if full_path and target.is_file():
            return FileResponse(target)
        return FileResponse(FRONTEND_DIST / "index.html")
