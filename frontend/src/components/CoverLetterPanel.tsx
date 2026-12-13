import { Check, Copy, Download, FileText, Mail, Wrench } from 'lucide-react';
import { useState } from 'react';
import {
  generateOutreachEmails,
  generateSkillGapProjects,
  type OutreachEmailsResponse,
  type SkillGapProjectsResponse,
} from '../api/client';
import type { CoverLetterResponse, ResumeData, TailoringPreferences } from '../types/resume';

interface CoverLetterPanelProps {
  hasResume: boolean;
  coverLetter: CoverLetterResponse | null;
  isGenerating: boolean;
  onGenerate: () => void;
  resume?: ResumeData | null;
  jobDescription?: string;
  preferences?: TailoringPreferences;
  missingKeywords?: string[];
}

export function CoverLetterPanel({
  hasResume,
  coverLetter,
  isGenerating,
  onGenerate,
  resume,
  jobDescription = '',
  preferences,
  missingKeywords = [],
}: CoverLetterPanelProps) {
  const [copied, setCopied] = useState(false);
  const [outreach, setOutreach] = useState<OutreachEmailsResponse | null>(null);
  const [loadingOutreach, setLoadingOutreach] = useState(false);
  const [gapProjects, setGapProjects] = useState<SkillGapProjectsResponse | null>(null);
  const [loadingProjects, setLoadingProjects] = useState(false);

  const handleGenerateOutreach = async () => {
    if (!resume || !preferences) return;
    setLoadingOutreach(true);
    try {
      const res = await generateOutreachEmails({ resume, jobDescription, preferences });
      setOutreach(res);
    } finally {
      setLoadingOutreach(false);
    }
  };

  const handleGenerateGapProjects = async () => {
    if (!preferences) return;
    setLoadingProjects(true);
    try {
      const res = await generateSkillGapProjects({ missingKeywords, preferences });
      setGapProjects(res);
    } finally {
      setLoadingProjects(false);
    }
  };

  const fullText = coverLetter
    ? [
        `Subject: ${coverLetter.subject}`,
        '',
        coverLetter.salutation,
        '',
        ...coverLetter.paragraphs.flatMap((p) => [p, '']),
        coverLetter.closing,
        coverLetter.signature,
      ].join('\n')
    : '';

  const handleCopy = async () => {
    if (!fullText) return;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadTxt = () => {
    if (!fullText) return;
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cover-letter.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 rounded-lg border border-[#E5E0D8] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] pb-3">
        <div>
          <h3 className="text-sm font-semibold text-[#18181B]">AI Cover Letter Generator</h3>
          <p className="text-xs text-[#52525B]">
            Grounded strictly in your resume facts and tailored to the target JD
          </p>
        </div>

        <button
          type="button"
          disabled={!hasResume || isGenerating}
          onClick={onGenerate}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md bg-[#9F1239] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#881337] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[34px]"
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          {isGenerating ? 'Writing Cover Letter...' : coverLetter ? 'Regenerate' : 'Generate Cover Letter'}
        </button>
      </div>

      {!coverLetter ? (
        <p className="rounded-md border border-dashed border-[#D6D0C4] bg-[#FAF8F5] p-6 text-center text-xs text-[#52525B]">
          {hasResume
            ? 'Click "Generate Cover Letter" to draft a tailored cover letter for this job.'
            : 'Analyze a resume first to enable 1-click cover letter generation.'}
        </p>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#F2EDE4] sm:min-h-[34px]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#047857]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#FAF8F5] sm:min-h-[34px]"
            >
              <Download className="h-3.5 w-3.5" />
              Download .txt
            </button>
          </div>

          <div className="space-y-3 rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-5 text-xs leading-relaxed text-[#18181B]">
            <p className="font-semibold text-[#9F1239]">Subject: {coverLetter.subject}</p>
            <p className="font-medium">{coverLetter.salutation}</p>
            {coverLetter.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <div className="pt-2">
              <p>{coverLetter.closing}</p>
              <p className="font-semibold">{coverLetter.signature}</p>
            </div>
          </div>
        </div>
      )}

      {resume && preferences && (
        <div className="grid grid-cols-1 gap-4 border-t border-[#E5E0D8] pt-4 lg:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] p-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="inline-flex items-center gap-1.5 text-xs font-bold text-[#18181B]">
                <Mail className="h-3.5 w-3.5 text-[#9F1239]" /> Cold Outreach &amp; Referral Pack
              </h4>
              <button
                type="button"
                disabled={loadingOutreach}
                onClick={() => void handleGenerateOutreach()}
                className="cursor-pointer rounded bg-[#18181B] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#27272A] disabled:opacity-50"
              >
                {loadingOutreach ? 'Drafting...' : 'Generate Outreach'}
              </button>
            </div>
            {outreach && (
              <div className="space-y-2 text-[11px]">
                {[
                  { label: 'Recruiter InMail', data: outreach.inmail },
                  { label: 'Referral Request', data: outreach.referral },
                  { label: 'Post-Interview Thank You', data: outreach.thankYou },
                ].map((item) => (
                  <div key={item.label} className="rounded border border-[#E5E0D8] bg-white p-2.5">
                    <p className="font-bold text-[#9F1239]">{item.label}: {item.data.subject}</p>
                    <p className="mt-1 whitespace-pre-line text-[#18181B]">{item.data.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] p-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="inline-flex items-center gap-1.5 text-xs font-bold text-[#18181B]">
                <Wrench className="h-3.5 w-3.5 text-[#9F1239]" /> Skill-Gap Weekend Projects
              </h4>
              <button
                type="button"
                disabled={loadingProjects}
                onClick={() => void handleGenerateGapProjects()}
                className="cursor-pointer rounded bg-[#18181B] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#27272A] disabled:opacity-50"
              >
                {loadingProjects ? 'Building...' : 'Build Proof Projects'}
              </button>
            </div>
            {gapProjects && (
              <div className="space-y-2 text-[11px]">
                {gapProjects.projects.map((proj, idx) => (
                  <div key={idx} className="rounded border border-[#E5E0D8] bg-white p-2.5">
                    <p className="font-bold text-[#18181B]">{proj.title}</p>
                    <p className="text-[10px] font-semibold text-[#9F1239]">
                      Covers: {proj.skillsCovered.join(', ')}
                    </p>
                    <p className="mt-1 text-[#52525B]">{proj.weekendPlan}</p>
                    <p className="mt-1 rounded bg-emerald-50 p-1.5 text-emerald-950">
                      <span className="font-semibold">Resume Bullet:</span> {proj.resumeBullet}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
