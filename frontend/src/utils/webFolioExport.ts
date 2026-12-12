import { getTemplateConfig, type SectionKey } from '../constants/templateRegistry';
import type { ResumeData, ResumeFontStyle, ResumeTemplate } from '../types/resume';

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
  const spec = getTemplateConfig(template);
  const accent = spec.accentHex;
  const headingFont =
    fontStyle === 'modern'
      ? "'Inter', system-ui, -apple-system, sans-serif"
      : "Georgia, 'Times New Roman', serif";
  const bodyFont =
    fontStyle === 'classic'
      ? "Georgia, 'Times New Roman', serif"
      : "'Inter', system-ui, -apple-system, sans-serif";

  const isDarkNoir = spec.layoutMode === 'dark-noir';
  const isDarkSidebar = spec.layoutMode === 'dark-sidebar' || spec.layoutMode === 'diagonal-split';
  const isLeftSidebar = spec.layoutMode === 'left-sidebar';
  const isRightSidebar = spec.layoutMode === 'right-sidebar';
  const isSidebarLayout = isDarkSidebar || isLeftSidebar || isRightSidebar;
  const isBannerLayout = spec.layoutMode === 'banner-two-col';
  const isSwissLayout = spec.layoutMode === 'swiss-grid';

  const contactItems = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    ...resume.contact.links,
  ]
    .filter(Boolean)
    .map((item) => `<span>${escapeHtml(item)}</span>`);

  const avatar = (resume.images ?? []).find((i) => i.placement === 'header_avatar' && i.dataUrl);
  const initials =
    (resume.contact.name || 'Candidate Name')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'CV';

  const photoShape =
    spec.photoStyle === 'circle' ? '50%' : spec.photoStyle === 'rounded-square' ? '12px' : '6px';
  const photoHtml =
    spec.photoStyle === 'none' && !avatar
      ? ''
      : avatar
        ? `<img class="avatar" src="${escapeHtml(avatar.dataUrl)}" alt="${escapeHtml(resume.contact.name || 'Candidate')}" style="border-radius:${photoShape};" />`
        : `<div class="avatar-monogram" style="border-radius:${photoShape};">${escapeHtml(initials)}</div>`;

  const renderHeaderTitle = (title: string) => {
    if (spec.sectionDivider === 'ribbon-bar') {
      return `<h2 class="sec-ribbon">${escapeHtml(title)}</h2>`;
    }
    if (spec.sectionDivider === 'pill-label') {
      return `<h2 class="sec-pill">${escapeHtml(title)}</h2>`;
    }
    return `<h2>${escapeHtml(title)}</h2>`;
  };

  const renderSkillsInner = () => {
    const flat = resume.skills.categories.flatMap((c) => c.items);
    if (spec.skillStyle === 'pills') {
      return `<div class="pills">${flat.map((i) => `<span class="pill">${escapeHtml(i)}</span>`).join('')}</div>`;
    }
    if (spec.skillStyle === 'bars') {
      return `<div class="bars">${flat
        .slice(0, 8)
        .map((i, idx) => {
          const pct = Math.max(68, 94 - idx * 4);
          return `<div class="bar-row"><span>${escapeHtml(i)}</span><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;
        })
        .join('')}</div>`;
    }
    if (spec.skillStyle === 'grid-2' || spec.skillStyle === 'grid-3') {
      const cols = spec.skillStyle === 'grid-3' ? 3 : 2;
      return `<div class="skill-grid" style="grid-template-columns:repeat(${cols},minmax(0,1fr));">${resume.skills.categories
        .map(
          (cat) =>
            `<div><strong style="color:var(--accent)">${escapeHtml(cat.name)}</strong><ul>${cat.items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul></div>`,
        )
        .join('')}</div>`;
    }
    return resume.skills.categories
      .map(
        (cat) =>
          `<p class="skill-row"><strong>${escapeHtml(cat.name)}:</strong> ${escapeHtml(cat.items.join(', '))}</p>`,
      )
      .join('');
  };

  const renderSectionHtml = (key: SectionKey): string => {
    if (key === 'summary' && resume.summary) {
      return `<section>${renderHeaderTitle('Summary')}<p class="summary">${escapeHtml(resume.summary)}</p></section>`;
    }
    if (key === 'experience' && resume.experience.length > 0) {
      const tlClass = spec.timelineStyle === 'dots' ? 'item timeline-item' : 'item';
      return `<section>${renderHeaderTitle('Experience')}${resume.experience
        .map(
          (exp) => `
          <div class="${tlClass}">
            <div class="item-head">
              <strong>${escapeHtml(exp.role)}${exp.company ? `, ${escapeHtml(exp.company)}` : ''}</strong>
              <span class="meta">${escapeHtml([exp.startDate, exp.endDate].filter(Boolean).join(' - '))}${exp.location ? ` | ${escapeHtml(exp.location)}` : ''}</span>
            </div>
            <ul>${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
          </div>`,
        )
        .join('')}</section>`;
    }
    if (key === 'projects' && resume.projects.length > 0) {
      return `<section>${renderHeaderTitle('Projects')}${resume.projects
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
        .join('')}</section>`;
    }
    if (key === 'skills' && resume.skills.categories.length > 0) {
      return `<section>${renderHeaderTitle('Skills')}${renderSkillsInner()}</section>`;
    }
    if (key === 'education' && resume.education.length > 0) {
      return `<section>${renderHeaderTitle('Education')}${resume.education
        .map(
          (edu) => `
          <div class="item-head">
            <span><strong>${escapeHtml(edu.degree)}</strong>${edu.institution ? `, ${escapeHtml(edu.institution)}` : ''}</span>
            <span class="meta">${escapeHtml(edu.year)}</span>
          </div>`,
        )
        .join('')}</section>`;
    }
    if (key === 'certifications' && resume.certifications.length > 0) {
      return `<section>${renderHeaderTitle('Certifications')}<ul>${resume.certifications.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul></section>`;
    }
    if (key === 'achievements' && resume.achievements.length > 0) {
      return `<section>${renderHeaderTitle('Achievements')}<ul>${resume.achievements.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul></section>`;
    }
    return '';
  };

  const sidebarKeys = spec.sidebarSections ?? ['skills', 'education', 'certifications', 'achievements'];
  const sidebarHtml = spec.defaultSectionOrder
    .filter((k) => sidebarKeys.includes(k))
    .map(renderSectionHtml)
    .join('');
  const mainHtml = spec.defaultSectionOrder
    .filter((k) => !sidebarKeys.includes(k) && !(isBannerLayout && k === 'summary'))
    .map(renderSectionHtml)
    .join('');
  const fullHtml = spec.defaultSectionOrder.map(renderSectionHtml).join('');

  const name = resume.contact.name || 'Executive Folio';
  const sidebarBg = spec.sidebarHex || (isDarkSidebar ? accent : spec.secondaryHex);

  let bodyMarkup = '';
  if (isSidebarLayout) {
    const asideMarkup = `<aside class="sidebar ${isDarkSidebar ? 'dark-sidebar' : ''}">
      ${photoHtml ? `<div class="avatar-wrap">${photoHtml}</div>` : ''}
      ${contactItems.length ? `<section><h2>Contact</h2><ul class="contact-list">${contactItems.map((c) => `<li>${c}</li>`).join('')}</ul></section>` : ''}
      ${sidebarHtml}
    </aside>`;
    const mainMarkup = `<div class="main-col"><header class="main-header"><h1>${escapeHtml(name)}</h1></header>${mainHtml}</div>`;
    bodyMarkup = `<div class="two-col ${isRightSidebar ? 'right-sb' : ''}">${isRightSidebar ? mainMarkup + asideMarkup : asideMarkup + mainMarkup}</div>`;
  } else if (isBannerLayout) {
    bodyMarkup = `<header class="banner-header">${photoHtml}<div><h1>${escapeHtml(name)}</h1>${contactItems.length ? `<div class="contact on-banner">${contactItems.join('<span class="sep">|</span>')}</div>` : ''}${resume.summary ? `<p class="banner-summary">${escapeHtml(resume.summary)}</p>` : ''}</div></header>
    <div class="banner-grid"><aside class="tinted-col">${sidebarHtml}</aside><div>${mainHtml}</div></div>`;
  } else if (isSwissLayout) {
    bodyMarkup = `<header class="swiss-header"><h1>${escapeHtml(name)}</h1>${contactItems.length ? `<div class="contact">${contactItems.join('<span class="sep">|</span>')}</div>` : ''}</header>
    <div class="swiss-grid"><div>${sidebarHtml}</div><div>${mainHtml}</div></div>`;
  } else if (isDarkNoir) {
    bodyMarkup = `<div class="noir-wrap"><header class="noir-header"><div><h1>${escapeHtml(name)}</h1>${contactItems.length ? `<div class="contact">${contactItems.join('<span class="sep">|</span>')}</div>` : ''}</div>${photoHtml}</header>
    <div class="banner-grid"><aside class="noir-card">${sidebarHtml}</aside><div>${mainHtml}</div></div></div>`;
  } else {
    bodyMarkup = `<header class="single-header"><div><h1>${escapeHtml(name)}</h1>${contactItems.length ? `<div class="contact">${contactItems.join('<span class="sep">|</span>')}</div>` : ''}</div>${photoHtml}</header>${fullHtml}`;
  }

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(name)} | Resume Folio</title>
  <style>
    :root { --accent: ${accent}; --secondary: ${spec.secondaryHex}; --sidebar: ${sidebarBg}; --ink: ${isDarkNoir ? '#FAFAFA' : '#18181B'}; --muted: ${isDarkNoir ? '#D4D4D8' : '#52525B'}; --rule: ${isDarkNoir ? 'rgba(255,255,255,0.2)' : '#E5E0D8'}; --paper: ${isDarkNoir ? (spec.sidebarHex || '#0D1117') : '#FFFFFF'}; --bg: #FAF8F5; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--ink); font-family: ${bodyFont}; line-height: 1.5; padding: 32px 16px; }
    .sheet { max-width: 820px; margin: 0 auto; background: var(--paper); border: 1px solid var(--rule); border-radius: 6px; overflow: hidden; box-shadow: 0 18px 42px -14px rgba(24,24,27,0.16); ${isSidebarLayout || isBannerLayout ? '' : 'padding: 44px 48px;'} }
    h1 { margin: 0; font-family: ${headingFont}; font-size: 26px; letter-spacing: -0.02em; color: ${isDarkNoir ? 'var(--accent)' : 'inherit'}; }
    .contact { margin-top: 6px; font-size: 12.5px; color: var(--muted); display: flex; flex-wrap: wrap; gap: 8px; }
    .on-banner { color: rgba(255,255,255,0.92); }
    .sep { opacity: 0.6; }
    h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent); border-bottom: 1px solid var(--rule); padding-bottom: 3px; margin: 18px 0 8px; }
    h2.sec-ribbon { background: var(--accent); color: #fff; border: 0; padding: 4px 10px; border-radius: 2px; }
    h2.sec-pill { background: var(--secondary); color: var(--accent); border: 0; display: inline-block; padding: 3px 8px; border-radius: 4px; }
    .single-header, .noir-header { border-bottom: 2px solid var(--accent); padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
    .swiss-header { background: var(--secondary); border-bottom: 2px solid var(--accent); padding: 14px 16px; border-radius: 6px; margin-bottom: 18px; }
    .swiss-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .two-col { display: grid; grid-template-columns: 240px 1fr; min-height: 780px; }
    .two-col.right-sb { grid-template-columns: 1fr 240px; }
    .sidebar { background: var(--sidebar); padding: 24px 20px; }
    .sidebar.dark-sidebar { color: #FAFAFA; }
    .sidebar.dark-sidebar h2 { color: #FFFFFF; border-color: rgba(255,255,255,0.3); }
    .sidebar.dark-sidebar .meta { color: #E4E4E7; }
    .main-col { padding: 32px 36px; }
    .main-header { border-bottom: 2px solid var(--accent); padding-bottom: 10px; margin-bottom: 16px; }
    .main-header h1 { color: var(--accent); }
    .banner-header { background: var(--sidebar); color: #fff; padding: 24px 32px; display: flex; align-items: center; gap: 18px; }
    .banner-summary { margin: 8px 0 0; font-size: 13px; color: rgba(255,255,255,0.95); }
    .banner-grid { display: grid; grid-template-columns: 230px 1fr; gap: 22px; padding: 24px 32px; }
    .tinted-col { background: var(--secondary); padding: 16px; border-radius: 6px; }
    .noir-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.16); padding: 14px; border-radius: 6px; }
    .avatar-wrap { display: flex; justify-content: center; margin-bottom: 14px; }
    .avatar, .avatar-monogram { width: 76px; height: 76px; object-fit: cover; border: 2px solid var(--accent); flex-shrink: 0; }
    .avatar-monogram { display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 20px; background: var(--secondary); color: var(--accent); }
    .dark-sidebar .avatar-monogram, .banner-header .avatar-monogram { background: rgba(255,255,255,0.15); color: #fff; border-color: rgba(255,255,255,0.75); }
    .contact-list { list-style: none; padding: 0; margin: 6px 0 0; font-size: 11.5px; word-break: break-all; }
    .contact-list li { margin-bottom: 4px; }
    .summary { font-size: 13.5px; margin: 0; }
    .item { margin-bottom: 12px; }
    .timeline-item { border-left: 2px solid var(--accent); padding-left: 10px; }
    .item-head { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; font-size: 13px; }
    .meta, .muted { font-size: 11.5px; color: var(--muted); font-weight: 400; }
    ul { margin: 5px 0 0; padding-left: 16px; font-size: 12.5px; }
    li { margin-bottom: 3px; }
    .skill-row { margin: 4px 0; font-size: 12.5px; }
    .pills { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
    .pill { border: 1px solid var(--accent); background: var(--secondary); color: var(--ink); border-radius: 999px; padding: 2px 8px; font-size: 11px; }
    .bars { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
    .bar-row { font-size: 11.5px; }
    .bar-track { height: 5px; background: rgba(128,128,128,0.22); border-radius: 99px; overflow: hidden; margin-top: 2px; }
    .bar-fill { height: 100%; background: var(--accent); }
    .dark-sidebar .bar-fill { background: #fff; }
    .skill-grid { display: grid; gap: 10px; font-size: 12px; margin-top: 6px; }
    .toolbar { max-width: 820px; margin: 0 auto 14px; display: flex; justify-content: flex-end; }
    .print-btn { background: #18181B; color: #fff; border: 0; border-radius: 5px; padding: 8px 14px; font-size: 12px; font-weight: 600; cursor: pointer; }
    @media print { body { background: #fff; padding: 0; } .toolbar { display: none; } .sheet { border: 0; box-shadow: none; max-width: 100%; } }
  </style>
</head>
<body>
  <div class="toolbar"><button class="print-btn" onclick="window.print()">Print / Save as PDF</button></div>
  <main class="sheet">${bodyMarkup}</main>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(resume.contact.name || 'resume').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-folio.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
