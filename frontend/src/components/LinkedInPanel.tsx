import { Check, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';
import type { LinkedInOptimizeResponse } from '../types/resume';

interface LinkedInPanelProps {
  hasResume: boolean;
  data: LinkedInOptimizeResponse | null;
  isGenerating: boolean;
  onGenerate: () => void;
}

export function LinkedInPanel({
  hasResume,
  data,
  isGenerating,
  onGenerate,
}: LinkedInPanelProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4 rounded-lg border border-[#E5E0D8] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] pb-3">
        <div>
          <h3 className="text-sm font-semibold text-[#18181B]">LinkedIn Profile Optimizer</h3>
          <p className="text-xs text-[#52525B]">
            Generate tailored headlines, About summary, and top skills from your resume
          </p>
        </div>

        <button
          type="button"
          disabled={!hasResume || isGenerating}
          onClick={onGenerate}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md bg-[#9F1239] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#881337] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[34px]"
        >
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          {isGenerating ? 'Optimizing...' : data ? 'Regenerate' : 'Optimize LinkedIn'}
        </button>
      </div>

      {!data ? (
        <p className="rounded-md border border-dashed border-[#D6D0C4] bg-[#FAF8F5] p-6 text-center text-xs text-[#52525B]">
          {hasResume
            ? 'Click "Optimize LinkedIn" to generate ready-to-paste profile copy.'
            : 'Analyze a resume first to enable LinkedIn optimization.'}
        </p>
      ) : (
        <div className="space-y-4">
          <section className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#9F1239]">
              Headline Options
            </h4>
            {data.headlines.map((hl, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-2.5 text-xs text-[#18181B]"
              >
                <span>{hl}</span>
                <button
                  type="button"
                  onClick={() => copyText(`hl-${idx}`, hl)}
                  className="shrink-0 cursor-pointer rounded border border-[#D6D0C4] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#F2EDE4]"
                >
                  {copiedKey === `hl-${idx}` ? 'Copied' : 'Copy'}
                </button>
              </div>
            ))}
          </section>

          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#9F1239]">
                About Section
              </h4>
              <button
                type="button"
                onClick={() => copyText('about', data.aboutSection)}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#D6D0C4] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#F2EDE4]"
              >
                {copiedKey === 'about' ? (
                  <Check className="h-3 w-3 text-[#047857]" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedKey === 'about' ? 'Copied' : 'Copy About'}
              </button>
            </div>
            <p className="whitespace-pre-line rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-3 text-xs leading-relaxed text-[#18181B]">
              {data.aboutSection}
            </p>
          </section>

          <section className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#9F1239]">
              Featured Skills
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {data.topSkills.map((sk) => (
                <span
                  key={sk}
                  className="rounded border border-[#D6D0C4] bg-[#FAF8F5] px-2.5 py-1 text-xs font-medium text-[#18181B]"
                >
                  {sk}
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#9F1239]">
              Experience Highlights
            </h4>
            <ul className="list-disc space-y-1 pl-4 text-xs text-[#18181B]">
              {data.experienceHighlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
