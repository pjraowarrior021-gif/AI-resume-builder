use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ContactInfo {
    pub name: String,
    pub email: String,
    pub phone: String,
    pub location: String,
    pub links: Vec<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ExperienceItem {
    pub id: String,
    pub company: String,
    pub role: String,
    #[serde(rename = "startDate")]
    pub start_date: String,
    #[serde(rename = "endDate")]
    pub end_date: String,
    pub location: String,
    pub bullets: Vec<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ProjectItem {
    pub id: String,
    pub name: String,
    #[serde(rename = "techStack")]
    pub tech_stack: Vec<String>,
    pub link: String,
    pub bullets: Vec<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct SkillCategory {
    pub name: String,
    pub items: Vec<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct SkillsSection {
    pub categories: Vec<SkillCategory>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct EducationItem {
    pub institution: String,
    pub degree: String,
    pub year: String,
    pub details: String,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ResumeImage {
    pub id: String,
    pub label: String,
    pub placement: String,
    #[serde(rename = "dataUrl")]
    pub data_url: String,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ResumeData {
    pub contact: ContactInfo,
    pub summary: String,
    pub experience: Vec<ExperienceItem>,
    pub projects: Vec<ProjectItem>,
    pub skills: SkillsSection,
    pub education: Vec<EducationItem>,
    pub certifications: Vec<String>,
    pub achievements: Vec<String>,
    pub images: Vec<ResumeImage>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(default)]
pub struct TailoringPreferences {
    #[serde(rename = "targetRole")]
    pub target_role: String,
    pub tone: String,
    #[serde(rename = "pageLimit")]
    pub page_limit: u8,
    #[serde(rename = "focusAreas")]
    pub focus_areas: String,
}

impl Default for TailoringPreferences {
    fn default() -> Self {
        Self {
            target_role: String::new(),
            tone: "impact-driven".into(),
            page_limit: 1,
            focus_areas: String::new(),
        }
    }
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ClarifyingQuestion {
    pub id: String,
    #[serde(rename = "targetSection")]
    pub target_section: String,
    pub question: String,
    pub reason: String,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ClarifyingAnswer {
    #[serde(rename = "questionId")]
    pub question_id: String,
    pub answer: String,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct GapAnalysisResult {
    #[serde(rename = "matchScore")]
    pub match_score: u8,
    #[serde(rename = "matchedKeywords")]
    pub matched_keywords: Vec<String>,
    #[serde(rename = "missingKeywords")]
    pub missing_keywords: Vec<String>,
    #[serde(rename = "clarifyingQuestions")]
    pub clarifying_questions: Vec<ClarifyingQuestion>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct DiffEntry {
    pub section: String,
    #[serde(rename = "itemId")]
    pub item_id: String,
    pub before: String,
    pub after: String,
    pub rationale: String,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ATSReport {
    #[serde(rename = "overallScore")]
    pub overall_score: u8,
    #[serde(rename = "pageEstimate")]
    pub page_estimate: u8,
    pub warnings: Vec<String>,
    #[serde(rename = "sectionOrder")]
    pub section_order: Vec<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct AnalyzeRequest {
    #[serde(rename = "resumeText")]
    pub resume_text: String,
    #[serde(rename = "additionalInfo")]
    pub additional_info: String,
    #[serde(rename = "jobDescription")]
    pub job_description: String,
    pub preferences: TailoringPreferences,
    pub images: Vec<ResumeImage>,
    #[serde(rename = "llmProvider")]
    pub llm_provider: Option<String>,
    #[serde(rename = "llmModel")]
    pub llm_model: Option<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct AnalyzeResponse {
    #[serde(rename = "parsedResume")]
    pub parsed_resume: ResumeData,
    #[serde(rename = "gapAnalysis")]
    pub gap_analysis: GapAnalysisResult,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct TailorRequest {
    #[serde(rename = "parsedResume")]
    pub parsed_resume: ResumeData,
    #[serde(rename = "additionalInfo")]
    pub additional_info: String,
    #[serde(rename = "jobDescription")]
    pub job_description: String,
    pub preferences: TailoringPreferences,
    pub answers: Vec<ClarifyingAnswer>,
    #[serde(rename = "llmProvider")]
    pub llm_provider: Option<String>,
    #[serde(rename = "llmModel")]
    pub llm_model: Option<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct TailoredResumeResult {
    #[serde(rename = "tailoredResume")]
    pub tailored_resume: ResumeData,
    pub changes: Vec<DiffEntry>,
    #[serde(rename = "atsReport")]
    pub ats_report: ATSReport,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ChatEditRequest {
    #[serde(rename = "currentResume")]
    pub current_resume: ResumeData,
    pub instruction: String,
    #[serde(rename = "jobDescription")]
    pub job_description: String,
    pub preferences: TailoringPreferences,
    #[serde(rename = "llmProvider")]
    pub llm_provider: Option<String>,
    #[serde(rename = "llmModel")]
    pub llm_model: Option<String>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ChatEditResponse {
    #[serde(rename = "updatedResume")]
    pub updated_resume: ResumeData,
    #[serde(rename = "assistantMessage")]
    pub assistant_message: String,
    pub changes: Vec<DiffEntry>,
}

#[derive(Clone, Debug, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ExportRequest {
    pub resume: ResumeData,
}
