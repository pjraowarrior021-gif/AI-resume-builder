import { ArrowRight, Briefcase, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { JobApplicationItem, JobApplicationStatus, SavedVersion } from '../types/resume';

interface JobTrackerPanelProps {
  jobs: JobApplicationItem[];
  savedVersions: SavedVersion[];
  defaultRole: string;
  onAddJob: (job: JobApplicationItem) => void;
  onUpdateStatus: (id: string, status: JobApplicationStatus) => void;
  onDeleteJob: (id: string) => void;
  onLoadSnapshot: (ver: SavedVersion) => void;
}

const KANBAN_STAGES: { value: JobApplicationStatus; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interviewing', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
];

export function JobTrackerPanel({
  jobs,
  savedVersions,
  defaultRole,
  onAddJob,
  onUpdateStatus,
  onDeleteJob,
  onLoadSnapshot,
}: JobTrackerPanelProps) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState(defaultRole);
  const [salary, setSalary] = useState('');
  const [notes, setNotes] = useState('');
  const [snapshotId, setSnapshotId] = useState('');
  const [compInputs, setCompInputs] = useState<Record<string, { base: number; bonus: number; equity: number }>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!company.trim() && !role.trim()) return;
    onAddJob({
      id: `job-${Date.now()}`,
      company: company.trim() || 'Target Company',
      role: role.trim() || defaultRole || 'Target Role',
      url: '',
      status: 'saved',
      notes: notes.trim(),
      updatedAt: new Date().toLocaleDateString(),
      snapshotId: snapshotId || undefined,
      salary: salary.trim() || undefined,
    });
    setCompany('');
    setSalary('');
    setNotes('');
  };

  const offerOrCompJobs = jobs.filter((j) => j.status === 'offer' || Boolean(j.salary));

  return (
    <div className="space-y-4 rounded-lg border border-[#E5E0D8] bg-white p-5">
      <div className="flex items-center gap-2 border-b border-[#E5E0D8] pb-3">
        <Briefcase className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-semibold text-[#18181B]">
            Kanban Job Tracker &amp; Offer Comparison
          </h3>
          <p className="text-xs text-[#52525B]">
            Link tailored resume snapshots to each application (saved offline in IndexedDB + localStorage)
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-2.5 rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company (e.g. Stripe)"
          aria-label="Company name"
          className="rounded border border-[#D6D0C4] bg-white px-2.5 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
        />
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Role (e.g. Staff Engineer)"
          aria-label="Role title"
          className="rounded border border-[#D6D0C4] bg-white px-2.5 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
        />
        <input
          type="text"
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
          placeholder="Comp / Offer (optional)"
          aria-label="Compensation or offer"
          className="rounded border border-[#D6D0C4] bg-white px-2.5 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
        />
        <select
          value={snapshotId}
          onChange={(e) => setSnapshotId(e.target.value)}
          aria-label="Link resume snapshot"
          className="rounded border border-[#D6D0C4] bg-white px-2.5 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
        >
          <option value="">No linked snapshot</option>
          {savedVersions.map((ver) => (
            <option key={ver.id} value={ver.id}>
              {ver.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#18181B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#27272A]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Role
        </button>
      </form>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {KANBAN_STAGES.map((stage, stageIdx) => {
          const items = jobs.filter((j) => j.status === stage.value);
          const nextStage = KANBAN_STAGES[stageIdx + 1];
          return (
            <div
              key={stage.value}
              className="rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-3"
            >
              <div className="mb-2.5 flex items-center justify-between border-b border-[#E5E0D8] pb-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#18181B]">
                  {stage.label}
                </span>
                <span className="rounded bg-[#9F1239]/10 px-1.5 py-0.5 text-[11px] font-bold text-[#9F1239]">
                  {items.length}
                </span>
              </div>

              <div className="space-y-2">
                {items.length === 0 ? (
                  <p className="py-3 text-center text-[11px] text-[#71717A]">No roles</p>
                ) : (
                  items.map((job) => {
                    const snap = savedVersions.find((v) => v.id === job.snapshotId);
                    return (
                      <div
                        key={job.id}
                        className="space-y-1.5 rounded border border-[#E5E0D8] bg-white p-2.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-[#18181B]">{job.company}</p>
                            <p className="text-[11px] text-[#52525B]">{job.role}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteJob(job.id)}
                            aria-label={`Delete ${job.role}`}
                            className="cursor-pointer rounded p-1 text-[#52525B] hover:bg-rose-50 hover:text-[#9F1239]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        {job.salary && (
                          <p className="text-[11px] font-semibold text-[#047857]">{job.salary}</p>
                        )}
                        {snap && (
                          <button
                            type="button"
                            onClick={() => onLoadSnapshot(snap)}
                            className="cursor-pointer text-[11px] font-medium text-[#9F1239] underline"
                          >
                            Load snapshot: {snap.label}
                          </button>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] text-[#71717A]">{job.updatedAt}</span>
                          {nextStage && (
                            <button
                              type="button"
                              onClick={() => onUpdateStatus(job.id, nextStage.value)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E5E0D8] bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-semibold text-[#18181B] hover:border-[#9F1239]"
                            >
                              {nextStage.label}
                              <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {offerOrCompJobs.length > 0 && (
        <div className="rounded-md border border-[#E5E0D8] p-3.5">
          <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#9F1239]">
            Interactive Offer &amp; Compensation Calculator
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E0D8] text-[11px] uppercase text-[#52525B]">
                  <th className="py-1.5 pr-3">Company</th>
                  <th className="py-1.5 pr-3">Role</th>
                  <th className="py-1.5 pr-3">Base ($)</th>
                  <th className="py-1.5 pr-3">Bonus ($)</th>
                  <th className="py-1.5 pr-3">Equity/yr ($)</th>
                  <th className="py-1.5">Total Comp</th>
                </tr>
              </thead>
              <tbody>
                {offerOrCompJobs.map((j) => {
                  const parsedNum = Number(String(j.salary || '').replace(/[^0-9]/g, '')) || 120000;
                  const c = compInputs[j.id] ?? { base: parsedNum, bonus: 15000, equity: 20000 };
                  const total = c.base + c.bonus + c.equity;
                  return (
                    <tr key={j.id} className="border-b border-[#E5E0D8]/60">
                      <td className="py-1.5 pr-3 font-semibold">{j.company}</td>
                      <td className="py-1.5 pr-3">{j.role}</td>
                      <td className="py-1.5 pr-3">
                        <input
                          type="number"
                          value={c.base}
                          onChange={(e) => setCompInputs((p) => ({ ...p, [j.id]: { ...c, base: Number(e.target.value) || 0 } }))}
                          className="w-24 rounded border border-[#D6D0C4] px-1.5 py-0.5 text-xs"
                        />
                      </td>
                      <td className="py-1.5 pr-3">
                        <input
                          type="number"
                          value={c.bonus}
                          onChange={(e) => setCompInputs((p) => ({ ...p, [j.id]: { ...c, bonus: Number(e.target.value) || 0 } }))}
                          className="w-20 rounded border border-[#D6D0C4] px-1.5 py-0.5 text-xs"
                        />
                      </td>
                      <td className="py-1.5 pr-3">
                        <input
                          type="number"
                          value={c.equity}
                          onChange={(e) => setCompInputs((p) => ({ ...p, [j.id]: { ...c, equity: Number(e.target.value) || 0 } }))}
                          className="w-20 rounded border border-[#D6D0C4] px-1.5 py-0.5 text-xs"
                        />
                      </td>
                      <td className="py-1.5 font-bold text-[#047857]">${total.toLocaleString()}/yr</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
