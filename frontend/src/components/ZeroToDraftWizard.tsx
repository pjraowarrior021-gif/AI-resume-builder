import { ArrowLeft, ArrowRight, Check, FileText, X } from 'lucide-react';
import { useState } from 'react';
import type { ResumeData } from '../types/resume';

interface ZeroToDraftWizardProps {
  open: boolean;
  onClose: () => void;
  onComplete: (draft: ResumeData) => void;
}

export function ZeroToDraftWizard({ open, onClose, onComplete }: ZeroToDraftWizardProps) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [links, setLinks] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [summary, setSummary] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [dates, setDates] = useState('2023 - Present');
  const [bulletsText, setBulletsText] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectTech, setProjectTech] = useState('');
  const [projectBullet, setProjectBullet] = useState('');
  const [degree, setDegree] = useState('');
  const [school, setSchool] = useState('');
  const [gradYear, setGradYear] = useState('2025');
  const [skillsCsv, setSkillsCsv] = useState('');

  if (!open) return null;

  const handleClose = () => {
    setStep(0);
    onClose();
  };

  const handleFinish = () => {
    const [startDate = '2023', endDate = 'Present'] = dates.split(/\s*-\s*/);
    const bullets = bulletsText
      .split('\n')
      .map((b) => b.trim().replace(/^[-*•]\s*/, ''))
      .filter(Boolean);
    const skillsList = skillsCsv.split(',').map((s) => s.trim()).filter(Boolean);

    const draft: ResumeData = {
      contact: {
        name: name.trim() || 'Candidate Name',
        email: email.trim(),
        phone: phone.trim(),
        location: location.trim(),
        links: links.split(',').map((l) => l.trim()).filter(Boolean),
      },
      summary:
        summary.trim() ||
        `${targetRole || 'Results-oriented professional'} focused on delivering measurable impact and reliable execution.`,
      experience: company.trim() || role.trim()
        ? [
            {
              id: 'wizard-exp-1',
              company: company.trim() || 'Organization',
              role: role.trim() || targetRole.trim() || 'Specialist',
              startDate,
              endDate,
              location: location.trim(),
              bullets: bullets.length ? bullets : ['Delivered key projects ahead of schedule with measurable quality improvements.'],
            },
          ]
        : [],
      projects: projectName.trim()
        ? [
            {
              id: 'wizard-proj-1',
              name: projectName.trim(),
              techStack: projectTech.split(',').map((t) => t.trim()).filter(Boolean),
              link: '',
              bullets: [projectBullet.trim() || 'Designed and shipped end-to-end solution.'],
            },
          ]
        : [],
      skills: {
        categories: [
          {
            name: 'Core Skills',
            items: skillsList.length ? skillsList : ['Communication', 'Problem Solving', 'Project Delivery'],
          },
        ],
      },
      education: degree.trim() || school.trim()
        ? [
            {
              institution: school.trim() || 'University',
              degree: degree.trim() || 'B.S.',
              year: gradYear.trim(),
              details: '',
            },
          ]
        : [],
      certifications: [],
      achievements: [],
      images: [],
    };
    onComplete(draft);
    handleClose();
  };

  const steps = ['Identity', 'Summary', 'Experience & Project', 'Education & Skills'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Zero to Draft Resume Wizard"
    >
      <div className="w-full max-w-xl rounded-xl border border-[#DFDBD2] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E5E0D8] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-[#18181B]">Zero-to-Draft Resume Wizard</h3>
              <p className="text-[11px] text-[#52525B]">
                Step {step + 1} of {steps.length}: {steps[step]}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close wizard"
            className="cursor-pointer rounded p-1 text-[#52525B] hover:bg-[#FAF8F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-5 text-xs">
          {step === 0 && (
            <>
              <input
                type="text"
                placeholder="Full Name (e.g. Jordan Taylor)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
                <input
                  type="text"
                  placeholder="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="City, State"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
                <input
                  type="text"
                  placeholder="LinkedIn / GitHub URLs (comma-separated)"
                  value={links}
                  onChange={(e) => setLinks(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <input
                type="text"
                placeholder="Target Role (e.g. Full-Stack Engineer)"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
              />
              <textarea
                rows={4}
                placeholder="2-3 sentences about your background, core strengths, and impact..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
              />
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Role Title"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
                <input
                  type="text"
                  placeholder="Company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
                <input
                  type="text"
                  placeholder="2023 - Present"
                  value={dates}
                  onChange={(e) => setDates(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Key accomplishments (one bullet per line)..."
                value={bulletsText}
                onChange={(e) => setBulletsText(e.target.value)}
                className="w-full rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Highlight Project Name (optional)"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
                <input
                  type="text"
                  placeholder="Tech Stack (e.g. React, Python)"
                  value={projectTech}
                  onChange={(e) => setProjectTech(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
              </div>
              <input
                type="text"
                placeholder="Project outcome or metric"
                value={projectBullet}
                onChange={(e) => setProjectBullet(e.target.value)}
                className="w-full rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
              />
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Degree (e.g. B.S. Computer Science)"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
                <input
                  type="text"
                  placeholder="School / University"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
                <input
                  type="text"
                  placeholder="Graduation Year"
                  value={gradYear}
                  onChange={(e) => setGradYear(e.target.value)}
                  className="rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
                />
              </div>
              <textarea
                rows={3}
                placeholder="Skills (comma-separated: Python, TypeScript, React, SQL, AWS)"
                value={skillsCsv}
                onChange={(e) => setSkillsCsv(e.target.value)}
                className="w-full rounded-md border border-[#D6D0C4] px-3 py-2 text-[#18181B]"
              />
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#E5E0D8] px-5 py-3">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] px-3 py-1.5 text-xs font-semibold text-[#18181B] disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          {step < steps.length - 1 ? (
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
              onClick={handleFinish}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#9F1239] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#881337]"
            >
              <Check className="h-3.5 w-3.5" />
              Create Resume Draft
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
