use std::collections::{HashMap, HashSet};
use crate::llm::{generate_structured, LlmBackend, LlmError};
use crate::models::{
    AnalyzeResponse, ChatEditResponse, ClarifyingAnswer, ResumeData, ResumeImage,
    TailoredResumeResult, TailoringPreferences,
};

const ANALYZE_SYSTEM: &str = "You are an expert ATS Resume Parser and Gap Analyzer. In a single pass:
1. Parse the candidate's existing resume into `parsedResume` and cleanly merge any user-provided additions (projects, skills, certifications, achievements, notes). Assign stable short IDs (exp-1, proj-1).
2. Compare the merged resume against the target Job Description and preferences (`gapAnalysis`). Compute an honest matchScore (0-100), list matchedKeywords and missingKeywords, and generate up to 4 high-value clarifyingQuestions to gather real metrics or context.
STRICT TRUTH RULE: Never invent jobs, employers, dates, degrees, or metrics not in the input. Preserve any image metadata (`id`, `label`, `placement`) with empty `dataUrl`.";

const ANALYZE_SCHEMA: &str = r#"{"parsedResume":{"contact":{"name":"","email":"","phone":"","location":"","links":[""]},"summary":"","experience":[{"id":"","company":"","role":"","startDate":"","endDate":"","location":"","bullets":[""]}],"projects":[{"id":"","name":"","techStack":[""],"link":"","bullets":[""]}],"skills":{"categories":[{"name":"","items":[""]}]},"education":[{"institution":"","degree":"","year":"","details":""}],"certifications":[""],"achievements":[""],"images":[{"id":"","label":"","placement":"header_avatar","dataUrl":""}]},"gapAnalysis":{"matchScore":0,"matchedKeywords":[""],"missingKeywords":[""],"clarifyingQuestions":[{"id":"","targetSection":"","question":"","reason":""}]}}"#;

const TAILOR_SYSTEM: &str = "You are an expert Executive Resume Writer and ATS Reviewer. In a single pass:
1. Rewrite summary, experience bullets, and project bullets using strong Action + Context + Result phrasing aligned with the target Job Description and requested tone. Incorporate all user additions and clarifying-question answers.
2. Record every meaningful edit in `changes` (section, itemId, before, after, rationale).
3. Audit the final resume in `atsReport` (overallScore 0-100, pageEstimate 1-4, warnings[], sectionOrder[]).
STRICT TRUTH RULE: Every role, company, date, degree, skill, and metric MUST come strictly from the provided resume, user additions, or user answers. Preserve `images` metadata.";

const TAILOR_SCHEMA: &str = r#"{"tailoredResume":{"contact":{"name":"","email":"","phone":"","location":"","links":[""]},"summary":"","experience":[{"id":"","company":"","role":"","startDate":"","endDate":"","location":"","bullets":[""]}],"projects":[{"id":"","name":"","techStack":[""],"link":"","bullets":[""]}],"skills":{"categories":[{"name":"","items":[""]}]},"education":[{"institution":"","degree":"","year":"","details":""}],"certifications":[""],"achievements":[""],"images":[{"id":"","label":"","placement":"header_avatar","dataUrl":""}]},"changes":[{"section":"","itemId":"","before":"","after":"","rationale":""}],"atsReport":{"overallScore":0,"pageEstimate":1,"warnings":[""],"sectionOrder":[""]}}"#;

const CHAT_EDIT_SYSTEM: &str = "You are an interactive AI Resume Editor. The user will give natural-language instructions to add, update, reorganize, or polish content in their current resume JSON. Apply their exact intent cleanly while keeping all existing facts truthful. If they ask to place or update an attached image, update its `placement` or `label`. Return `updatedResume`, a concise `assistantMessage` confirming what was changed, and `changes` entries.";

const CHAT_EDIT_SCHEMA: &str = r#"{"updatedResume":{"contact":{"name":"","email":"","phone":"","location":"","links":[""]},"summary":"","experience":[{"id":"","company":"","role":"","startDate":"","endDate":"","location":"","bullets":[""]}],"projects":[{"id":"","name":"","techStack":[""],"link":"","bullets":[""]}],"skills":{"categories":[{"name":"","items":[""]}]},"education":[{"institution":"","degree":"","year":"","details":""}],"certifications":[""],"achievements":[""],"images":[{"id":"","label":"","placement":"header_avatar","dataUrl":""}]},"assistantMessage":"","changes":[{"section":"","itemId":"","before":"","after":"","rationale":""}]}"#;

fn strip_image_data(resume: &ResumeData) -> (ResumeData, HashMap<String, String>) {
    let mut data_map = HashMap::new();
    let mut lean_images = Vec::with_capacity(resume.images.len());
    for img in &resume.images {
        if !img.data_url.is_empty() {
            data_map.insert(img.id.clone(), img.data_url.clone());
        }
        let mut copy = img.clone();
        copy.data_url.clear();
        lean_images.push(copy);
    }
    let mut lean = resume.clone();
    lean.images = lean_images;
    (lean, data_map)
}

fn restore_image_data(
    mut resume: ResumeData,
    data_map: &HashMap<String, String>,
    fallback: &[ResumeImage],
) -> ResumeData {
    let mut restored: Vec<ResumeImage> = resume
        .images
        .into_iter()
        .filter_map(|mut img| {
            if let Some(url) = data_map.get(&img.id) {
                img.data_url = url.clone();
            }
            if img.data_url.is_empty() {
                None
            } else {
                Some(img)
            }
        })
        .collect();

    if restored.is_empty() && !fallback.is_empty() {
        restored = fallback.to_vec();
    }
    resume.images = restored;
    resume
}

fn deterministic_ats_warnings(resume: &ResumeData, page_limit: u8) -> Vec<String> {
    let mut warnings = Vec::new();
    if resume.contact.email.trim().is_empty() {
        warnings.push("Missing email address in contact header.".to_string());
    }
    if resume.contact.name.trim().is_empty() {
        warnings.push("Missing candidate name in contact header.".to_string());
    }
    let total_bullets: usize = resume.experience.iter().map(|e| e.bullets.len()).sum::<usize>()
        + resume.projects.iter().map(|p| p.bullets.len()).sum::<usize>();
    if page_limit == 1 && total_bullets > 18 {
        warnings.push(format!(
            "Resume has {total_bullets} bullets, which may exceed a 1-page layout."
        ));
    }
    warnings
}

pub async fn run_analyze_pipeline(
    resume_text: &str,
    additional_info: &str,
    job_description: &str,
    preferences: &TailoringPreferences,
    images: &[ResumeImage],
    backend: &dyn LlmBackend,
    provider: Option<&str>,
    model: Option<&str>,
) -> Result<AnalyzeResponse, LlmError> {
    let image_meta: Vec<ResumeImage> = images
        .iter()
        .map(|i| {
            let mut copy = i.clone();
            copy.data_url.clear();
            copy
        })
        .collect();

    let additions = if additional_info.trim().is_empty() {
        "None provided."
    } else {
        additional_info
    };
    let prompt = format!(
        "EXISTING RESUME:\n{resume_text}\n\nUSER-PROVIDED NEW ADDITIONS / NOTES:\n{additions}\n\nATTACHED IMAGES METADATA:\n{}\n\nTARGET JOB DESCRIPTION:\n{job_description}\n\nUSER PREFERENCES:\n{}",
        serde_json::to_string(&image_meta).unwrap_or_else(|_| "[]".into()),
        serde_json::to_string(preferences).unwrap_or_else(|_| "{}".into()),
    );

    let mut result: AnalyzeResponse = generate_structured(
        backend,
        ANALYZE_SYSTEM,
        &prompt,
        ANALYZE_SCHEMA,
        provider,
        model,
    )
    .await?;

    let mut data_map = HashMap::new();
    for img in images {
        if !img.data_url.is_empty() {
            data_map.insert(img.id.clone(), img.data_url.clone());
        }
    }
    result.parsed_resume = restore_image_data(result.parsed_resume, &data_map, images);
    Ok(result)
}

pub async fn run_tailor_pipeline(
    parsed_resume: &ResumeData,
    additional_info: &str,
    job_description: &str,
    preferences: &TailoringPreferences,
    answers: &[ClarifyingAnswer],
    backend: &dyn LlmBackend,
    provider: Option<&str>,
    model: Option<&str>,
) -> Result<TailoredResumeResult, LlmError> {
    let (lean_resume, data_map) = strip_image_data(parsed_resume);
    let additions = if additional_info.trim().is_empty() {
        "None provided."
    } else {
        additional_info
    };

    let prompt = format!(
        "PARSED RESUME JSON:\n{}\n\nUSER-PROVIDED NEW ADDITIONS / NOTES:\n{additions}\n\nCLARIFYING QUESTION ANSWERS:\n{}\n\nTARGET JOB DESCRIPTION:\n{job_description}\n\nUSER PREFERENCES:\n{}",
        serde_json::to_string(&lean_resume).unwrap_or_else(|_| "{}".into()),
        serde_json::to_string(answers).unwrap_or_else(|_| "[]".into()),
        serde_json::to_string(preferences).unwrap_or_else(|_| "{}".into()),
    );

    let mut result: TailoredResumeResult = generate_structured(
        backend,
        TAILOR_SYSTEM,
        &prompt,
        TAILOR_SCHEMA,
        provider,
        model,
    )
    .await?;

    result.tailored_resume =
        restore_image_data(result.tailored_resume, &data_map, &parsed_resume.images);

    let mut seen = HashSet::new();
    let mut combined_warnings = Vec::new();
    for w in result
        .ats_report
        .warnings
        .into_iter()
        .chain(deterministic_ats_warnings(
            &result.tailored_resume,
            preferences.page_limit,
        ))
    {
        if seen.insert(w.clone()) {
            combined_warnings.push(w);
        }
    }
    result.ats_report.warnings = combined_warnings;
    Ok(result)
}

pub async fn run_chat_edit(
    current_resume: &ResumeData,
    instruction: &str,
    job_description: &str,
    preferences: &TailoringPreferences,
    backend: &dyn LlmBackend,
    provider: Option<&str>,
    model: Option<&str>,
) -> Result<ChatEditResponse, LlmError> {
    let (lean_resume, data_map) = strip_image_data(current_resume);
    let jd = if job_description.trim().is_empty() {
        "None provided."
    } else {
        job_description
    };

    let prompt = format!(
        "CURRENT RESUME JSON:\n{}\n\nUSER INSTRUCTION:\n{instruction}\n\nTARGET JOB DESCRIPTION (for context):\n{jd}\n\nPREFERENCES:\n{}",
        serde_json::to_string(&lean_resume).unwrap_or_else(|_| "{}".into()),
        serde_json::to_string(preferences).unwrap_or_else(|_| "{}".into()),
    );

    let mut result: ChatEditResponse = generate_structured(
        backend,
        CHAT_EDIT_SYSTEM,
        &prompt,
        CHAT_EDIT_SCHEMA,
        provider,
        model,
    )
    .await?;

    result.updated_resume =
        restore_image_data(result.updated_resume, &data_map, &current_resume.images);
    Ok(result)
}
