import { Briefcase, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { JobApplicationItem, JobApplicationStatus } from '../types/resume';

interface JobTrackerPanelProps {
  jobs: JobApplicationItem[];
  defaultRole: string;
  onAddJob: (job: JobApplicationItem) => void;
  onUpdateStatus: (id: string, status: JobApplicationStatus) => void;
  onDeleteJob: (id: string) => void;
}

const STATUS_OPTIONS: { value: JobApplicationStatus; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interviewing', label: 'Interviewing' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

export function JobTrackerPanel({
  jobs,
  defaultRole,
  onAddJob,
  onUpdateStatus,
  onDeleteJob,
}: JobTrackerPanelProps) {
  const [company, setCompany] = useState('');
  const [role, setRole] = useState(defaultRole);
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!company.trim() && !role.trim()) return;
    onAddJob({
      id: `job-${Date.now()}`,
      company: company.trim() || 'Target Company',
      role: role.trim() || defaultRole || 'Target Role',
      url: url.trim(),
      status: 'saved',
      notes: notes.trim(),
      updatedAt: new Date().toLocaleDateString(),
    });
    setCompany('');
    setUrl('');
    setNotes('');
  };

  return (
    <div className="space-y-4 rounded-lg border border-[#E5E0D8] bg-white p-5">
      <div className="flex items-center gap-2 border-b border-[#E5E0D8] pb-3">
        <Briefcase className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-semibold text-[#18181B]">Job Application Tracker</h3>
          <p className="text-xs text-[#52525B]">
            Track applications, statuses, and notes (saved locally in your browser)
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-2.5 rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-3 sm:grid-cols-2">
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company name (e.g. Stripe)"
          aria-label="Company name"
          className="rounded border border-[#D6D0C4] bg-white px-2.5 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
        />
        <input
          type="text"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          placeholder="Role (e.g. Senior Backend Engineer)"
          aria-label="Role title"
          className="rounded border border-[#D6D0C4] bg-white px-2.5 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
        />
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Job posting URL (optional)"
          aria-label="Job posting URL"
          className="rounded border border-[#D6D0C4] bg-white px-2.5 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
        />
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes or referral (optional)"
          aria-label="Application notes"
          className="rounded border border-[#D6D0C4] bg-white px-2.5 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
        />
        <button
          type="submit"
          className="sm:col-span-2 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#18181B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#27272A] sm:min-h-[34px]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Application
        </button>
      </form>

      {jobs.length === 0 ? (
        <p className="rounded-md border border-dashed border-[#D6D0C4] bg-[#FAF8F5] p-6 text-center text-xs text-[#52525B]">
          No tracked applications yet. Add one above to organize your job search.
        </p>
      ) : (
        <div className="space-y-2.5">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#18181B]">
                  {job.role} <span className="font-normal text-[#52525B]">at {job.company}</span>
                </p>
                {job.notes && <p className="mt-0.5 text-[11px] text-[#52525B]">{job.notes}</p>}
                <p className="mt-0.5 text-[10px] text-[#52525B]">Updated {job.updatedAt}</p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={job.status}
                  aria-label={`Status for ${job.role} at ${job.company}`}
                  onChange={(e) =>
                    onUpdateStatus(job.id, e.target.value as JobApplicationStatus)
                  }
                  className="rounded border border-[#D6D0C4] bg-white px-2 py-1.5 text-xs font-semibold text-[#18181B] focus:border-[#9F1239] focus:outline-none"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => onDeleteJob(job.id)}
                  aria-label={`Delete ${job.role}`}
                  className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded text-[#52525B] hover:bg-rose-50 hover:text-[#9F1239]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
