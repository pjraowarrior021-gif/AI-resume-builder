import { HelpCircle } from 'lucide-react';
import type { InterviewPrepResponse } from '../types/resume';

interface InterviewPrepPanelProps {
  hasResume: boolean;
  prep: InterviewPrepResponse | null;
  isGenerating: boolean;
  onGenerate: () => void;
}

export function InterviewPrepPanel({
  hasResume,
  prep,
  isGenerating,
  onGenerate,
}: InterviewPrepPanelProps) {
  return (
    <div className="space-y-4 rounded-lg border border-[#E5E0D8] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] pb-3">
        <div>
          <h3 className="text-sm font-semibold text-[#18181B]">Role-Specific Interview Prep</h3>
          <p className="text-xs text-[#52525B]">
            Likely technical, behavioral, and gap-probe questions with real talking points
          </p>
        </div>

        <button
          type="button"
          disabled={!hasResume || isGenerating}
          onClick={onGenerate}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md bg-[#9F1239] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#881337] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[34px]"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          {isGenerating ? 'Generating Questions...' : prep ? 'Refresh Questions' : 'Generate Questions'}
        </button>
      </div>

      {!prep ? (
        <p className="rounded-md border border-dashed border-[#D6D0C4] bg-[#FAF8F5] p-6 text-center text-xs text-[#52525B]">
          {hasResume
            ? 'Click "Generate Questions" to prepare for interviews based on your resume and missing keywords.'
            : 'Analyze a resume first to generate tailored interview prep.'}
        </p>
      ) : (
        <div className="space-y-3">
          {prep.questions.map((item, idx) => (
            <div key={idx} className="rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="rounded border border-[#D6D0C4] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9F1239]">
                  {item.category}
                </span>
              </div>
              <p className="text-xs font-bold text-[#18181B]">{item.question}</p>
              <p className="mt-1 text-[11px] text-[#52525B]">
                <span className="font-semibold text-[#18181B]">Why asked:</span> {item.whyAsked}
              </p>
              <p className="mt-1.5 rounded border border-emerald-200 bg-emerald-50/70 p-2 text-xs text-emerald-950">
                <span className="font-semibold">Talking Point:</span> {item.talkingPoint}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
