import type {
  AnalyzeResponse,
  ChatEditResponse,
  ClarifyingAnswer,
  CoverLetterResponse,
  InterviewPrepResponse,
  LinkedInOptimizeResponse,
  ResumeData,
  ResumeDensity,
  ResumeFontStyle,
  ResumeImage,
  ResumeTemplate,
  TailoredResumeResult,
  TailoringPreferences,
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
  template: ResumeTemplate = 'executive',
  density: ResumeDensity = 'balanced',
  fontStyle: ResumeFontStyle = 'editorial',
): Promise<void> {
  const res = await fetch(`/api/export/${format}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resume, template, density, fontStyle }),
  });
  if (!res.ok) {
    throw new Error(`Failed to export ${format.toUpperCase()} (${res.status})`);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `tailored-resume.${format}`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
