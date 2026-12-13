import type {
  AnalyzeResponse,
  BulletFocus,
  BulletRewriteResponse,
  ChatEditResponse,
  ClarifyingAnswer,
  CoverLetterResponse,
  ExecutiveBriefResponse,
  InterviewPrepResponse,
  LinkedInOptimizeResponse,
  ResumeData,
  ResumeDensity,
  ResumeFontStyle,
  ResumeImage,
  ResumeTemplate,
  SummaryRewriteResponse,
  SummaryTone,
  TailoredResumeResult,
  TailoringPreferences,
  TypographySettings,
} from '../types/resume';

async function handleJsonResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = (await res.json()) as { detail?: string };
      if (err.detail) message = err.detail;
    } catch {
      // keep fallback message
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function parseResumeFile(file: File): Promise<{ filename: string; text: string }> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/parse-file', { method: 'POST', body: form });
  return handleJsonResponse<{ filename: string; text: string }>(res);
}

export async function analyzeResume(params: {
  resumeText: string;
  additionalInfo: string;
  jobDescription: string;
  preferences: TailoringPreferences;
  images: ResumeImage[];
  llmProvider?: string;
  llmModel?: string;
}): Promise<AnalyzeResponse> {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<AnalyzeResponse>(res);
}

export async function tailorResume(params: {
  parsedResume: ResumeData;
  additionalInfo: string;
  jobDescription: string;
  preferences: TailoringPreferences;
  answers: ClarifyingAnswer[];
  llmProvider?: string;
  llmModel?: string;
}): Promise<TailoredResumeResult> {
  const res = await fetch('/api/tailor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<TailoredResumeResult>(res);
}

export async function chatEditResume(params: {
  currentResume: ResumeData;
  instruction: string;
  jobDescription: string;
  preferences: TailoringPreferences;
  llmProvider?: string;
  llmModel?: string;
}): Promise<ChatEditResponse> {
  const res = await fetch('/api/chat-edit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<ChatEditResponse>(res);
}

export async function generateCoverLetter(params: {
  resume: ResumeData;
  jobDescription: string;
  preferences: TailoringPreferences;
  llmProvider?: string;
  llmModel?: string;
}): Promise<CoverLetterResponse> {
  const res = await fetch('/api/cover-letter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<CoverLetterResponse>(res);
}

export async function generateInterviewPrep(params: {
  resume: ResumeData;
  jobDescription: string;
  missingKeywords: string[];
  llmProvider?: string;
  llmModel?: string;
}): Promise<InterviewPrepResponse> {
  const res = await fetch('/api/interview-prep', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<InterviewPrepResponse>(res);
}

export async function optimizeLinkedIn(params: {
  resume: ResumeData;
  jobDescription: string;
  preferences: TailoringPreferences;
  llmProvider?: string;
  llmModel?: string;
}): Promise<LinkedInOptimizeResponse> {
  const res = await fetch('/api/linkedin-optimize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<LinkedInOptimizeResponse>(res);
}

export async function downloadExportedResume(
  format: 'pdf' | 'docx',
  resume: ResumeData,
  template: ResumeTemplate = 'meridian-exec',
  density: ResumeDensity = 'balanced',
  fontStyle: ResumeFontStyle = 'editorial',
  typography?: TypographySettings,
): Promise<void> {
  const res = await fetch(`/api/export/${format}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resume, template, density, fontStyle, typography }),
  });
  if (!res.ok) {
    throw new Error(`Failed to export ${format.toUpperCase()} (${res.status})`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = (resume.contact.name || 'tailored')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  anchor.href = url;
  anchor.download = `${safeName || 'tailored'}_Resume.${format}`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function fetchExportedPdfBytes(
  resume: ResumeData,
  template: ResumeTemplate = 'meridian-exec',
  density: ResumeDensity = 'balanced',
  fontStyle: ResumeFontStyle = 'editorial',
): Promise<Uint8Array> {
  const res = await fetch('/api/export/pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resume, template, density, fontStyle }),
  });
  if (!res.ok) {
    throw new Error(`Failed to compile PDF for X-Ray (${res.status})`);
  }
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

export async function rewriteBullet(params: {
  bullet: string;
  role: string;
  company: string;
  jobDescription: string;
  focus?: BulletFocus;
}): Promise<BulletRewriteResponse> {
  const res = await fetch('/api/rewrite-bullet', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<BulletRewriteResponse>(res);
}

export async function rewriteSummary(params: {
  resume: ResumeData;
  jobDescription: string;
  tone: SummaryTone;
}): Promise<SummaryRewriteResponse> {
  const res = await fetch('/api/rewrite-summary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<SummaryRewriteResponse>(res);
}

export async function generateExecutiveBrief(params: {
  resume: ResumeData;
  jobDescription: string;
}): Promise<ExecutiveBriefResponse> {
  const res = await fetch('/api/executive-brief', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<ExecutiveBriefResponse>(res);
}

export async function fetchJobFromUrl(url: string): Promise<{ title: string; url: string; description: string }> {
  const res = await fetch('/api/fetch-job-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  return handleJsonResponse<{ title: string; url: string; description: string }>(res);
}

export async function translateResume(params: {
  resume: ResumeData;
  targetLanguage: string;
  llmProvider?: string;
  llmModel?: string;
}): Promise<{ translatedResume: ResumeData; language: string; note?: string }> {
  const res = await fetch('/api/translate-resume', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<{ translatedResume: ResumeData; language: string; note?: string }>(res);
}

export async function gradeInterviewAnswer(params: {
  question: string;
  answer: string;
  jobDescription: string;
  llmProvider?: string;
  llmModel?: string;
}): Promise<{ score: number; strengths: string[]; improvements: string[]; sampleUpgrade: string }> {
  const res = await fetch('/api/interview-feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<{ score: number; strengths: string[]; improvements: string[]; sampleUpgrade: string }>(res);
}


export interface OutreachEmailsResponse {
  inmail: { subject: string; body: string };
  referral: { subject: string; body: string };
  thankYou: { subject: string; body: string };
}

export interface SkillGapProjectsResponse {
  projects: Array<{
    title: string;
    skillsCovered: string[];
    weekendPlan: string;
    resumeBullet: string;
  }>;
}

export async function generateOutreachEmails(params: {
  resume: ResumeData;
  jobDescription: string;
  preferences: TailoringPreferences;
  llmProvider?: string;
  llmModel?: string;
}): Promise<OutreachEmailsResponse> {
  const res = await fetch('/api/outreach-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<OutreachEmailsResponse>(res);
}

export async function generateSkillGapProjects(params: {
  missingKeywords: string[];
  preferences: TailoringPreferences;
  llmProvider?: string;
  llmModel?: string;
}): Promise<SkillGapProjectsResponse> {
  const res = await fetch('/api/skill-gap-projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  return handleJsonResponse<SkillGapProjectsResponse>(res);
}
