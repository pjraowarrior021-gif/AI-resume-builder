import { AlertCircle, CheckCircle2, Gauge } from 'lucide-react';
import type { ATSReport, GapAnalysisResult } from '../types/resume';

interface AtsScoreCardProps {
  gapAnalysis: GapAnalysisResult | null;
  atsReport: ATSReport | null;
}

export function AtsScoreCard({ gapAnalysis, atsReport }: AtsScoreCardProps) {
  if (!gapAnalysis && !atsReport) {
    return null;
  }

  const displayScore = atsReport ? atsReport.overallScore : (gapAnalysis?.matchScore ?? 0);
  const scoreColor =
    displayScore >= 80
      ? 'text-[#047857]'
      : displayScore >= 60
        ? 'text-[#B45309]'
        : 'text-[#9F1239]';

  return (
    <div className="rounded-lg border border-[#E5E0D8] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Gauge className={`h-5 w-5 ${scoreColor}`} aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-[#52525B]">
              {atsReport ? 'Tailored ATS Score' : 'Initial JD Match Score'}
            </p>
            <p className={`text-xl font-bold tabular-nums ${scoreColor}`}>{displayScore}%</p>
          </div>
        </div>

        {atsReport && (
          <div className="text-right">
            <p className="text-xs text-[#52525B]">Estimated Length</p>
            <p className="text-sm font-semibold text-[#18181B]">
              {atsReport.pageEstimate} {atsReport.pageEstimate === 1 ? 'page' : 'pages'}
            </p>
          </div>
        )}
      </div>

      {gapAnalysis && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#047857]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Matched Keywords ({gapAnalysis.matchedKeywords.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {gapAnalysis.matchedKeywords.slice(0, 12).map((kw) => (
                <span
                  key={kw}
                  className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-900"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-[#B45309]">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Missing Keywords ({gapAnalysis.missingKeywords.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {gapAnalysis.missingKeywords.slice(0, 12).map((kw) => (
                <span
                  key={kw}
                  className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {atsReport && atsReport.warnings.length > 0 && (
        <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-2.5">
          <p className="mb-1 text-xs font-semibold text-amber-950">ATS Warnings</p>
          <ul className="list-disc space-y-0.5 pl-4 text-xs text-amber-900">
            {atsReport.warnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
