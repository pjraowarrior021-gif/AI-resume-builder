import { Award, Check, Copy, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ExecutiveBriefResponse } from '../types/resume';

interface ExecutiveBriefPanelProps {
  hasResume: boolean;
  brief: ExecutiveBriefResponse | null;
  isGenerating: boolean;
  onGenerate: () => void;
}

export function ExecutiveBriefPanel({
  hasResume,
  brief,
  isGenerating,
  onGenerate,
}: ExecutiveBriefPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyHook = async () => {
    if (!brief) return;
    await navigator.clipboard.writeText(
      `${brief.positioningStatement}\n\nRecruiter Intro:\n${brief.recruiterScreenHook}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      aria-label="Executive Positioning Brief"
      className="rounded-lg border border-[#E5E0D8] bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#FAF8F5] text-[#9F1239] ring-1 ring-[#E5E0D8]">
            <Award className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#18181B]">
              Executive Positioning &amp; Negotiation Brief
            </h2>
            <p className="text-xs text-[#52525B]">
              Seniority calibration, leverage anchors, and 45-second recruiter screen hook
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {brief && (
            <button
              type="button"
              onClick={() => void handleCopyHook()}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-[#E5E0D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy Pitch'}
            </button>
          )}
          <button
            type="button"
            disabled={!hasResume || isGenerating}
            onClick={onGenerate}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {isGenerating ? 'Calibrating...' : brief ? 'Regenerate Brief' : 'Generate Brief'}
          </button>
        </div>
      </div>

      {!brief ? (
        <div className="mt-4 rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-4 text-xs text-[#52525B]">
          {hasResume
            ? 'Click Generate Brief to calibrate your seniority band, extract negotiation leverage anchors, and draft your recruiter screen intro.'
            : 'Analyze a resume in Resume Studio first to unlock your Executive Positioning Brief.'}
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-3.5">
            <span className="inline-block rounded bg-[#9F1239] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              {brief.seniorityBand}
            </span>
            <p className="mt-2 text-xs leading-relaxed text-[#18181B]">
              {brief.positioningStatement}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-md border border-[#E5E0D8] p-3.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[#9F1239]">
                Negotiation Leverage Anchors
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#18181B]">
                {brief.leverageAnchors.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-[#E5E0D8] p-3.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[#1E3A8A]">
                Scope &amp; Compensation Framing
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#18181B]">
                {brief.scopeFramingTips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-md border border-[#E5E0D8] bg-white p-3.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[#52525B]">
              45-Second Recruiter Screen Hook
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#18181B]">
              {brief.recruiterScreenHook}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
