import { ArrowLeft, ArrowRight, Check, Download, HelpCircle, LayoutTemplate, Pencil, Sparkles, X } from 'lucide-react';
import { useState } from 'react';

interface GuidedTourModalProps {
  open: boolean;
  onClose: (dontShowAgain: boolean) => void;
}

const TOUR_STEPS = [
  {
    title: '1. Pick a Design That Fits Your Role',
    description:
      'Open "Templates (30)" in the preview toolbar to browse 30 layouts. Click "Use Sample" on any card to preview it with realistic text, or keep your own content.',
    icon: LayoutTemplate,
    tip: 'Tip: Single-column and Swiss Grid layouts are fastest for automated recruiter bots.',
  },
  {
    title: '2. Click Any Text or Photo Badge to Edit',
    description:
      'No confusing forms needed: click your name, summary, job title, or bullet right on the resume sheet to edit it. Click the circular initials badge or "Add Photo" to upload a profile picture.',
    icon: Pencil,
    tip: 'Tip: Use Undo (Ctrl+Z) anytime if you want to revert an edit.',
  },
  {
    title: '3. Tailor to Any Job Posting',
    description:
      'Paste a job description (or fetch it from a job URL) on the left, then click "Rewrite with AI" on any weak bullet to add measurable impact.',
    icon: Sparkles,
    tip: 'Tip: Aim for quantified results (%, $, latency, or team scale) in your top 3 bullets.',
  },
  {
    title: '4. Check Bot Readability & Download',
    description:
      'Check the Readiness Checklist and "Bot Check" tab to verify all text extracts cleanly, then click "Download PDF" or "DOCX" for a print-ready file.',
    icon: Download,
    tip: 'Tip: Switch between Guided Mode and Pro Mode anytime in the top header.',
  },
];

export function GuidedTourModal({ open, onClose }: GuidedTourModalProps) {
  const [step, setStep] = useState(0);

  if (!open) return null;

  const handleClose = (dontShowAgain: boolean) => {
    setStep(0);
    onClose(dontShowAgain);
  };

  const current = TOUR_STEPS[step] ?? TOUR_STEPS[0]!;
  const Icon = current.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Start Guide"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#DFDBD2] bg-white shadow-2xl transition-all duration-200">
        <div className="flex items-center justify-between border-b border-[#E5E0D8] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
            <span className="text-sm font-bold text-[#18181B]">
              Quick Start Guide ({step + 1}/{TOUR_STEPS.length})
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleClose(true)}
            aria-label="Close guide"
            className="cursor-pointer rounded p-1 text-[#52525B] hover:bg-[#FAF8F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF1F2] text-[#9F1239]">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#18181B]">{current.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#3F3F46]">{current.description}</p>
            </div>
          </div>

          <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] px-3.5 py-2.5 text-[11px] font-medium text-[#52525B]">
            {current.tip}
          </div>

          <div className="flex justify-center gap-1.5 pt-1">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to step ${idx + 1}`}
                onClick={() => setStep(idx)}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  idx === step ? 'w-6 bg-[#9F1239]' : 'w-2 bg-[#D6D0C4]'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[#E5E0D8] px-5 py-3">
          <button
            type="button"
            onClick={() => handleClose(true)}
            className="cursor-pointer text-xs font-semibold text-[#71717A] hover:text-[#18181B]"
          >
            Skip Guide
          </button>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}
            {step < TOUR_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#18181B] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#27272A]"
              >
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleClose(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#9F1239] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#881337]"
              >
                <Check className="h-3.5 w-3.5" />
                Got It
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
