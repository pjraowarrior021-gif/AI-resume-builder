import {
  AlertCircle,
  CheckCircle2,
  Gauge,
  Plus,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { rewriteBullet } from '../api/client';
import type {
  ATSReport,
  BulletRewriteResponse,
  BulletTarget,
  GapAnalysisResult,
  ResumeData,
} from '../types/resume';
import { auditResume, type AuditBulletIssue } from '../utils/resumeAudit';

interface AtsScoreCardProps {
  resume: ResumeData | null;
  jobDescription: string;
  gapAnalysis: GapAnalysisResult | null;
  atsReport: ATSReport | null;
  onApplyBulletRewrite?: (target: BulletTarget, newBullet: string) => void;
  onWeaveKeyword?: (keyword: string) => void;
}

function getScoreTone(score: number): { text: string; bar: string } {
  if (score >= 80) return { text: 'text-[#047857]', bar: 'bg-[#047857]' };
  if (score >= 60) return { text: 'text-[#B45309]', bar: 'bg-[#B45309]' };
  return { text: 'text-[#9F1239]', bar: 'bg-[#9F1239]' };
}

export function AtsScoreCard({
  resume,
  jobDescription,
  gapAnalysis,
  atsReport,
  onApplyBulletRewrite,
  onWeaveKeyword,
}: AtsScoreCardProps) {
  const [showAuditDetails, setShowAuditDetails] = useState(false);
  const [activeIssueKey, setActiveIssueKey] = useState<string | null>(null);
  const [isRewriting, setIsRewriting] = useState(false);
  const [rewriteResult, setRewriteResult] = useState<BulletRewriteResponse | null>(null);
  const [rewriteError, setRewriteError] = useState('');
  const [wovenKeywords, setWovenKeywords] = useState<Set<string>>(new Set());

  const audit = useMemo(() => {
    if (!resume) return null;
    return auditResume(resume, gapAnalysis);
  }, [resume, gapAnalysis]);

  if (!gapAnalysis && !atsReport && !audit) {
    return null;
  }

  const displayScore = atsReport
    ? Math.round((atsReport.overallScore + (audit?.overallScore ?? atsReport.overallScore)) / 2)
    : (audit?.overallScore ?? gapAnalysis?.matchScore ?? 0);
  const tone = getScoreTone(displayScore);

  const handleOpenRewrite = async (issue: AuditBulletIssue) => {
    const key = `${issue.section}-${issue.itemIndex}-${issue.bulletIndex}`;
    setActiveIssueKey(key);
    setRewriteResult(null);
    setRewriteError('');
    setIsRewriting(true);
    try {
      const result = await rewriteBullet({
        bullet: issue.text,
        role: issue.role,
        company: issue.company,
        jobDescription,
        focus: 'metrics',
      });
      setRewriteResult(result);
    } catch (err) {
      setRewriteError(err instanceof Error ? err.message : 'Failed to rewrite bullet.');
    } finally {
      setIsRewriting(false);
    }
  };

  const handleWeave = (kw: string) => {
    setWovenKeywords((prev) => new Set(prev).add(kw));
    onWeaveKeyword?.(kw);
  };

  const pillarEntries = audit
    ? [
        { label: 'Keyword Match', value: audit.pillars.keywordMatch },
        { label: 'Quantified Impact', value: audit.pillars.quantifiedImpact },
        { label: 'Action Verbs', value: audit.pillars.actionVerbs },
        { label: 'ATS Structure', value: audit.pillars.atsStructure },
      ]
    : [];

  return (
    <div className="rounded-lg border border-[#E5E0D8] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Gauge className={`h-5 w-5 ${tone.text}`} aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-[#52525B]">
              {atsReport ? 'Live Resume & ATS Score' : 'Initial Match & Impact Audit'}
            </p>
            <div className="flex items-baseline gap-2">
              <p className={`text-xl font-bold tabular-nums ${tone.text}`}>{displayScore}%</p>
              {audit && (
                <span className="text-[11px] text-[#52525B]">
                  {audit.stats.quantifiedBullets}/{audit.stats.totalBullets} bullets quantified
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {audit && (
            <div className="text-right">
              <p className="text-xs text-[#52525B]">Estimated Length</p>
              <p className="text-sm font-semibold text-[#18181B]">
                {atsReport ? atsReport.pageEstimate : audit.stats.estimatedPages}{' '}
                {(atsReport ? atsReport.pageEstimate : audit.stats.estimatedPages) === 1
                  ? 'page'
                  : 'pages'}{' '}
                ({audit.stats.totalWordCount} words)
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowAuditDetails((prev) => !prev)}
            className="min-h-[36px] cursor-pointer rounded-md border border-[#E5E0D8] bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold text-[#18181B] transition hover:border-[#9F1239] hover:text-[#9F1239] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
          >
            {showAuditDetails ? 'Hide Audit' : 'Inspect Audit & AI Fixes'}
          </button>
        </div>
      </div>

      {showAuditDetails && audit && (
        <div className="mt-3 space-y-3 border-t border-[#E5E0D8] pt-3">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {pillarEntries.map((pillar) => {
              const pTone = getScoreTone(pillar.value);
              return (
                <div
                  key={pillar.label}
                  className="rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-2.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#52525B]">{pillar.label}</span>
                    <span className={`font-bold tabular-nums ${pTone.text}`}>{pillar.value}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E0D8]">
                    <div
                      className={`h-full rounded-full transition-all ${pTone.bar}`}
                      style={{ width: `${Math.min(100, Math.max(4, pillar.value))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            {audit.checklist.map((item) => (
              <span
                key={item.label}
                title={item.detail}
                className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium ${
                  item.passed
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-950'
                }`}
              >
                {item.passed ? (
                  <CheckCircle2 className="h-3 w-3 text-[#047857]" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-3 w-3 text-[#B45309]" aria-hidden="true" />
                )}
                {item.label}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 rounded border border-[#E5E0D8] bg-[#FAF8F5] px-2 py-1 text-[11px] font-medium text-[#18181B]">
              Readability: {audit.stats.readabilityVerdict} ({audit.stats.avgBulletWords} words/bullet)
            </span>
          </div>

          {audit.stats.buzzwordsFound.length > 0 && (
            <p className="rounded border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-950">
              Cliché buzzwords detected ({audit.stats.buzzwordsFound.join(', ')}). Replace with concrete outcomes.
            </p>
          )}
        </div>
      )}

      {gapAnalysis && (
        <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#E5E0D8] pt-3 sm:grid-cols-2">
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
              {onWeaveKeyword && gapAnalysis.missingKeywords.length > 0 && (
                <span className="ml-1 font-normal normal-case text-[#52525B]">
                  (click to add)
                </span>
              )}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {gapAnalysis.missingKeywords.slice(0, 12).map((kw) => {
                const isWoven = wovenKeywords.has(kw);
                return onWeaveKeyword ? (
                  <button
                    key={kw}
                    type="button"
                    disabled={isWoven}
                    onClick={() => handleWeave(kw)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] ${
                      isWoven
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-amber-200 bg-amber-50 text-amber-900 hover:border-amber-400 hover:bg-amber-100'
                    }`}
                  >
                    {isWoven ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Plus className="h-3 w-3" aria-hidden="true" />
                    )}
                    {kw}
                  </button>
                ) : (
                  <span
                    key={kw}
                    className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900"
                  >
                    {kw}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showAuditDetails && audit && audit.flaggedBullets.length > 0 && onApplyBulletRewrite && (
        <div className="mt-3 border-t border-[#E5E0D8] pt-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#9F1239]">
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              Bullets Ready for Impact Upgrade ({audit.flaggedBullets.length})
            </p>
          </div>
          <div className="space-y-2">
            {audit.flaggedBullets.slice(0, 3).map((issue) => {
              const key = `${issue.section}-${issue.itemIndex}-${issue.bulletIndex}`;
              const isActive = activeIssueKey === key;
              return (
                <div
                  key={key}
                  className="rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[#18181B]">
                        {issue.role}
                        {issue.company ? ` (${issue.company})` : ''}
                      </p>
                      <p className="mt-0.5 text-[#52525B]">{issue.text}</p>
                      <p className="mt-1 text-[11px] font-medium text-[#B45309]">
                        Fix: {issue.reasons.join(' / ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => (isActive ? setActiveIssueKey(null) : handleOpenRewrite(issue))}
                      disabled={isRewriting && isActive}
                      className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-[#18181B] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#27272A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] disabled:opacity-50"
                    >
                      {isActive ? (
                        <>
                          <X className="h-3 w-3" aria-hidden="true" />
                          Close
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          Rewrite with AI
                        </>
                      )}
                    </button>
                  </div>

                  {isActive && (
                    <div className="mt-2.5 space-y-2 border-t border-[#E5E0D8] pt-2.5">
                      {isRewriting && (
                        <p className="text-[11px] text-[#52525B]">
                          Generating 3 ATS-tuned variations...
                        </p>
                      )}
                      {rewriteError && (
                        <p className="text-[11px] font-medium text-[#9F1239]">{rewriteError}</p>
                      )}
                      {rewriteResult && (
                        <>
                          {rewriteResult.metricPrompt && (
                            <p className="rounded border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-950">
                              Tip: {rewriteResult.metricPrompt}
                            </p>
                          )}
                          <div className="space-y-1.5">
                            {rewriteResult.variations.map((v) => (
                              <div
                                key={v.label}
                                className="flex flex-col gap-1.5 rounded border border-[#E5E0D8] bg-white p-2 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="min-w-0 flex-1">
                                  <span className="inline-block rounded bg-[#FAF8F5] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#9F1239]">
                                    {v.label}
                                  </span>
                                  <p className="mt-1 text-xs text-[#18181B]">{v.rewritten}</p>
                                  <p className="mt-0.5 text-[11px] text-[#52525B]">{v.rationale}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onApplyBulletRewrite(issue, v.rewritten);
                                    setActiveIssueKey(null);
                                  }}
                                  className="min-h-[34px] shrink-0 cursor-pointer rounded border border-[#18181B] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#18181B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
                                >
                                  Use This
                                </button>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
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
