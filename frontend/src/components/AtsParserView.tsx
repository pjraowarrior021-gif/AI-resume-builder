import type { ResumeData } from '../types/resume';

interface AtsParserViewProps {
  resume: ResumeData | null;
}

const WEAK_PHRASES = [
  'responsible for',
  'duties included',
  'worked on',
  'helped with',
  'team player',
  'hardworking',
  'synergy',
  'go-getter',
  'detail-oriented',
  'self-starter',
  'think outside the box',
];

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
        parsers and run the buzzword/impact audit.
      </div>
    );
  }

  const plainText = toPlainAtsText(resume);
  const lower = plainText.toLowerCase();
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  const allBullets = [
    ...resume.experience.flatMap((e) => e.bullets),
    ...resume.projects.flatMap((p) => p.bullets),
  ];
  const quantifiedCount = allBullets.filter((b) => /\d+[%$xkm+]?|\$\d+/i.test(b)).length;
  const foundBuzzwords = WEAK_PHRASES.filter((phrase) => lower.includes(phrase));

  return (
    <div className="space-y-4 rounded-lg border border-[#E5E0D8] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0D8] pb-2.5">
        <div>
          <h3 className="text-sm font-semibold text-[#18181B]">ATS Parser &amp; Content Audit</h3>
          <p className="text-xs text-[#52525B]">
            Linear text read by Workday, Greenhouse, and Taleo plus impact/buzzword diagnostics
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded border border-[#E5E0D8] bg-[#FAF8F5] px-2.5 py-1 font-semibold tabular-nums text-[#18181B]">
            {wordCount} words
          </span>
          <span className="rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold tabular-nums text-emerald-900">
            {quantifiedCount}/{allBullets.length} quantified bullets
          </span>
        </div>
      </div>

      <div
        className={`rounded-md border p-3 text-xs ${
          foundBuzzwords.length === 0
            ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
            : 'border-amber-200 bg-amber-50 text-amber-950'
        }`}
      >
        {foundBuzzwords.length === 0 ? (
          <p className="font-medium">
            Zero weak filler phrases or clichés detected (e.g. "responsible for", "team player").
          </p>
        ) : (
          <div>
            <p className="font-semibold">
              Weak phrases detected ({foundBuzzwords.length}): replace with concrete action verbs
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {foundBuzzwords.map((bw) => (
                <span
                  key={bw}
                  className="rounded border border-amber-300 bg-white px-2 py-0.5 text-[11px] font-medium text-amber-900"
                >
                  "{bw}"
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-4 font-mono text-xs leading-relaxed text-[#18181B]">
        {plainText}
      </pre>
    </div>
  );
}
