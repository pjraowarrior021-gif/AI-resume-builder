import type { ResumeData } from '../types/resume';

interface AtsParserViewProps {
  resume: ResumeData | null;
}

function toPlainAtsText(resume: ResumeData): string {
  const lines: string[] = [];
  if (resume.contact.name) lines.push(resume.contact.name);
  const contact = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    ...resume.contact.links,
  ].filter(Boolean);
  if (contact.length) lines.push(contact.join(' | '));
  lines.push('');

  if (resume.summary) {
    lines.push('SUMMARY');
    lines.push(resume.summary);
    lines.push('');
  }
  if (resume.experience.length) {
    lines.push('EXPERIENCE');
    for (const exp of resume.experience) {
      lines.push(
        `${exp.role}${exp.company ? ` - ${exp.company}` : ''} | ${[exp.startDate, exp.endDate]
          .filter(Boolean)
          .join(' - ')}`,
      );
      for (const b of exp.bullets) lines.push(`* ${b}`);
    }
    lines.push('');
  }
  if (resume.projects.length) {
    lines.push('PROJECTS');
    for (const p of resume.projects) {
      lines.push(`${p.name}${p.techStack.length ? ` (${p.techStack.join(', ')})` : ''}`);
      for (const b of p.bullets) lines.push(`* ${b}`);
    }
    lines.push('');
  }
  if (resume.skills.categories.length) {
    lines.push('SKILLS');
    for (const c of resume.skills.categories) {
      if (c.items.length) lines.push(`${c.name}: ${c.items.join(', ')}`);
    }
    lines.push('');
  }
  if (resume.education.length) {
    lines.push('EDUCATION');
    for (const e of resume.education) {
      lines.push([e.degree, e.institution, e.year, e.details].filter(Boolean).join(' | '));
    }
    lines.push('');
  }
  if (resume.certifications.length) {
    lines.push('CERTIFICATIONS');
    for (const c of resume.certifications) lines.push(`* ${c}`);
    lines.push('');
  }
  if (resume.achievements.length) {
    lines.push('ACHIEVEMENTS');
    for (const a of resume.achievements) lines.push(`* ${a}`);
  }
  return lines.join('\n').trim();
}

export function AtsParserView({ resume }: AtsParserViewProps) {
  if (!resume) {
    return (
      <div className="rounded-lg border border-dashed border-[#D6D0C4] bg-white p-8 text-center text-xs text-[#52525B]">
        Analyze a resume first to inspect the exact linear plain text extracted by enterprise ATS
        parsers.
      </div>
    );
  }

  const plainText = toPlainAtsText(resume);
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-3 rounded-lg border border-[#E5E0D8] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0D8] pb-2.5">
        <div>
          <h3 className="text-sm font-semibold text-[#18181B]">ATS Plain-Text Parser View</h3>
          <p className="text-xs text-[#52525B]">
            Linear text order read by Workday, Greenhouse, and Taleo (single-column, zero tables)
          </p>
        </div>
        <span className="rounded border border-[#E5E0D8] bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#18181B]">
          {wordCount} words
        </span>
      </div>

      <pre className="max-h-[520px] overflow-auto whitespace-pre-wrap rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-4 font-mono text-xs leading-relaxed text-[#18181B]">
        {plainText}
      </pre>
    </div>
  );
}
