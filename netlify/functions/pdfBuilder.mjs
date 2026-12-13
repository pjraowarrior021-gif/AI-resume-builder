const TEMPLATE_STYLES = {
  'noir-architect': { accent: '#10B981', secondary: '#064E3B', layout: 'dark-noir', bg: '#0D0D12', sidebar: '#14141C', text: '#F3F4F6', muted: '#9CA3AF', sidebarSections: ['skills', 'education', 'certifications'] },
  'obsidian-cyber': { accent: '#38BDF8', secondary: '#0C4A6E', layout: 'dark-noir', bg: '#0A0F1A', sidebar: '#111827', text: '#F1F5F9', muted: '#94A3B8', sidebarSections: ['skills', 'education', 'certifications'] },
  'emerald-matrix': { accent: '#22C55E', secondary: '#14532D', layout: 'dark-noir', bg: '#090D0B', sidebar: '#111915', text: '#ECFDF5', muted: '#86EFAC', sidebarSections: ['skills', 'education', 'certifications'] },
  'midnight-crimson': { accent: '#F43F5E', secondary: '#881337', layout: 'dark-sidebar', bg: '#FFFFFF', sidebar: '#18181B', text: '#18181B', muted: '#52525B', sidebarSections: ['skills', 'education', 'certifications'] },
  'navy-executive-split': { accent: '#1E3A8A', secondary: '#172554', layout: 'dark-sidebar', bg: '#FFFFFF', sidebar: '#0F172A', text: '#1E293B', muted: '#475569', sidebarSections: ['skills', 'education', 'certifications'] },
  'teal-horizon-sidebar': { accent: '#0D9488', secondary: '#134E4A', layout: 'dark-sidebar', bg: '#FFFFFF', sidebar: '#115E59', text: '#1E293B', muted: '#475569', sidebarSections: ['skills', 'education', 'certifications'] },
  'cobalt-left-rail': { accent: '#2563EB', secondary: '#1E40AF', layout: 'left-sidebar', bg: '#FFFFFF', sidebar: '#EFF6FF', text: '#1E293B', muted: '#475569', sidebarSections: ['skills', 'education', 'certifications'] },
  'terracotta-atelier': { accent: '#C2410C', secondary: '#7C2D12', layout: 'left-sidebar', bg: '#FFFBF7', sidebar: '#FEF3C7', text: '#292524', muted: '#57534E', sidebarSections: ['skills', 'education', 'certifications'] },
  'slate-right-rail': { accent: '#475569', secondary: '#1E293B', layout: 'right-sidebar', bg: '#FFFFFF', sidebar: '#F1F5F9', text: '#0F172A', muted: '#475569', sidebarSections: ['skills', 'education', 'certifications'] },
  'plum-studio-split': { accent: '#7E22CE', secondary: '#581C87', layout: 'right-sidebar', bg: '#FFFFFF', sidebar: '#FAF5FF', text: '#1F2937', muted: '#6B7280', sidebarSections: ['skills', 'education', 'certifications'] },
  'amber-diagonal': { accent: '#D97706', secondary: '#18181B', layout: 'diagonal-split', bg: '#FFFFFF', sidebar: '#FFFBEB', text: '#18181B', muted: '#52525B', sidebarSections: ['skills', 'education', 'certifications'] },
  'azure-banner-split': { accent: '#0284C7', secondary: '#0369A1', layout: 'banner-two-col', bg: '#FFFFFF', sidebar: '#F0F9FF', text: '#0F172A', muted: '#475569', sidebarSections: ['skills', 'education', 'certifications'] },
  'ocean-wave-header': { accent: '#0E7490', secondary: '#155E75', layout: 'banner-two-col', bg: '#FFFFFF', sidebar: '#ECFEFF', text: '#0F172A', muted: '#475569', sidebarSections: ['skills', 'education', 'certifications'] },
  'forest-banner-pro': { accent: '#15803D', secondary: '#14532D', layout: 'banner-two-col', bg: '#FFFFFF', sidebar: '#F0FDF4', text: '#14532D', muted: '#4B5563', sidebarSections: ['skills', 'education', 'certifications'] },
  'crimson-diagonal-pro': { accent: '#BE123C', secondary: '#111827', layout: 'diagonal-split', bg: '#FFFFFF', sidebar: '#FFF1F2', text: '#111827', muted: '#4B5563', sidebarSections: ['skills', 'education', 'certifications'] },
  'royal-ribbon': { accent: '#1D4ED8', secondary: '#1E3A8A', layout: 'ribbon-single', bg: '#FFFFFF', sidebar: '#EFF6FF', text: '#111827', muted: '#4B5563', sidebarSections: [] },
  'charcoal-ribbon': { accent: '#334155', secondary: '#0F172A', layout: 'ribbon-single', bg: '#FFFFFF', sidebar: '#F8FAFC', text: '#0F172A', muted: '#475569', sidebarSections: [] },
  'gold-boardroom': { accent: '#B45309', secondary: '#78350F', layout: 'ribbon-single', bg: '#FFFDF9', sidebar: '#FEF3C7', text: '#1C1917', muted: '#57534E', sidebarSections: [] },
  'burgundy-counsel': { accent: '#881337', secondary: '#4C0519', layout: 'ribbon-single', bg: '#FFFFFF', sidebar: '#FFF1F2', text: '#18181B', muted: '#52525B', sidebarSections: [] },
  'emerald-strategy': { accent: '#047857', secondary: '#064E3B', layout: 'ribbon-single', bg: '#FFFFFF', sidebar: '#ECFDF5', text: '#0F172A', muted: '#475569', sidebarSections: [] },
  'swiss-grid-mono': { accent: '#111827', secondary: '#374151', layout: 'swiss-grid', bg: '#FFFFFF', sidebar: '#F9FAFB', text: '#111827', muted: '#4B5563', sidebarSections: ['skills', 'education', 'certifications'] },
  'blueprint-architect': { accent: '#1E40AF', secondary: '#1E3A8A', layout: 'swiss-grid', bg: '#FFFFFF', sidebar: '#EFF6FF', text: '#0F172A', muted: '#475569', sidebarSections: ['skills', 'education', 'certifications'] },
  'devtools-cobalt': { accent: '#2563EB', secondary: '#1D4ED8', layout: 'swiss-grid', bg: '#FFFFFF', sidebar: '#F8FAFC', text: '#0F172A', muted: '#475569', sidebarSections: ['skills', 'education', 'certifications'] },
  'kernel-compact': { accent: '#0F172A', secondary: '#334155', layout: 'swiss-grid', bg: '#FFFFFF', sidebar: '#F1F5F9', text: '#0F172A', muted: '#475569', sidebarSections: ['skills', 'education', 'certifications'] },
  'silicon-clean': { accent: '#0284C7', secondary: '#0369A1', layout: 'single-column', bg: '#FFFFFF', sidebar: '#F0F9FF', text: '#0F172A', muted: '#475569', sidebarSections: [] },
  'oxford-academic': { accent: '#1E293B', secondary: '#0F172A', layout: 'single-column', bg: '#FFFFFF', sidebar: '#F8FAFC', text: '#0F172A', muted: '#475569', sidebarSections: [] },
  'latex-monograph': { accent: '#000000', secondary: '#1F2937', layout: 'single-column', bg: '#FFFFFF', sidebar: '#F9FAFB', text: '#111827', muted: '#374151', sidebarSections: [] },
  'harvard-folio': { accent: '#7F1D1D', secondary: '#450A0A', layout: 'single-column', bg: '#FFFDFB', sidebar: '#FEF2F2', text: '#1C1917', muted: '#57534E', sidebarSections: [] },
  'monocle-editorial': { accent: '#18181B', secondary: '#3F3F46', layout: 'single-column', bg: '#FAFAF9', sidebar: '#F4F4F5', text: '#18181B', muted: '#52525B', sidebarSections: [] },
  'gallery-minimal': { accent: '#374151', secondary: '#111827', layout: 'single-column', bg: '#FFFFFF', sidebar: '#F9FAFB', text: '#111827', muted: '#6B7280', sidebarSections: [] },
};

const DEFAULT_ORDER = ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements', 'customSections'];

function hexToRgb(hex) {
  const clean = String(hex || '#1E3A8A').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [
    ((n >> 16) & 255) / 255,
    ((n >> 8) & 255) / 255,
    (n & 255) / 255,
  ];
}

function rgbFill(rgb) {
  return `${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg`;
}

function rgbStroke(rgb) {
  return `${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} RG`;
}

function sanitizePdfText(input) {
  return String(input || '')
    .replace(/\r\n/g, '\n')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, '--')
    .replace(/\u2013/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\n]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function charWidthFactor(ch, isBold) {
  if ('ijlI|!.,;:\'" '.includes(ch)) return isBold ? 0.30 : 0.28;
  if ('mwMW@#%&'.includes(ch)) return isBold ? 0.80 : 0.76;
  if (ch >= 'A' && ch <= 'Z') return isBold ? 0.66 : 0.62;
  return isBold ? 0.54 : 0.50;
}

function estimateTextWidth(text, fontSize, isBold = false) {
  let sum = 0;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) {
    sum += charWidthFactor(s[i], isBold);
  }
  return sum * fontSize;
}

function wrapText(text, maxWidth, fontSize, isBold = false) {
  const paragraphs = String(text || '').split(/\n+/);
  const lines = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (estimateTextWidth(candidate, fontSize, isBold) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        if (estimateTextWidth(word, fontSize, isBold) > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            if (estimateTextWidth(chunk + ch, fontSize, isBold) > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function getDensityMetrics(density) {
  if (density === 'compact') {
    return { margin: 36, bodySize: 9.2, smallSize: 8.3, headingSize: 10.5, lineHeight: 12.2, sectionGap: 10, itemGap: 6 };
  }
  if (density === 'airy') {
    return { margin: 48, bodySize: 10.2, smallSize: 9.0, headingSize: 11.5, lineHeight: 14.5, sectionGap: 16, itemGap: 9 };
  }
  return { margin: 42, bodySize: 9.7, smallSize: 8.6, headingSize: 11.0, lineHeight: 13.4, sectionGap: 13, itemGap: 7.5 };
}

class PdfDocBuilder {
  constructor(style, fontStyle) {
    this.pageW = 612;
    this.pageH = 792;
    this.style = style;
    this.isSerif = fontStyle === 'editorial' || fontStyle === 'classic';
    this.pages = [];
    this.currentOps = [];
    this.newPage();
  }

  newPage() {
    if (this.currentOps.length > 0 || this.pages.length === 0) {
      this.currentOps = [];
      this.pages.push(this.currentOps);
      this.paintPageBackdrop();
    }
  }

  paintPageBackdrop() {
    const bgRgb = hexToRgb(this.style.bg);
    if (this.style.bg !== '#FFFFFF') {
      this.rect(0, 0, this.pageW, this.pageH, bgRgb);
    }
    if (this.style.layout === 'dark-sidebar' || this.style.layout === 'left-sidebar') {
      this.rect(0, 0, 192, this.pageH, hexToRgb(this.style.sidebar));
    } else if (this.style.layout === 'right-sidebar') {
      this.rect(this.pageW - 192, 0, 192, this.pageH, hexToRgb(this.style.sidebar));
    }
  }

  rect(x, y, w, h, rgb) {
    this.currentOps.push(`${rgbFill(rgb)} ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  }

  line(x1, y1, x2, y2, rgb, width = 0.75) {
    this.currentOps.push(`${width.toFixed(2)} w ${rgbStroke(rgb)} ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  }

  text(str, x, y, size, rgb, variant = 'regular') {
    const clean = sanitizePdfText(str);
    if (!clean) return;
    let fontRef = '/F1';
    if (variant === 'bold') fontRef = this.isSerif ? '/F4' : '/F2';
    else if (variant === 'italic') fontRef = '/F3';
    else if (variant === 'serif-bold') fontRef = '/F4';
    else if (variant === 'serif') fontRef = '/F5';
    this.currentOps.push(`BT ${fontRef} ${size.toFixed(2)} Tf ${rgbFill(rgb)} ${x.toFixed(2)} ${y.toFixed(2)} Td (${clean}) Tj ET`);
  }

  buildBytes() {
    const objs = [];
    const pageObjNums = [];
    const contentObjNums = [];

    // 1: Catalog, 2: Pages, 3..7: Fonts
    objs.push('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj');
    objs.push(''); // placeholder for 2 0 obj (Pages)
    objs.push('3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj');
    objs.push('4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >> endobj');
    objs.push('5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >> endobj');
    objs.push('6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >> endobj');
    objs.push('7 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >> endobj');

    const fontMap = '<< /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R /F5 7 0 R >>';
    let nextObj = 8;

    for (const ops of this.pages) {
      const pageNum = nextObj++;
      const contentNum = nextObj++;
      pageObjNums.push(pageNum);
      contentObjNums.push(contentNum);
      const stream = ops.join('\n');
      objs.push(`${pageNum} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.pageW} ${this.pageH}] /Contents ${contentNum} 0 R /Resources << /Font ${fontMap} >> >> endobj`);
      objs.push(`${contentNum} 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`);
    }

    const kids = pageObjNums.map((n) => `${n} 0 R`).join(' ');
    objs[1] = `2 0 obj << /Type /Pages /Kids [${kids}] /Count ${pageObjNums.length} >> endobj`;

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (const o of objs) {
      offsets.push(pdf.length);
      pdf += `${o}\n`;
    }
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i += 1) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
    return new TextEncoder().encode(pdf);
  }
}

function buildContactItems(contact) {
  if (!contact || typeof contact !== 'object') return [];
  const items = [];
  if (contact.email) items.push(contact.email);
  if (contact.phone) items.push(contact.phone);
  if (contact.location) items.push(contact.location);
  if (Array.isArray(contact.links)) {
    for (const link of contact.links) {
      if (link) items.push(link);
    }
  } else {
    if (contact.linkedin) items.push(contact.linkedin);
    if (contact.github) items.push(contact.github);
    if (contact.website) items.push(contact.website);
  }
  return items;
}

function renderSectionHeader(doc, title, x, y, width, metrics, accentRgb, textRgb, isDarkBg) {
  const headerRgb = isDarkBg ? [0.95, 0.96, 0.98] : accentRgb;
  doc.text(title.toUpperCase(), x, y, metrics.headingSize, headerRgb, 'bold');
  const ruleY = y - 4;
  doc.line(x, ruleY, x + width, ruleY, isDarkBg ? [0.35, 0.42, 0.52] : accentRgb, 0.9);
  return y - (metrics.lineHeight + 5);
}

function renderSectionContent(doc, sectionKey, resume, col, metrics, accentRgb, textRgb, mutedRgb, isDarkCol) {
  const ensureSpace = (needed) => {
    if (col.y - needed < metrics.margin) {
      if (col.onPageOverflow) {
        col.onPageOverflow();
      } else {
        doc.newPage();
        col.y = doc.pageH - metrics.margin;
      }
    }
  };

  const drawWrapped = (text, x, width, size, rgb, variant = 'regular', indent = 0) => {
    const lines = wrapText(text, width - indent, size, variant === 'bold');
    for (const line of lines) {
      ensureSpace(metrics.lineHeight);
      doc.text(line, x + indent, col.y, size, rgb, variant);
      col.y -= metrics.lineHeight;
    }
  };

  if (sectionKey === 'summary' && resume.summary && String(resume.summary).trim()) {
    ensureSpace(metrics.lineHeight * 3);
    col.y = renderSectionHeader(doc, 'Professional Summary', col.x, col.y, col.w, metrics, accentRgb, textRgb, isDarkCol);
    drawWrapped(resume.summary, col.x, col.w, metrics.bodySize, textRgb);
    col.y -= metrics.sectionGap;
    return;
  }

  if (sectionKey === 'experience' && Array.isArray(resume.experience) && resume.experience.length > 0) {
    ensureSpace(metrics.lineHeight * 4);
    col.y = renderSectionHeader(doc, 'Experience', col.x, col.y, col.w, metrics, accentRgb, textRgb, isDarkCol);
    for (const exp of resume.experience) {
      ensureSpace(metrics.lineHeight * 3);
      const role = exp.role || exp.title || '';
      const companyLine = [exp.company, exp.location].filter(Boolean).join(' | ');
      const dateStr = [exp.startDate || exp.start_date, exp.endDate || exp.end_date].filter(Boolean).join(' - ') || exp.dates || '';
      const headerLeft = [role, companyLine].filter(Boolean).join(' - ');

      if (dateStr && estimateTextWidth(headerLeft, metrics.bodySize, true) + estimateTextWidth(dateStr, metrics.smallSize, false) + 14 <= col.w) {
        doc.text(headerLeft, col.x, col.y, metrics.bodySize, textRgb, 'bold');
        const dateW = estimateTextWidth(dateStr, metrics.smallSize, false);
        doc.text(dateStr, col.x + col.w - dateW, col.y, metrics.smallSize, mutedRgb, 'italic');
        col.y -= metrics.lineHeight;
      } else {
        drawWrapped(headerLeft, col.x, col.w, metrics.bodySize, textRgb, 'bold');
        if (dateStr) {
          ensureSpace(metrics.lineHeight);
          doc.text(dateStr, col.x, col.y, metrics.smallSize, mutedRgb, 'italic');
          col.y -= metrics.lineHeight;
        }
      }

      const bullets = Array.isArray(exp.bullets) ? exp.bullets : [];
      for (const b of bullets) {
        if (!String(b || '').trim()) continue;
        const lines = wrapText(b, col.w - 14, metrics.bodySize, false);
        lines.forEach((line, idx) => {
          ensureSpace(metrics.lineHeight);
          if (idx === 0) doc.text('*', col.x + 3, col.y, metrics.bodySize, accentRgb, 'bold');
          doc.text(line, col.x + 13, col.y, metrics.bodySize, textRgb, 'regular');
          col.y -= metrics.lineHeight;
        });
      }
      col.y -= metrics.itemGap;
    }
    col.y -= metrics.sectionGap - metrics.itemGap;
    return;
  }

  if (sectionKey === 'projects' && Array.isArray(resume.projects) && resume.projects.length > 0) {
    ensureSpace(metrics.lineHeight * 4);
    col.y = renderSectionHeader(doc, 'Projects', col.x, col.y, col.w, metrics, accentRgb, textRgb, isDarkCol);
    for (const proj of resume.projects) {
      ensureSpace(metrics.lineHeight * 2.5);
      const tech = Array.isArray(proj.technologies)
        ? proj.technologies.join(', ')
        : Array.isArray(proj.techStack)
          ? proj.techStack.join(', ')
          : proj.technologies || proj.tech || '';
      const titleLine = [proj.name || proj.title, tech].filter(Boolean).join(' | ');
      drawWrapped(titleLine, col.x, col.w, metrics.bodySize, textRgb, 'bold');
      if (proj.description) {
        drawWrapped(proj.description, col.x, col.w, metrics.bodySize, textRgb);
      }
      const bullets = Array.isArray(proj.bullets) ? proj.bullets : [];
      for (const b of bullets) {
        if (!String(b || '').trim()) continue;
        const lines = wrapText(b, col.w - 14, metrics.bodySize, false);
        lines.forEach((line, idx) => {
          ensureSpace(metrics.lineHeight);
          if (idx === 0) doc.text('*', col.x + 3, col.y, metrics.bodySize, accentRgb, 'bold');
          doc.text(line, col.x + 13, col.y, metrics.bodySize, textRgb, 'regular');
          col.y -= metrics.lineHeight;
        });
      }
      col.y -= metrics.itemGap;
    }
    col.y -= metrics.sectionGap - metrics.itemGap;
    return;
  }

  if (sectionKey === 'education' && Array.isArray(resume.education) && resume.education.length > 0) {
    ensureSpace(metrics.lineHeight * 3);
    col.y = renderSectionHeader(doc, 'Education', col.x, col.y, col.w, metrics, accentRgb, textRgb, isDarkCol);
    for (const edu of resume.education) {
      ensureSpace(metrics.lineHeight * 2);
      const degree = edu.degree || '';
      const school = [edu.institution || edu.school, edu.location].filter(Boolean).join(', ');
      const dateStr = [edu.year || edu.graduationDate || edu.dates || edu.endDate, edu.gpa ? `GPA ${edu.gpa}` : ''].filter(Boolean).join(' | ');
      drawWrapped(degree || school, col.x, col.w, metrics.bodySize, textRgb, 'bold');
      if (degree && school) {
        drawWrapped(school, col.x, col.w, metrics.smallSize, mutedRgb);
      }
      if (dateStr) {
        ensureSpace(metrics.lineHeight);
        doc.text(dateStr, col.x, col.y, metrics.smallSize, mutedRgb, 'italic');
        col.y -= metrics.lineHeight;
      }
      col.y -= metrics.itemGap * 0.7;
    }
    col.y -= metrics.sectionGap;
    return;
  }

  if (sectionKey === 'skills') {
    const categories = Array.isArray(resume.skills?.categories) ? resume.skills.categories : null;
    const flatSkills = Array.isArray(resume.skills)
      ? resume.skills.map((s) => (typeof s === 'string' ? s : s?.name || '')).filter(Boolean)
      : [];
    if ((categories && categories.length > 0) || flatSkills.length > 0) {
      ensureSpace(metrics.lineHeight * 3);
      col.y = renderSectionHeader(doc, 'Skills', col.x, col.y, col.w, metrics, accentRgb, textRgb, isDarkCol);
      if (categories && categories.length > 0) {
        for (const cat of categories) {
          const items = Array.isArray(cat.items) ? cat.items.filter(Boolean).join(', ') : '';
          if (!items) continue;
          const line = cat.name ? `${cat.name}: ${items}` : items;
          drawWrapped(line, col.x, col.w, metrics.bodySize, textRgb);
        }
      } else {
        drawWrapped(flatSkills.join('  |  '), col.x, col.w, metrics.bodySize, textRgb);
      }
      col.y -= metrics.sectionGap;
    }
    return;
  }

  if (sectionKey === 'achievements' && Array.isArray(resume.achievements) && resume.achievements.length > 0) {
    ensureSpace(metrics.lineHeight * 3);
    col.y = renderSectionHeader(doc, 'Achievements', col.x, col.y, col.w, metrics, accentRgb, textRgb, isDarkCol);
    for (const ach of resume.achievements) {
      const label = typeof ach === 'string' ? ach : ach?.title || '';
      if (!label) continue;
      const lines = wrapText(label, col.w - 14, metrics.bodySize, false);
      lines.forEach((line, idx) => {
        ensureSpace(metrics.lineHeight);
        if (idx === 0) doc.text('*', col.x + 3, col.y, metrics.bodySize, accentRgb, 'bold');
        doc.text(line, col.x + 13, col.y, metrics.bodySize, textRgb, 'regular');
        col.y -= metrics.lineHeight;
      });
    }
    col.y -= metrics.sectionGap;
    return;
  }

  if (sectionKey === 'certifications' && Array.isArray(resume.certifications) && resume.certifications.length > 0) {
    ensureSpace(metrics.lineHeight * 3);
    col.y = renderSectionHeader(doc, 'Certifications', col.x, col.y, col.w, metrics, accentRgb, textRgb, isDarkCol);
    for (const cert of resume.certifications) {
      const label = typeof cert === 'string' ? cert : [cert.name, cert.issuer, cert.date].filter(Boolean).join(' - ');
      if (!label) continue;
      const lines = wrapText(label, col.w - 14, metrics.bodySize, false);
      lines.forEach((line, idx) => {
        ensureSpace(metrics.lineHeight);
        if (idx === 0) doc.text('*', col.x + 3, col.y, metrics.bodySize, accentRgb, 'bold');
        doc.text(line, col.x + 13, col.y, metrics.bodySize, textRgb, 'regular');
        col.y -= metrics.lineHeight;
      });
    }
    col.y -= metrics.sectionGap;
    return;
  }

  if (sectionKey === 'customSections' && Array.isArray(resume.customSections) && resume.customSections.length > 0) {
    for (const sec of resume.customSections) {
      if (!sec || !sec.title) continue;
      ensureSpace(metrics.lineHeight * 3);
      col.y = renderSectionHeader(doc, sec.title, col.x, col.y, col.w, metrics, accentRgb, textRgb, isDarkCol);
      const items = Array.isArray(sec.items) ? sec.items : [];
      for (const item of items) {
        if (!item) continue;
        const lines = wrapText(item, col.w - 14, metrics.bodySize, false);
        lines.forEach((line, idx) => {
          ensureSpace(metrics.lineHeight);
          if (idx === 0) doc.text('*', col.x + 3, col.y, metrics.bodySize, accentRgb, 'bold');
          doc.text(line, col.x + 13, col.y, metrics.bodySize, textRgb, 'regular');
          col.y -= metrics.lineHeight;
        });
      }
      col.y -= metrics.sectionGap;
    }
  }
}

export function buildResumePdf(resume, template = 'executive', density = 'balanced', fontStyle = 'editorial') {
  const safeResume = resume && typeof resume === 'object' ? resume : {};
  const style = TEMPLATE_STYLES[template] || {
    accent: '#1E3A8A',
    secondary: '#172554',
    layout: 'single-column',
    bg: '#FFFFFF',
    sidebar: '#F8FAFC',
    text: '#111827',
    muted: '#4B5563',
    sidebarSections: [],
  };

  const metrics = getDensityMetrics(density);
  const doc = new PdfDocBuilder(style, fontStyle);
  const accentRgb = hexToRgb(style.accent);
  const secondaryRgb = hexToRgb(style.secondary);
  const textRgb = hexToRgb(style.text);
  const mutedRgb = hexToRgb(style.muted);
  const isDarkPage = style.layout === 'dark-noir';
  const isDarkSidebar = style.layout === 'dark-sidebar' || isDarkPage;

  const contact = safeResume.contact || {};
  const name = contact.name || 'Tailored Resume';
  const targetRole = safeResume.targetRole || contact.title || '';
  const contactItems = buildContactItems(contact);
  const contactLine = contactItems.join('  |  ');

  const sectionOrder = Array.isArray(safeResume.sectionOrder) && safeResume.sectionOrder.length > 0
    ? safeResume.sectionOrder
    : DEFAULT_ORDER;

  const isTwoCol = ['dark-sidebar', 'left-sidebar', 'right-sidebar', 'banner-two-col', 'diagonal-split', 'swiss-grid'].includes(style.layout);

  if (isTwoCol) {
    const sidebarOnRight = style.layout === 'right-sidebar';
    const sidebarW = 192;
    const sidebarPad = 20;
    const mainW = doc.pageW - sidebarW - metrics.margin - 18;
    const sidebarX = sidebarOnRight ? doc.pageW - sidebarW + sidebarPad : sidebarPad;
    const sidebarInnerW = sidebarW - sidebarPad * 2;
    const mainX = sidebarOnRight ? metrics.margin : sidebarW + 20;

    let headerBottomY = doc.pageH - metrics.margin;

    if (style.layout === 'banner-two-col' || style.layout === 'diagonal-split') {
      const bannerH = 92;
      doc.rect(0, doc.pageH - bannerH, doc.pageW, bannerH, accentRgb);
      doc.text(name, metrics.margin, doc.pageH - 38, 22, [1, 1, 1], 'bold');
      if (targetRole) {
        doc.text(targetRole, metrics.margin, doc.pageH - 56, 11, [0.92, 0.95, 1], 'regular');
      }
      const wrappedContact = wrapText(contactLine, doc.pageW - metrics.margin * 2, metrics.smallSize, false);
      let cy = doc.pageH - 72;
      for (const cl of wrappedContact.slice(0, 2)) {
        doc.text(cl, metrics.margin, cy, metrics.smallSize, [0.9, 0.94, 0.98], 'regular');
        cy -= 11;
      }
      headerBottomY = doc.pageH - bannerH - 22;
    } else {
      // Name in sidebar or main header
      const sideTextRgb = isDarkSidebar ? [0.96, 0.97, 0.99] : textRgb;
      const sideMutedRgb = isDarkSidebar ? [0.78, 0.83, 0.90] : mutedRgb;
      let sy = doc.pageH - metrics.margin;
      const nameLines = wrapText(name, sidebarInnerW, 18, true);
      for (const nl of nameLines) {
        doc.text(nl, sidebarX, sy, 18, sideTextRgb, 'bold');
        sy -= 21;
      }
      if (targetRole) {
        const roleLines = wrapText(targetRole, sidebarInnerW, 10, false);
        for (const rl of roleLines) {
          doc.text(rl, sidebarX, sy, 10, isDarkSidebar ? [0.85, 0.90, 0.96] : accentRgb, 'regular');
          sy -= 13;
        }
      }
      sy -= 8;
      doc.line(sidebarX, sy, sidebarX + sidebarInnerW, sy, isDarkSidebar ? [0.35, 0.42, 0.52] : accentRgb, 0.8);
      sy -= 14;
      for (const item of contactItems) {
        const lines = wrapText(item, sidebarInnerW, metrics.smallSize, false);
        for (const l of lines) {
          doc.text(l, sidebarX, sy, metrics.smallSize, sideMutedRgb, 'regular');
          sy -= metrics.lineHeight - 1;
        }
      }
      sy -= metrics.sectionGap;

      const sidebarSet = new Set(style.sidebarSections || ['skills', 'education', 'certifications']);
      const sideCol = {
        x: sidebarX,
        w: sidebarInnerW,
        y: sy,
        onPageOverflow: () => {
          doc.newPage();
          sideCol.y = doc.pageH - metrics.margin;
        },
      };
      for (const sec of sectionOrder) {
        if (sidebarSet.has(sec)) {
          renderSectionContent(doc, sec, safeResume, sideCol, metrics, isDarkSidebar ? [0.85, 0.90, 0.96] : accentRgb, sideTextRgb, sideMutedRgb, isDarkSidebar);
        }
      }

      // Main column starts at page 1 top
      const mainCol = {
        x: mainX,
        w: mainW,
        y: doc.pageH - metrics.margin,
        onPageOverflow: () => {
          if (doc.pages.length > 1 && mainCol.pageIdx + 1 < doc.pages.length) {
            mainCol.pageIdx += 1;
            doc.currentOps = doc.pages[mainCol.pageIdx];
          } else {
            doc.newPage();
            mainCol.pageIdx = doc.pages.length - 1;
          }
          mainCol.y = doc.pageH - metrics.margin;
        },
        pageIdx: 0,
      };
      doc.currentOps = doc.pages[0];
      for (const sec of sectionOrder) {
        if (!sidebarSet.has(sec)) {
          renderSectionContent(doc, sec, safeResume, mainCol, metrics, accentRgb, textRgb, mutedRgb, isDarkPage);
        }
      }
      return doc.buildBytes();
    }

    // Banner-two-col & diagonal-split
    const sidebarSet = new Set(style.sidebarSections || ['skills', 'education', 'certifications']);
    const sideCol = {
      x: sidebarX,
      w: sidebarInnerW,
      y: headerBottomY,
      onPageOverflow: () => {
        doc.newPage();
        sideCol.y = doc.pageH - metrics.margin;
      },
    };
    for (const sec of sectionOrder) {
      if (sidebarSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, sideCol, metrics, accentRgb, textRgb, mutedRgb, isDarkPage);
      }
    }
    const mainCol = {
      x: mainX,
      w: mainW,
      y: headerBottomY,
      pageIdx: 0,
      onPageOverflow: () => {
        if (mainCol.pageIdx + 1 < doc.pages.length) {
          mainCol.pageIdx += 1;
          doc.currentOps = doc.pages[mainCol.pageIdx];
        } else {
          doc.newPage();
          mainCol.pageIdx = doc.pages.length - 1;
        }
        mainCol.y = doc.pageH - metrics.margin;
      },
    };
    doc.currentOps = doc.pages[0];
    for (const sec of sectionOrder) {
      if (!sidebarSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, mainCol, metrics, accentRgb, textRgb, mutedRgb, isDarkPage);
      }
    }
    return doc.buildBytes();
  }

  // Single-column / Ribbon / Dark-noir
  const contentW = doc.pageW - metrics.margin * 2;
  let y = doc.pageH - metrics.margin;

  if (style.layout === 'ribbon-single') {
    doc.rect(0, doc.pageH - 10, doc.pageW, 10, accentRgb);
    doc.rect(metrics.margin - 10, doc.pageH - 76, 4, 52, accentRgb);
  } else if (style.layout === 'dark-noir') {
    doc.rect(0, doc.pageH - 6, doc.pageW, 6, accentRgb);
  }

  const headerTextRgb = isDarkPage ? [0.97, 0.98, 1] : textRgb;
  const headerMutedRgb = isDarkPage ? [0.75, 0.80, 0.88] : mutedRgb;

  doc.text(name, metrics.margin, y, 21, headerTextRgb, 'bold');
  y -= 20;
  if (targetRole) {
    doc.text(targetRole, metrics.margin, y, 10.5, isDarkPage ? accentRgb : secondaryRgb, 'bold');
    y -= 14;
  }
  const contactLines = wrapText(contactLine, contentW, metrics.smallSize, false);
  for (const cl of contactLines) {
    doc.text(cl, metrics.margin, y, metrics.smallSize, headerMutedRgb, 'regular');
    y -= metrics.lineHeight - 1;
  }
  y -= 4;
  doc.line(metrics.margin, y, doc.pageW - metrics.margin, y, accentRgb, 1.2);
  y -= metrics.sectionGap + 2;

  const col = {
    x: metrics.margin,
    w: contentW,
    y,
    onPageOverflow: () => {
      doc.newPage();
      col.y = doc.pageH - metrics.margin;
    },
  };

  for (const sec of sectionOrder) {
    renderSectionContent(doc, sec, safeResume, col, metrics, accentRgb, textRgb, mutedRgb, isDarkPage);
  }

  return doc.buildBytes();
}
