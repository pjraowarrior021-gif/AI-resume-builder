import json
from app.schemas.resume import (
    AnalyzeResponse,
    BulletRewriteResponse,
    ChatEditRequest,
    ChatEditResponse,
    ClarifyingAnswer,
    CoverLetterResponse,
    ExecutiveBriefResponse,
    GapAnalysisResult,
    InterviewPrepResponse,
    LinkedInOptimizeResponse,
    ResumeData,
    ResumeImage,
    SummaryRewriteResponse,
    TailoredResumeResult,
    TailoringPreferences,
)
from app.services.llm_client import LLMClient

ANALYZE_SYSTEM = (
    "You are an expert ATS Resume Parser and Gap Analyzer. In a single pass:\n"
    "1. Parse the candidate's existing resume into structured JSON (`parsedResume`) and cleanly merge any "
    "user-provided additions (projects, skills, certifications, achievements, notes). Assign stable short IDs (exp-1, proj-1).\n"
    "2. Compare the merged resume against the target Job Description and preferences (`gapAnalysis`). "
    "Compute an honest matchScore (0-100), list matchedKeywords and missingKeywords, and generate up to 4 "
    "high-value clarifyingQuestions to gather real metrics or context.\n"
    "STRICT TRUTH RULE: Never invent jobs, employers, dates, degrees, or metrics not in the input. "
    "Preserve any image metadata (`id`, `label`, `placement`) with empty `dataUrl`."
)

TAILOR_SYSTEM = (
    "You are an expert Executive Resume Writer and ATS Reviewer. In a single pass:\n"
    "1. Rewrite summary, experience bullets, and project bullets using strong Action + Context + Result phrasing "
    "aligned with the target Job Description and requested tone. Incorporate all user additions and clarifying-question answers.\n"
    "2. Record every meaningful edit in `changes` (section, itemId, before, after, rationale).\n"
    "3. Audit the final resume in `atsReport` (overallScore 0-100, pageEstimate 1-4, warnings[], sectionOrder[]).\n"
    "STRICT TRUTH RULE: Every role, company, date, degree, skill, and metric MUST come strictly from the provided resume, "
    "user additions, or user answers: never invent numbers or experience. Preserve `images` metadata."
)

CHAT_EDIT_SYSTEM = (
    "You are an interactive AI Resume Editor. The user will give natural-language instructions to add, update, "
    "reorganize, or polish content in their current resume JSON. Apply their exact intent cleanly while keeping "
    "all existing facts truthful. If they ask to place or update an attached image, update its `placement` or `label`. "
    "Return `updatedResume`, a concise `assistantMessage` confirming what was changed, and `changes` entries."
)


def _strip_image_data(resume: ResumeData) -> tuple[ResumeData, dict[str, str]]:
    data_map = {img.id: img.dataUrl for img in resume.images if img.dataUrl}
    lean_images = [img.model_copy(update={"dataUrl": ""}) for img in resume.images]
    return resume.model_copy(update={"images": lean_images}), data_map


def _restore_image_data(
    resume: ResumeData, data_map: dict[str, str], fallback_images: list[ResumeImage] | None = None
) -> ResumeData:
    if not resume.images and fallback_images:
        return resume.model_copy(update={"images": fallback_images})
    restored = [
        img.model_copy(update={"dataUrl": data_map.get(img.id, img.dataUrl)})
        for img in resume.images
        if data_map.get(img.id, img.dataUrl)
    ]
    if not restored and fallback_images:
        restored = fallback_images
    return resume.model_copy(update={"images": restored})


def _deterministic_ats_warnings(resume: ResumeData, page_limit: int) -> list[str]:
    warnings: list[str] = []
    if not resume.contact.email:
        warnings.append("Missing email address in contact header.")
    if not resume.contact.name:
        warnings.append("Missing candidate name in contact header.")
    total_bullets = sum(len(e.bullets) for e in resume.experience) + sum(
        len(p.bullets) for p in resume.projects
    )
    if page_limit == 1 and total_bullets > 18:
        warnings.append(
            f"Resume has {total_bullets} bullets, which may exceed a 1-page layout."
        )
    return warnings


async def run_analyze_pipeline(
    resume_text: str,
    additional_info: str,
    job_description: str,
    preferences: TailoringPreferences,
    llm_client: LLMClient,
    images: list[ResumeImage] | None = None,
    provider: str | None = None,
    model: str | None = None,
) -> tuple[ResumeData, GapAnalysisResult]:
    attached_images = images or []
    image_meta = [img.model_copy(update={"dataUrl": ""}).model_dump() for img in attached_images]

    prompt = (
        f"EXISTING RESUME:\n{resume_text}\n\n"
        f"USER-PROVIDED NEW ADDITIONS / NOTES:\n{additional_info or 'None provided.'}\n\n"
        f"ATTACHED IMAGES METADATA:\n{json.dumps(image_meta)}\n\n"
        f"TARGET JOB DESCRIPTION:\n{job_description}\n\n"
        f"USER PREFERENCES:\n{preferences.model_dump_json()}"
    )
    result = await llm_client.generate_structured(
        system_prompt=ANALYZE_SYSTEM,
        user_prompt=prompt,
        response_model=AnalyzeResponse,
        provider=provider,
        model=model,
    )
    data_map = {img.id: img.dataUrl for img in attached_images if img.dataUrl}
    parsed = _restore_image_data(result.parsedResume, data_map, attached_images)
    return parsed, result.gapAnalysis


async def run_tailor_pipeline(
    parsed_resume: ResumeData,
    additional_info: str,
    job_description: str,
    preferences: TailoringPreferences,
    answers: list[ClarifyingAnswer],
    llm_client: LLMClient,
    provider: str | None = None,
    model: str | None = None,
) -> TailoredResumeResult:
    lean_resume, data_map = _strip_image_data(parsed_resume)
    answers_json = json.dumps([a.model_dump() for a in answers])

    prompt = (
        f"PARSED RESUME JSON:\n{lean_resume.model_dump_json()}\n\n"
        f"USER-PROVIDED NEW ADDITIONS / NOTES:\n{additional_info or 'None provided.'}\n\n"
        f"CLARIFYING QUESTION ANSWERS:\n{answers_json}\n\n"
        f"TARGET JOB DESCRIPTION:\n{job_description}\n\n"
        f"USER PREFERENCES:\n{preferences.model_dump_json()}"
    )
    result = await llm_client.generate_structured(
        system_prompt=TAILOR_SYSTEM,
        user_prompt=prompt,
        response_model=TailoredResumeResult,
        provider=provider,
        model=model,
    )

    restored_resume = _restore_image_data(result.tailoredResume, data_map, parsed_resume.images)
    local_warnings = _deterministic_ats_warnings(restored_resume, preferences.pageLimit)
    combined_warnings = list(dict.fromkeys([*result.atsReport.warnings, *local_warnings]))
    ats_report = result.atsReport.model_copy(update={"warnings": combined_warnings})

    return TailoredResumeResult(
        tailoredResume=restored_resume,
        changes=result.changes,
        atsReport=ats_report,
    )


async def run_chat_edit(
    current_resume: ResumeData,
    instruction: str,
    job_description: str,
    preferences: TailoringPreferences,
    llm_client: LLMClient,
    provider: str | None = None,
    model: str | None = None,
) -> ChatEditResponse:
    lean_resume, data_map = _strip_image_data(current_resume)
    prompt = (
        f"CURRENT RESUME JSON:\n{lean_resume.model_dump_json()}\n\n"
        f"USER INSTRUCTION:\n{instruction}\n\n"
        f"TARGET JOB DESCRIPTION (for context):\n{job_description or 'None provided.'}\n\n"
        f"PREFERENCES:\n{preferences.model_dump_json()}"
    )
    result = await llm_client.generate_structured(
        system_prompt=CHAT_EDIT_SYSTEM,
        user_prompt=prompt,
        response_model=ChatEditResponse,
        provider=provider,
        model=model,
    )
    restored = _restore_image_data(result.updatedResume, data_map, current_resume.images)
    return result.model_copy(update={"updatedResume": restored})


COVER_LETTER_SYSTEM = (
    "You are an executive career writer. Write a concise, high-impact cover letter tailored to the target Job Description "
    "using ONLY facts, projects, roles, and metrics present in the candidate's resume. "
    "Never invent experience or use clichés ('I am writing to express my interest', 'hit the ground running'). "
    "Return 3-4 crisp paragraphs with a clear subject line, salutation, closing, and signature."
)

INTERVIEW_PREP_SYSTEM = (
    "You are a senior hiring manager and technical interviewer. Based on the candidate's resume, missing JD keywords, "
    "and the target Job Description, generate 6 realistic interview questions (mix of technical, behavioral, and gap-probe) "
    "along with why each is asked and a concrete talkingPoint grounded in the candidate's real background."
)


async def run_cover_letter(
    resume: ResumeData,
    job_description: str,
    preferences: TailoringPreferences,
    llm_client: LLMClient,
    provider: str | None = None,
    model: str | None = None,
) -> CoverLetterResponse:
    lean_resume, _ = _strip_image_data(resume)
    prompt = (
        f"CANDIDATE RESUME JSON:\n{lean_resume.model_dump_json()}\n\n"
        f"TARGET JOB DESCRIPTION:\n{job_description}\n\n"
        f"PREFERENCES:\n{preferences.model_dump_json()}"
    )
    return await llm_client.generate_structured(
        system_prompt=COVER_LETTER_SYSTEM,
        user_prompt=prompt,
        response_model=CoverLetterResponse,
        provider=provider,
        model=model,
    )


async def run_interview_prep(
    resume: ResumeData,
    job_description: str,
    missing_keywords: list[str],
    llm_client: LLMClient,
    provider: str | None = None,
    model: str | None = None,
) -> InterviewPrepResponse:
    lean_resume, _ = _strip_image_data(resume)
    prompt = (
        f"CANDIDATE RESUME JSON:\n{lean_resume.model_dump_json()}\n\n"
        f"MISSING JD KEYWORDS:\n{json.dumps(missing_keywords)}\n\n"
        f"TARGET JOB DESCRIPTION:\n{job_description}"
    )
    return await llm_client.generate_structured(
        system_prompt=INTERVIEW_PREP_SYSTEM,
        user_prompt=prompt,
        response_model=InterviewPrepResponse,
        provider=provider,
        model=model,
    )


LINKEDIN_SYSTEM = (
    "You are a LinkedIn profile strategist. Using ONLY facts from the candidate's resume, "
    "generate: 3 punchy LinkedIn headlines (<220 chars each), a first-person About section (2-3 short paragraphs), "
    "up to 10 high-signal topSkills, and 4 concise experienceHighlights suitable for LinkedIn. "
    "Never invent roles, dates, or metrics."
)


async def run_linkedin_optimize(
    resume: ResumeData,
    job_description: str,
    preferences: TailoringPreferences,
    llm_client: LLMClient,
    provider: str | None = None,
    model: str | None = None,
) -> LinkedInOptimizeResponse:
    lean_resume, _ = _strip_image_data(resume)
    prompt = (
        f"CANDIDATE RESUME JSON:\n{lean_resume.model_dump_json()}\n\n"
        f"TARGET JOB DESCRIPTION (optional):\n{job_description or 'None provided.'}\n\n"
        f"PREFERENCES:\n{preferences.model_dump_json()}"
    )
    return await llm_client.generate_structured(
        system_prompt=LINKEDIN_SYSTEM,
        user_prompt=prompt,
        response_model=LinkedInOptimizeResponse,
        provider=provider,
        model=model,
    )


BULLET_REWRITE_SYSTEM = (
    "You are an expert ATS Resume Bullet Rewriter trained in the Google XYZ and STAR impact frameworks. "
    "Given a single resume bullet, role/company context, and optional target job description, produce exactly 3 distinct, "
    "high-impact variations: (1) 'Impact & Metrics', (2) 'Leadership & Ownership', and (3) 'Concise ATS'. "
    "Use strong active verbs at the start, eliminate weak duty phrasing ('responsible for', 'helped with'), and weave in relevant "
    "keywords if truthful. STRICT TRUTH RULE: Never invent specific numbers, percentages, or tools not implied by the original bullet. "
    "If the original bullet lacks metrics, preserve truthfulness and set `metricPrompt` to a short 1-sentence question asking the user "
    "what real metric they could add (e.g., latency reduction %, user count, or team size)."
)


async def run_rewrite_bullet(
    bullet: str,
    role: str,
    company: str,
    job_description: str,
    focus: str,
    llm_client: LLMClient,
    provider: str | None = None,
    model: str | None = None,
) -> BulletRewriteResponse:
    prompt = (
        f"ORIGINAL BULLET: {bullet}\n"
        f"ROLE: {role or 'Not specified'}\n"
        f"COMPANY: {company or 'Not specified'}\n"
        f"PREFERRED FOCUS: {focus}\n"
        f"TARGET JOB DESCRIPTION (optional):\n{job_description or 'None provided.'}"
    )
    return await llm_client.generate_structured(
        system_prompt=BULLET_REWRITE_SYSTEM,
        user_prompt=prompt,
        response_model=BulletRewriteResponse,
        provider=provider,
        model=model,
    )


SUMMARY_REWRITE_SYSTEM = (
    "You are an Executive Resume Strategist. Rewrite the candidate's professional summary (2-3 crisp sentences, 35-60 words) "
    "in the requested tone ('impact', 'executive', or 'technical'), tailored to the optional job description. "
    "Use ONLY verified facts from the candidate's resume. Never invent years of experience, companies, or metrics."
)


async def run_rewrite_summary(
    resume: ResumeData,
    job_description: str,
    tone: str,
    llm_client: LLMClient,
    provider: str | None = None,
    model: str | None = None,
) -> SummaryRewriteResponse:
    lean_resume, _ = _strip_image_data(resume)
    prompt = (
        f"REQUESTED TONE: {tone}\n"
        f"CANDIDATE RESUME JSON:\n{lean_resume.model_dump_json()}\n\n"
        f"TARGET JOB DESCRIPTION (optional):\n{job_description or 'None provided.'}"
    )
    return await llm_client.generate_structured(
        system_prompt=SUMMARY_REWRITE_SYSTEM,
        user_prompt=prompt,
        response_model=SummaryRewriteResponse,
        provider=provider,
        model=model,
    )


EXECUTIVE_BRIEF_SYSTEM = (
    "You are an Executive Career Strategist and Compensation Coach. Based ONLY on the candidate's verified resume "
    "and optional target job description, produce an Executive Positioning Brief: "
    "1. `seniorityBand`: Honest level assessment (e.g., 'Mid-Level IC', 'Senior Engineer', 'Staff / Principal', 'Director / VP'). "
    "2. `positioningStatement`: 2-sentence executive value proposition for recruiter intros. "
    "3. `leverageAnchors`: 3-4 concrete differentiators pulled directly from their resume (scale, systems, metrics). "
    "4. `scopeFramingTips`: 3 actionable tips on how to frame their scope and compensation expectations without underselling. "
    "5. `recruiterScreenHook`: A crisp 45-second spoken intro script for the first recruiter call. "
    "STRICT TRUTH RULE: Never invent salary figures, years, or metrics not grounded in the resume."
)


async def run_executive_brief(
    resume: ResumeData,
    job_description: str,
    llm_client: LLMClient,
    provider: str | None = None,
    model: str | None = None,
) -> ExecutiveBriefResponse:
    lean_resume, _ = _strip_image_data(resume)
    prompt = (
        f"CANDIDATE RESUME JSON:\n{lean_resume.model_dump_json()}\n\n"
        f"TARGET JOB DESCRIPTION (optional):\n{job_description or 'None provided.'}"
    )
    return await llm_client.generate_structured(
        system_prompt=EXECUTIVE_BRIEF_SYSTEM,
        user_prompt=prompt,
        response_model=ExecutiveBriefResponse,
        provider=provider,
        model=model,
    )
