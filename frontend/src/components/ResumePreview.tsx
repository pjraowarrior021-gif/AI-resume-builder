import type { ImagePlacement, ResumeData, ResumeTemplate } from '../types/resume';

interface ResumePreviewProps {
  resume: ResumeData | null;
  template?: ResumeTemplate;
}

function SectionImages({ resume, placement }: { resume: ResumeData; placement: ImagePlacement }) {
  const imgs = (resume.images ?? []).filter((i) => i.placement === placement && i.dataUrl);
  if (imgs.length === 0) return null;

  return (
    <div className="mt-2.5 flex flex-wrap gap-3">
      {imgs.map((img) => (
        <figure key={img.id} className="max-w-[200px]">
          <img
            src={img.dataUrl}
            alt={img.label || 'Resume attachment'}
            width={180}
            height={112}
            className="max-h-28 w-auto rounded border border-[#E5E0D8] object-contain"
          />
          {img.label && (
            <figcaption className="mt-1 text-[10px] italic text-[#52525B]">{img.label}</figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

export function ResumePreview({ resume, template = 'executive' }: ResumePreviewProps) {
  const accentColor =
    template === 'executive'
      ? '#1E3A8A'
      : template === 'compact'
        ? '#0F172A'
        : '#9F1239';
  const isCompact = template === 'compact';
  if (!resume) {
    return (
      <div className="flex min-h-[460px] items-center justify-center rounded-lg border border-dashed border-[#D6D0C4] bg-white p-8 text-center">
        <div className="max-w-sm space-y-2">
          <p className="font-editorial text-lg font-semibold text-[#18181B]">
            Print-Ready Resume Sheet
          </p>
          <p className="text-xs leading-relaxed text-[#52525B]">
            Upload or paste your resume and target job description in Column 1, then select{' '}
            <span className="font-semibold text-[#9F1239]">Analyze Resume &amp; Find Gaps</span>.
          </p>
        </div>
      </div>
    );
  }

  const contactItems = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    ...resume.contact.links,
  ].filter(Boolean);

  const avatar = (resume.images ?? []).find(
    (i) => i.placement === 'header_avatar' && i.dataUrl,
  );

  return (
    <article
      aria-label="Formatted resume preview"
      className={`rounded-lg border border-[#E5E0D8] bg-white text-[#18181B] shadow-sm ${
        isCompact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      <header
        className="flex items-center justify-between gap-4 border-b-2 pb-3"
        style={{ borderColor: accentColor }}
      >
        <div>
          <h2 className="font-editorial text-2xl font-bold tracking-tight text-[#18181B]">
            {resume.contact.name || 'Candidate Name'}
          </h2>
          {contactItems.length > 0 && (
            <p className="mt-1 text-xs text-[#52525B]">{contactItems.join('  |  ')}</p>
          )}
        </div>
        {avatar && (
          <img
            src={avatar.dataUrl}
            alt={avatar.label || `${resume.contact.name || 'Candidate'} profile photo`}
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-md border border-[#E5E0D8] object-cover"
          />
        )}
      </header>

      {resume.summary && (
        <section className="mt-4">
          <h3
            className="border-b border-[#E5E0D8] pb-0.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            Summary
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#18181B]">{resume.summary}</p>
        </section>
      )}

      {resume.experience.length > 0 && (
        <section className="mt-4">
          <h3
            className="border-b border-[#E5E0D8] pb-0.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            Experience
          </h3>
          <div className="mt-2 space-y-3">
            {resume.experience.map((exp, idx) => (
              <div key={exp.id || idx}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-bold text-[#18181B]">
                    {exp.role}
                    {exp.company ? `, ${exp.company}` : ''}
                  </p>
                  <p className="text-[11px] tabular-nums text-[#52525B]">
                    {[exp.startDate, exp.endDate].filter(Boolean).join(' - ')}
                    {exp.location ? ` | ${exp.location}` : ''}
                  </p>
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#18181B]">
                  {exp.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {resume.projects.length > 0 && (
        <section className="mt-4">
          <h3
            className="border-b border-[#E5E0D8] pb-0.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            Projects
          </h3>
          <div className="mt-2 space-y-2.5">
            {resume.projects.map((proj, idx) => (
              <div key={proj.id || idx}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-bold text-[#18181B]">
                    {proj.name}
                    {proj.techStack.length > 0 && (
                      <span className="font-normal text-[#52525B]">
                        {' '}
                        ({proj.techStack.join(', ')})
                      </span>
                    )}
                  </p>
                  {proj.link && <p className="text-[11px] text-[#52525B]">{proj.link}</p>}
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#18181B]">
                  {proj.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <SectionImages resume={resume} placement="projects" />
        </section>
      )}

      {resume.skills.categories.length > 0 && (
        <section className="mt-4">
          <h3
            className="border-b border-[#E5E0D8] pb-0.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            Skills
          </h3>
          <div className="mt-1.5 space-y-1">
            {resume.skills.categories.map((cat, idx) => (
              <p key={idx} className="text-xs text-[#18181B]">
                <span className="font-semibold">{cat.name}:</span> {cat.items.join(', ')}
              </p>
            ))}
          </div>
        </section>
      )}

      {resume.education.length > 0 && (
        <section className="mt-4">
          <h3
            className="border-b border-[#E5E0D8] pb-0.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            Education
          </h3>
          <div className="mt-1.5 space-y-1">
            {resume.education.map((edu, idx) => (
              <div key={idx} className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <p className="text-[#18181B]">
                  <span className="font-semibold">{edu.degree}</span>
                  {edu.institution ? `, ${edu.institution}` : ''}
                </p>
                <p className="text-[11px] tabular-nums text-[#52525B]">
                  {[edu.year, edu.details].filter(Boolean).join(' | ')}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {resume.certifications.length > 0 && (
        <section className="mt-4">
          <h3
            className="border-b border-[#E5E0D8] pb-0.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            Certifications
          </h3>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[#18181B]">
            {resume.certifications.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
          <SectionImages resume={resume} placement="certifications" />
        </section>
      )}

      {resume.achievements.length > 0 && (
        <section className="mt-4">
          <h3
            className="border-b border-[#E5E0D8] pb-0.5 text-[11px] font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            Achievements
          </h3>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[#18181B]">
            {resume.achievements.map((a, idx) => (
              <li key={idx}>{a}</li>
            ))}
          </ul>
          <SectionImages resume={resume} placement="achievements" />
        </section>
      )}

      <SectionImages resume={resume} placement="footer" />
    </article>
  );
}
