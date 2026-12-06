import type { ResumeData, ResumeFontStyle, ResumeTemplate } from '../types/resume';

const ACCENT_MAP: Record<ResumeTemplate, string> = {
  executive: '#1E3A8A',
  modern: '#9F1239',
  emerald: '#065F46',
  compact: '#0F172A',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadWebFolioHtml(
  resume: ResumeData,
  template: ResumeTemplate,
  fontStyle: ResumeFontStyle,
): void {
  const accent = ACCENT_MAP[template] ?? '#1E3A8A';
  const headingFont =
    fontStyle === 'modern'
      ? "'Inter', system-ui, -apple-system, sans-serif"
      : "Georgia, 'Times New Roman', serif";
  const bodyFont =
    fontStyle === 'classic'
      ? "Georgia, 'Times New Roman', serif"
      : "'Inter', system-ui, -apple-system, sans-serif";

  const contactItems = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    ...resume.contact.links,
  ]
    .filter(Boolean)
    .map((item) => `<span>${escapeHtml(item)}</span>`)
    .join('<span class="sep">|</span>');

  const experienceHtml = resume.experience
    .map(
      (exp) => `
      <div class="item">
        <div class="item-head">
          <strong>${escapeHtml(exp.role)}${exp.company ? `, ${escapeHtml(exp.company)}` : ''}</strong>
          <span class="meta">${escapeHtml([exp.startDate, exp.endDate].filter(Boolean).join(' - '))}${exp.location ? ` | ${escapeHtml(exp.location)}` : ''}</span>
        </div>
        <ul>${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
      </div>`,
    )
    .join('');

  const projectsHtml = resume.projects
    .map(
      (proj) => `
      <div class="item">
        <div class="item-head">
          <strong>${escapeHtml(proj.name)}${proj.techStack.length ? ` <span class="muted">(${escapeHtml(proj.techStack.join(', '))})</span>` : ''}</strong>
          ${proj.link ? `<span class="meta">${escapeHtml(proj.link)}</span>` : ''}
        </div>
        <ul>${proj.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
      </div>`,
    )
    .join('');

  const skillsHtml = resume.skills.categories
    .map(
      (cat) =>
        `<p class="skill-row"><strong>${escapeHtml(cat.name)}:</strong> ${escapeHtml(cat.items.join(', '))}</p>`,
    )
    .join('');

  const educationHtml = resume.education
    .map(
      (edu) => `
      <div class="item-head">
        <span><strong>${escapeHtml(edu.degree)}</strong>${edu.institution ? `, ${escapeHtml(edu.institution)}` : ''}</span>
        <span class="meta">${escapeHtml(edu.year)}</span>
      </div>`,
    )
    .join('');

  const name = resume.contact.name || 'Executive Folio';
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(name)} | Resume Folio</title>
  <style>
    :root { --accent: ${accent}; --ink: #18181B; --muted: #52525B; --rule: #E5E0D8; --paper: #FFFFFF; --bg: #FAF8F5; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--ink); font-family: ${bodyFont}; line-height: 1.55; padding: 32px 16px; }
    .sheet { max-width: 820px; margin: 0 auto; background: var(--paper); border: 1px solid var(--rule); border-radius: 6px; padding: 48px 52px; box-shadow: 0 18px 42px -14px rgba(24,24,27,0.14); }
    header { border-bottom: 2px solid var(--accent); padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
    h1 { margin: 0; font-family: ${headingFont}; font-size: 28px; letter-spacing: -0.02em; }
    .contact { margin-top: 6px; font-size: 13px; color: var(--muted); display: flex; flex-wrap: wrap; gap: 8px; }
    .sep { color: #A1A1AA; }
    h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent); border-bottom: 1px solid var(--rule); padding-bottom: 4px; margin: 22px 0 10px; }
    .summary { font-size: 14px; margin: 0; }
    .item { margin-bottom: 14px; }
    .item-head { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 14px; }
    .meta, .muted { font-size: 12.5px; color: var(--muted); font-weight: 400; }
    ul { margin: 6px 0 0; padding-left: 18px; font-size: 13.5px; }
    li { margin-bottom: 4px; }
    .skill-row { margin: 4px 0; font-size: 13.5px; }
    .toolbar { max-width: 820px; margin: 0 auto 14px; display: flex; justify-content: flex-end; }
    .print-btn { background: #18181B; color: #fff; border: 0; border-radius: 5px; padding: 8px 14px; font-size: 12px; font-weight: 600; cursor: pointer; }
    @media print { body { background: #fff; padding: 0; } .toolbar { display: none; } .sheet { border: 0; box-shadow: none; padding: 0; max-width: 100%; } }
  </style>
</head>
<body>
  <div class="toolbar"><button class="print-btn" onclick="window.print()">Print / Save as PDF</button></div>
  <main class="sheet">
    <header>
      <div>
        <h1>${escapeHtml(name)}</h1>
        ${contactItems ? `<div class="contact">${contactItems}</div>` : ''}
      </div>
    </header>
    ${resume.summary ? `<section><h2>Executive Summary</h2><p class="summary">${escapeHtml(resume.summary)}</p></section>` : ''}
    ${experienceHtml ? `<section><h2>Experience</h2>${experienceHtml}</section>` : ''}
    ${projectsHtml ? `<section><h2>Selected Projects</h2>${projectsHtml}</section>` : ''}
    ${skillsHtml ? `<section><h2>Core Competencies &amp; Skills</h2>${skillsHtml}</section>` : ''}
    ${educationHtml ? `<section><h2>Education</h2>${educationHtml}</section>` : ''}
  </main>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = name
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  anchor.href = url;
  anchor.download = `${safeName || 'Executive'}_Folio.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
