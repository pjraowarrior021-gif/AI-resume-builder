from typing import Literal
from pydantic import BaseModel, Field


class ContactInfo(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    links: list[str] = Field(default_factory=list)


class ExperienceItem(BaseModel):
    id: str = ""
    company: str = ""
    role: str = ""
    startDate: str = ""
    endDate: str = ""
    location: str = ""
    bullets: list[str] = Field(default_factory=list)


class ProjectItem(BaseModel):
    id: str = ""
    name: str = ""
    techStack: list[str] = Field(default_factory=list)
    link: str = ""
    bullets: list[str] = Field(default_factory=list)


class SkillCategory(BaseModel):
    name: str = ""
    items: list[str] = Field(default_factory=list)


class SkillsSection(BaseModel):
    categories: list[SkillCategory] = Field(default_factory=list)


class EducationItem(BaseModel):
    institution: str = ""
    degree: str = ""
    year: str = ""
    details: str = ""


class ResumeImage(BaseModel):
    id: str
    label: str = ""
    placement: Literal["header_avatar", "projects", "certifications", "achievements", "footer"] = "header_avatar"
    dataUrl: str = ""


class ResumeData(BaseModel):
    contact: ContactInfo = Field(default_factory=ContactInfo)
    summary: str = ""
    experience: list[ExperienceItem] = Field(default_factory=list)
    projects: list[ProjectItem] = Field(default_factory=list)
    skills: SkillsSection = Field(default_factory=SkillsSection)
    education: list[EducationItem] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    achievements: list[str] = Field(default_factory=list)
    images: list[ResumeImage] = Field(default_factory=list)


class TailoringPreferences(BaseModel):
    targetRole: str = ""
    tone: Literal["concise", "impact-driven", "executive", "technical"] = "impact-driven"
    pageLimit: Literal[1, 2] = 1
    focusAreas: str = ""


class ClarifyingQuestion(BaseModel):
    id: str
    targetSection: str
    question: str
    reason: str


class ClarifyingAnswer(BaseModel):
    questionId: str
    answer: str


class GapAnalysisResult(BaseModel):
    matchScore: int = Field(ge=0, le=100)
    matchedKeywords: list[str] = Field(default_factory=list)
    missingKeywords: list[str] = Field(default_factory=list)
    clarifyingQuestions: list[ClarifyingQuestion] = Field(default_factory=list)


class DiffEntry(BaseModel):
    section: str
    itemId: str = ""
    before: str
    after: str
    rationale: str


class ATSReport(BaseModel):
    overallScore: int = Field(ge=0, le=100)
    pageEstimate: int = Field(ge=1, le=4)
    warnings: list[str] = Field(default_factory=list)
    sectionOrder: list[str] = Field(default_factory=list)


class TailoredResumeResult(BaseModel):
    tailoredResume: ResumeData
    changes: list[DiffEntry] = Field(default_factory=list)
    atsReport: ATSReport


class AnalyzeRequest(BaseModel):
    resumeText: str
    additionalInfo: str = ""
    jobDescription: str
    preferences: TailoringPreferences = Field(default_factory=TailoringPreferences)
    images: list[ResumeImage] = Field(default_factory=list)
    llmProvider: str | None = None
    llmModel: str | None = None


class AnalyzeResponse(BaseModel):
    parsedResume: ResumeData
    gapAnalysis: GapAnalysisResult


class TailorRequest(BaseModel):
    parsedResume: ResumeData
    additionalInfo: str = ""
    jobDescription: str
    preferences: TailoringPreferences = Field(default_factory=TailoringPreferences)
    answers: list[ClarifyingAnswer] = Field(default_factory=list)
    llmProvider: str | None = None
    llmModel: str | None = None


class ChatEditRequest(BaseModel):
    currentResume: ResumeData
    instruction: str
    jobDescription: str = ""
    preferences: TailoringPreferences = Field(default_factory=TailoringPreferences)
    llmProvider: str | None = None
    llmModel: str | None = None


class ChatEditResponse(BaseModel):
    updatedResume: ResumeData
    assistantMessage: str
    changes: list[DiffEntry] = Field(default_factory=list)


class ExportRequest(BaseModel):
    resume: ResumeData
    template: Literal["executive", "modern", "compact", "emerald"] = "executive"
    density: Literal["airy", "balanced", "compact"] = "balanced"
    fontStyle: Literal["editorial", "modern", "classic"] = "editorial"


class CoverLetterRequest(BaseModel):
    resume: ResumeData
    jobDescription: str
    preferences: TailoringPreferences = Field(default_factory=TailoringPreferences)
    llmProvider: str | None = None
    llmModel: str | None = None


class CoverLetterResponse(BaseModel):
    subject: str
    salutation: str
    paragraphs: list[str]
    closing: str
    signature: str


class InterviewQuestionItem(BaseModel):
    category: Literal["technical", "behavioral", "gap-probe"]
    question: str
    whyAsked: str
    talkingPoint: str


class InterviewPrepRequest(BaseModel):
    resume: ResumeData
    jobDescription: str
    missingKeywords: list[str] = Field(default_factory=list)
    llmProvider: str | None = None
    llmModel: str | None = None


class InterviewPrepResponse(BaseModel):
    questions: list[InterviewQuestionItem]


class LinkedInOptimizeRequest(BaseModel):
    resume: ResumeData
    jobDescription: str = ""
    preferences: TailoringPreferences = Field(default_factory=TailoringPreferences)
    llmProvider: str | None = None
    llmModel: str | None = None


class LinkedInOptimizeResponse(BaseModel):
    headlines: list[str]
    aboutSection: str
    topSkills: list[str]
    experienceHighlights: list[str]


class BulletRewriteRequest(BaseModel):
    bullet: str
    role: str = ""
    company: str = ""
    jobDescription: str = ""
    focus: Literal["balanced", "metrics", "leadership", "concise"] = "balanced"
    llmProvider: str | None = None
    llmModel: str | None = None


class BulletVariation(BaseModel):
    label: str
    rewritten: str
    rationale: str


class BulletRewriteResponse(BaseModel):
    variations: list[BulletVariation]
    metricPrompt: str = ""


class SummaryRewriteRequest(BaseModel):
    resume: ResumeData
    jobDescription: str = ""
    tone: Literal["impact", "executive", "technical"] = "impact"
    llmProvider: str | None = None
    llmModel: str | None = None


class SummaryRewriteResponse(BaseModel):
    summary: str
    rationale: str


class ExecutiveBriefRequest(BaseModel):
    resume: ResumeData
    jobDescription: str = ""
    llmProvider: str | None = None
    llmModel: str | None = None


class ExecutiveBriefResponse(BaseModel):
    seniorityBand: str
    positioningStatement: str
    leverageAnchors: list[str]
    scopeFramingTips: list[str]
    recruiterScreenHook: str
