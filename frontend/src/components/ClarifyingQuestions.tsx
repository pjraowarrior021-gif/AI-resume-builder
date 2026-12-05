import { Check, HelpCircle } from 'lucide-react';
import type { ClarifyingQuestion } from '../types/resume';

interface ClarifyingQuestionsProps {
  questions: ClarifyingQuestion[];
  answers: Record<string, string>;
  onAnswerChange: (questionId: string, value: string) => void;
  onTailor: () => void;
  isTailoring: boolean;
}

export function ClarifyingQuestions({
  questions,
  answers,
  onAnswerChange,
  onTailor,
  isTailoring,
}: ClarifyingQuestionsProps) {
  return (
    <section className="rounded-lg border border-[#D6D0C4] bg-white p-4">
      <div className="mb-2 flex items-center gap-2">
        <HelpCircle className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-[#18181B]">
          4. Clarifying Questions (Optional)
        </h2>
      </div>
      <p className="mb-3 text-xs text-[#52525B]">
        Share real metrics or context below so the tailored draft stays accurate.
      </p>

      {questions.length === 0 ? (
        <p className="mb-3 rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-3 text-xs text-[#52525B]">
          No extra clarification needed. Your profile has enough detail to generate the tailored
          resume.
        </p>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q.id} className="rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <label htmlFor={`q-${q.id}`} className="text-xs font-semibold text-[#18181B]">
                  {q.question}
                </label>
                <span className="shrink-0 rounded border border-[#E5E0D8] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#52525B]">
                  {q.targetSection}
                </span>
              </div>
              <p className="mb-2 text-[11px] text-[#52525B]">{q.reason}</p>
              <input
                id={`q-${q.id}`}
                type="text"
                value={answers[q.id] ?? ''}
                onChange={(e) => onAnswerChange(q.id, e.target.value)}
                placeholder="Your real metric or context (leave blank to skip)..."
                className="w-full rounded border border-[#D6D0C4] bg-white px-2.5 py-2 text-xs text-[#18181B] placeholder-[#71717A] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
              />
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={onTailor}
        disabled={isTailoring}
        className="mt-4 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#047857] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Check className="h-4 w-4" aria-hidden="true" />
        {isTailoring ? 'Tailoring & Reviewing ATS...' : 'Generate Tailored Resume'}
      </button>
    </section>
  );
}
