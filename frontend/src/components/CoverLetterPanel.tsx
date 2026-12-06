import { Check, Copy, Download, FileText } from 'lucide-react';
import { useState } from 'react';
import type { CoverLetterResponse } from '../types/resume';

interface CoverLetterPanelProps {
  hasResume: boolean;
  coverLetter: CoverLetterResponse | null;
  isGenerating: boolean;
  onGenerate: () => void;
}

export function CoverLetterPanel({
  hasResume,
  coverLetter,
  isGenerating,
  onGenerate,
}: CoverLetterPanelProps) {
  const [copied, setCopied] = useState(false);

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
    </div>
  );
}
