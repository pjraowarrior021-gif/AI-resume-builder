import { GitCompare, X } from 'lucide-react';
import { useState } from 'react';
import { diffResumeVersions } from '../utils/resumeDiagnostics';
import type { ResumeData, SavedVersion } from '../types/resume';

interface VersionDiffModalProps {
  open: boolean;
  onClose: () => void;
  currentResume: ResumeData;
  savedVersions: SavedVersion[];
}

export function VersionDiffModal({
  open,
  onClose,
  currentResume,
  savedVersions,
}: VersionDiffModalProps) {
  const [selectedId, setSelectedId] = useState<string>(() => savedVersions[0]?.id ?? '');

  if (!open) return null;

  const baseVersion = savedVersions.find((v) => v.id === selectedId) ?? savedVersions[0];
  const diff = baseVersion ? diffResumeVersions(baseVersion.resume, currentResume) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Compare Saved Resume Version"
    >
      <div className="w-full max-w-2xl rounded-xl border border-[#DFDBD2] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5E0D8] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
            <h3 className="text-sm font-bold text-[#18181B]">Side-by-Side Version Comparison</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="cursor-pointer rounded p-1 text-[#52525B] hover:bg-[#FAF8F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto p-5 text-xs">
          {savedVersions.length === 0 ? (
            <p className="text-[#52525B]">
              Save at least one version first using &ldquo;Save Version&rdquo; in the top bar to compare changes against your current draft.
            </p>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[#52525B]">
                  Compare Current Draft against Saved Snapshot:
                </label>
                <select
                  value={baseVersion?.id ?? ''}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="w-full rounded-md border border-[#D6D0C4] px-3 py-2 text-xs text-[#18181B]"
                >
                  {savedVersions.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} ({v.savedAt})
                    </option>
                  ))}
                </select>
              </div>

              {diff && baseVersion && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] p-3">
                      <p className="font-bold text-[#18181B]">Added Skills ({diff.addedSkills.length})</p>
                      <p className="mt-1 text-[#047857]">
                        {diff.addedSkills.length ? diff.addedSkills.join(', ') : 'None'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] p-3">
                      <p className="font-bold text-[#18181B]">Removed Skills ({diff.removedSkills.length})</p>
                      <p className="mt-1 text-[#B91C1C]">
                        {diff.removedSkills.length ? diff.removedSkills.join(', ') : 'None'}
                      </p>
                    </div>
                  </div>

                  {diff.summaryChanged && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-red-200 bg-red-50/60 p-3">
                        <p className="font-bold text-red-900">Saved Summary</p>
                        <p className="mt-1 text-[#18181B]">{baseVersion.resume.summary}</p>
                      </div>
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
                        <p className="font-bold text-emerald-900">Current Summary</p>
                        <p className="mt-1 text-[#18181B]">{currentResume.summary}</p>
                      </div>
                    </div>
                  )}

                  {diff.bulletChanges.map((bc, idx) => (
                    <div key={idx} className="rounded-lg border border-[#E5E0D8] p-3">
                      <p className="font-bold text-[#18181B]">{bc.role}</p>
                      {bc.removed.map((r, i) => (
                        <p key={`r-${i}`} className="mt-1 text-red-700">- {r}</p>
                      ))}
                      {bc.added.map((a, i) => (
                        <p key={`a-${i}`} className="mt-1 text-emerald-700">+ {a}</p>
                      ))}
                    </div>
                  ))}

                  {!diff.summaryChanged &&
                    diff.addedSkills.length === 0 &&
                    diff.removedSkills.length === 0 &&
                    diff.bulletChanges.length === 0 && (
                      <p className="rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] p-3 text-[#52525B]">
                        No differences detected between the selected snapshot and your current draft.
                      </p>
                    )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
