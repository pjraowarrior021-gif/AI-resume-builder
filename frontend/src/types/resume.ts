export interface ContactInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  location: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  techStack: string[];
  link: string;
  bullets: string[];
}

export interface SkillCategory {
  name: string;
  items: string[];
}

export interface SkillsSection {
  categories: SkillCategory[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  year: string;
  details: string;
}

export type ImagePlacement =
  | 'header_avatar'
  | 'projects'
  | 'certifications'
  | 'achievements'
  | 'footer';

export interface ResumeImage {
  id: string;
  label: string;
  placement: ImagePlacement;
  dataUrl: string;
}

export interface ResumeData {
  contact: ContactInfo;
  summary: string;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillsSection;
  education: EducationItem[];
  certifications: string[];
  achievements: string[];
  images: ResumeImage[];
}

export interface TailoringPreferences {
  targetRole: string;
  tone: 'concise' | 'impact-driven' | 'executive' | 'technical';
  pageLimit: 1 | 2;
  focusAreas: string;
}

export interface ClarifyingQuestion {
  id: string;
  targetSection: string;
  question: string;
  reason: string;
}

export interface ClarifyingAnswer {
  questionId: string;
  answer: string;
}

export interface GapAnalysisResult {
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  clarifyingQuestions: ClarifyingQuestion[];
}

export interface DiffEntry {
  section: string;
  itemId: string;
  before: string;
  after: string;
  rationale: string;
}

export interface ATSReport {
  overallScore: number;
  pageEstimate: number;
  warnings: string[];
  sectionOrder: string[];
}

export interface AnalyzeResponse {
  parsedResume: ResumeData;
  gapAnalysis: GapAnalysisResult;
}

export interface TailoredResumeResult {
  tailoredResume: ResumeData;
  changes: DiffEntry[];
  atsReport: ATSReport;
}

export interface ChatEditResponse {
  updatedResume: ResumeData;
  assistantMessage: string;
  changes: DiffEntry[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  editCount?: number;
}

export type ResumeTemplate =
  | 'executive'
  | 'boardroom-charcoal'
  | 'wallstreet-serif'
  | 'managing-partner'
  | 'capital-gold'
  | 'diplomat-slate'
  | 'silicon-minimal'
  | 'systems-mono'
  | 'staff-architect'
  | 'cloud-cobalt'
  | 'devtools-slate'
  | 'kernel-clean'
  | 'academic-cv'
  | 'latex-classic'
  | 'fellowship-serif'
  | 'oxford-folio'
  | 'lab-monograph'
  | 'modern'
  | 'atelier-sidebar'
  | 'swiss-grid'
  | 'monocle-ink'
  | 'terracotta-press'
  | 'gallery-minimal'
  | 'emerald'
  | 'mckinsey-crisp'
  | 'bcg-clean'
  | 'product-lead'
  | 'venture-ink'
  | 'compact'
  | 'one-page-dense'
  | 'federal-structured'
  | 'clinical-clean'
  | 'teal-sidebar-pro'
  | 'cobalt-sidebar'
  | 'noir-crimson-sidebar'
  | 'amber-charcoal-split'
  | 'violet-sidebar'
  | 'warm-sand-editorial'
  | 'azure-banner-split'
  | 'obsidian-emerald-noir';
export type ResumeDensity = 'airy' | 'balanced' | 'compact';
export type ResumeFontStyle = 'editorial' | 'modern' | 'classic';

export interface CoverLetterResponse {
  subject: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export interface InterviewQuestionItem {
  category: 'technical' | 'behavioral' | 'gap-probe';
  question: string;
  whyAsked: string;
  talkingPoint: string;
}

export interface InterviewPrepResponse {
  questions: InterviewQuestionItem[];
}

export interface SavedVersion {
  id: string;
  label: string;
  savedAt: string;
  resume: ResumeData;
  template: ResumeTemplate;
  jobDescription: string;
}

export interface LinkedInOptimizeResponse {
  headlines: string[];
  aboutSection: string;
  topSkills: string[];
  experienceHighlights: string[];
}

export type JobApplicationStatus = 'saved' | 'applied' | 'interviewing' | 'offer' | 'rejected';

export interface JobApplicationItem {
  id: string;
  company: string;
  role: string;
  url: string;
  status: JobApplicationStatus;
  notes: string;
  updatedAt: string;
  snapshotId?: string;
  salary?: string;
}

export type BulletFocus = 'balanced' | 'metrics' | 'leadership' | 'concise';
export type SummaryTone = 'impact' | 'executive' | 'technical';

export interface BulletVariation {
  label: string;
  rewritten: string;
  rationale: string;
}

export interface BulletRewriteResponse {
  variations: BulletVariation[];
  metricPrompt: string;
}

export interface SummaryRewriteResponse {
  summary: string;
  rationale: string;
}

export interface BulletTarget {
  section: 'experience' | 'projects';
  itemIndex: number;
  bulletIndex: number;
  role: string;
  company: string;
  text: string;
}

export interface ExecutiveBriefResponse {
  seniorityBand: string;
  positioningStatement: string;
  leverageAnchors: string[];
  scopeFramingTips: string[];
  recruiterScreenHook: string;
}
