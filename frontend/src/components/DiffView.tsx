import { ArrowRight } from 'lucide-react';
import type { DiffEntry } from '../types/resume';

interface DiffViewProps {
  changes: DiffEntry[];
}

export function DiffView({ changes }: DiffViewProps) {
  if (changes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-[#D6D0C4] bg-white p-8 text-center text-xs text-[#52525B]">
        Generate your tailored resume or apply an Editor instruction to inspect a line-by-line
        before/after diff of all changes.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {changes.map((entry, idx) => (
        <div key={idx} className="rounded-lg border border-[#E5E0D8] bg-white p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="rounded border border-[#E5E0D8] bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#9F1239]">
              {entry.section}
              {entry.itemId ? ` · ${entry.itemId}` : ''}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-md border border-rose-200 bg-rose-50/70 p-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-rose-800">
                Before
              </p>
              <p className="text-xs leading-relaxed text-rose-950">
                {entry.before || '(New addition)'}
              </p>
            </div>

            <div className="rounded-md border border-emerald-200 bg-emerald-50/70 p-3">
              <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-800">
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                After
              </p>
              <p className="text-xs leading-relaxed text-emerald-950">{entry.after}</p>
            </div>
          </div>

          <p className="mt-2 text-xs text-[#52525B]">
            <span className="font-semibold text-[#18181B]">Why:</span> {entry.rationale}
          </p>
        </div>
      ))}
    </div>
  );
}
