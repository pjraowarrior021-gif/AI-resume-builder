import fs from 'node:fs';

const TEMPLATE_STYLES = JSON.parse(
  fs.readFileSync(new URL('./templates.json', import.meta.url), 'utf8'),
);

const DEFAULT_ORDER = [
  'summary',
  'experience',
  'projects',
  'education',
  'skills',
  'certifications',
  'achievements',
  'customSections',
];

function hexToRgb(hex) {
  const clean = String(hex || '#1E3A8A').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function isDarkHex(hex) {
  const [r, g, b] = hexToRgb(hex);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.42;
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
    return { margin: 36, bodySize: 9.2, smallSize: 8.3, headingSize: 10.2, lineHeight: 12.2, sectionGap: 10, itemGap: 6 };
  }
  if (density === 'airy') {
    return { margin: 46, bodySize: 10.2, smallSize: 9.0, headingSize: 11.2, lineHeight: 14.2, sectionGap: 15, itemGap: 9 };
  }
  return { margin: 40, bodySize: 9.6, smallSize: 8.5, headingSize: 10.8, lineHeight: 13.2, sectionGap: 12, itemGap: 7.5 };
}

class PdfDocBuilder {
  constructor(style, fontStyle) {
    this.pageW = 612;
    this.pageH = 792;
    this.style = style;
    this.isSerif = fontStyle === 'editorial' || fontStyle === 'classic';
    this.pages = [];
    this.currentOps = [];
    this.images = [];
    this.newPage();
  }

  addJpegImage(dataUrl) {
    if (typeof dataUrl !== 'string') return null;
    const match = dataUrl.match(/^data:image\/jpe?g;base64,(.+)$/i);
    if (!match) return null;
    const bytes = Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0));
    // Parse SOF0/SOF2 dimensions
    let w = 256;
    let h = 256;
    let i = 2;
    while (i + 8 < bytes.length) {
      if (bytes[i] !== 0xff) {
        i += 1;
        continue;
      }
      const marker = bytes[i + 1];
      if (marker === 0xc0 || marker === 0xc2) {
        h = (bytes[i + 5] << 8) | bytes[i + 6];
        w = (bytes[i + 7] << 8) | bytes[i + 8];
        break;
      }
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
        i += 2;
      } else {
        const segLen = (bytes[i + 2] << 8) | bytes[i + 3];
        i += 2 + Math.max(2, segLen);
      }
    }
    const name = `/Im${this.images.length + 1}`;
    this.images.push({ name, bytes, width: w, height: h });
    return name;
  }

  drawImageInCircleOrBox(imgName, cx, cy, r, isCircle, strokeRgb) {
    const x = (cx - r).toFixed(2);
    const y = (cy - r).toFixed(2);
    const d = (r * 2).toFixed(2);
    const k = 0.5522847498 * r;
    const clipOps = isCircle
      ? [
          `${(cx + r).toFixed(2)} ${cy.toFixed(2)} m`,
          `${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c`,
          `${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c`,
          `${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c`,
          `${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c W n`,
        ].join(' ')
      : `${x} ${y} ${d} ${d} re W n`;
    this.currentOps.push(`q ${clipOps} ${d} 0 0 ${d} ${x} ${y} cm ${imgName} Do Q`);
    if (isCircle) {
      this.currentOps.push(`1.50 w ${rgbStroke(strokeRgb)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} m ${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c ${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c ${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c ${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c S`);
    } else {
      this.currentOps.push(`1.50 w ${rgbStroke(strokeRgb)} ${x} ${y} ${d} ${d} re S`);
    }
  }

  newPage() {
    if (this.currentOps.length > 0 || this.pages.length === 0) {
      this.currentOps = [];
      this.pages.push(this.currentOps);
      this.paintPageBackdrop();
    }
  }

  paintPageBackdrop() {
    if (this.style.layout === 'dark-noir') {
      this.rect(0, 0, this.pageW, this.pageH, hexToRgb('#0D0D12'));
    }
    if (['dark-sidebar', 'left-sidebar', 'diagonal-split'].includes(this.style.layout)) {
      this.rect(0, 0, 194, this.pageH, hexToRgb(this.style.sidebar));
    } else if (this.style.layout === 'right-sidebar') {
      this.rect(this.pageW - 194, 0, 194, this.pageH, hexToRgb(this.style.sidebar));
    }
  }

  rect(x, y, w, h, rgb) {
    this.currentOps.push(`${rgbFill(rgb)} ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  }

  rectStroke(x, y, w, h, fillRgb, strokeRgb, width = 1.2) {
    this.currentOps.push(`${width.toFixed(2)} w ${rgbFill(fillRgb)} ${rgbStroke(strokeRgb)} ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B`);
  }

  circle(cx, cy, r, fillRgb, strokeRgb = null, width = 1.2) {
    const k = 0.5522847498 * r;
    const ops = [
      `${rgbFill(fillRgb)}`,
      strokeRgb ? `${width.toFixed(2)} w ${rgbStroke(strokeRgb)}` : '',
      `${(cx + r).toFixed(2)} ${cy.toFixed(2)} m`,
      `${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c`,
      `${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c`,
      `${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c`,
      `${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c`,
      strokeRgb ? 'B' : 'f',
    ].filter(Boolean);
    this.currentOps.push(ops.join(' '));
  }

  line(x1, y1, x2, y2, rgb, width = 0.85) {
    this.currentOps.push(`${width.toFixed(2)} w ${rgbStroke(rgb)} ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  }

  text(str, x, y, size, rgb, variant = 'regular') {
    const clean = sanitizePdfText(str);
    if (!clean) return;
    let fontRef = '/F1';
    if (variant === 'bold') fontRef = this.isSerif ? '/F4' : '/F2';
    else if (variant === 'italic') fontRef = '/F3';
    else if (variant === 'sans-bold') fontRef = '/F2';
    else if (variant === 'sans') fontRef = '/F1';
    this.currentOps.push(`BT ${fontRef} ${size.toFixed(2)} Tf ${rgbFill(rgb)} ${x.toFixed(2)} ${y.toFixed(2)} Td (${clean}) Tj ET`);
  }

  buildBytes() {
    const objs = [];
    const pageObjNums = [];

    objs.push('1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj');
    objs.push('');
    objs.push('3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj');
    objs.push('4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >> endobj');
    objs.push('5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >> endobj');
    objs.push('6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >> endobj');
    objs.push('7 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >> endobj');

    const fontMap = '<< /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R /F5 7 0 R >>';
    let nextObj = 8;

    const imageObjEntries = [];
    for (const img of this.images) {
      const objNum = nextObj++;
      imageObjEntries.push({ ...img, objNum });
    }
    const xObjectDict = imageObjEntries.length
      ? ` /XObject << ${imageObjEntries.map((im) => `${im.name} ${im.objNum} 0 R`).join(' ')} >>`
      : '';

    for (const ops of this.pages) {
      const pageNum = nextObj++;
      const contentNum = nextObj++;
      pageObjNums.push(pageNum);
      const stream = ops.join('\n');
      objs.push(`${pageNum} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.pageW} ${this.pageH}] /Contents ${contentNum} 0 R /Resources << /Font ${fontMap}${xObjectDict} >> >> endobj`);
      objs.push(`${contentNum} 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`);
    }

    const kids = pageObjNums.map((n) => `${n} 0 R`).join(' ');
    objs[1] = `2 0 obj << /Type /Pages /Kids [${kids}] /Count ${pageObjNums.length} >> endobj`;

    const enc = new TextEncoder();
    const parts = [enc.encode('%PDF-1.4\n')];
    let byteLen = parts[0].length;
    const offsets = [0];

    const pushAscii = (str) => {
      const b = enc.encode(str);
      parts.push(b);
      byteLen += b.length;
    };

    // Emit objects 1..7
    for (let i = 0; i < 7; i += 1) {
      offsets.push(byteLen);
      pushAscii(`${objs[i]}\n`);
    }
    // Emit image XObjects (objs 8..)
    for (const im of imageObjEntries) {
      offsets.push(byteLen);
      pushAscii(`${im.objNum} 0 obj << /Type /XObject /Subtype /Image /Width ${im.width} /Height ${im.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >> stream\n`);
      parts.push(im.bytes);
      byteLen += im.bytes.length;
      pushAscii('\nendstream endobj\n');
    }
    // Emit remaining page & content objects
    for (let i = 7; i < objs.length; i += 1) {
      offsets.push(byteLen);
      pushAscii(`${objs[i]}\n`);
    }

    const xrefPos = byteLen;
    let trailer = `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i += 1) {
      trailer += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    trailer += `trailer << /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
    pushAscii(trailer);

    const out = new Uint8Array(byteLen);
    let pos = 0;
    for (const p of parts) {
      out.set(p, pos);
      pos += p.length;
    }
    return out;
  }
}

function getInitials(name) {
  const parts = String(name || 'AR').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function drawMonogram(doc, cx, cy, r, initials, photoStyle, accentRgb, isDarkBg, avatarDataUrl = null) {
  if (photoStyle === 'none' && !avatarDataUrl) return;
  const strokeRgb = isDarkBg ? [0.75, 0.85, 0.90] : [1, 1, 1];
  if (avatarDataUrl) {
    const imgName = doc.addJpegImage(avatarDataUrl);
    if (imgName) {
      doc.drawImageInCircleOrBox(imgName, cx, cy, r, photoStyle === 'circle', strokeRgb);
      return;
    }
  }
  const fillRgb = isDarkBg ? [Math.min(1, accentRgb[0] + 0.08), Math.min(1, accentRgb[1] + 0.08), Math.min(1, accentRgb[2] + 0.08)] : accentRgb;
  if (photoStyle === 'circle') {
    doc.circle(cx, cy, r, fillRgb, strokeRgb, 1.5);
  } else {
    doc.rectStroke(cx - r, cy - r, r * 2, r * 2, fillRgb, strokeRgb, 1.5);
  }
  const fontSize = 17;
  const w = estimateTextWidth(initials, fontSize, true);
  doc.text(initials, cx - w / 2, cy - 6, fontSize, [1, 1, 1], 'sans-bold');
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
  }
  return items;
}

function renderSectionHeader(doc, title, x, y, width, metrics, accentRgb, isDarkBg) {
  const headerRgb = isDarkBg ? [0.95, 0.97, 0.99] : accentRgb;
  doc.text(title.toUpperCase(), x, y, metrics.headingSize, headerRgb, 'sans-bold');
  const ruleY = y - 4.5;
  doc.line(x, ruleY, x + width, ruleY, isDarkBg ? [0.35, 0.50, 0.56] : accentRgb, 0.95);
  return y - (metrics.lineHeight + 5);
}

function renderSectionContent(doc, sectionKey, resume, col, metrics, style, accentRgb, textRgb, mutedRgb, isDarkCol) {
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
    const lines = wrapText(text, width - indent, size, variant === 'bold' || variant === 'sans-bold');
    for (const line of lines) {
      ensureSpace(metrics.lineHeight);
      doc.text(line, x + indent, col.y, size, rgb, variant);
      col.y -= metrics.lineHeight;
    }
  };

  if (sectionKey === 'summary' && resume.summary && String(resume.summary).trim()) {
    ensureSpace(metrics.lineHeight * 3);
    col.y = renderSectionHeader(doc, 'Summary', col.x, col.y, col.w, metrics, accentRgb, isDarkCol);
    drawWrapped(resume.summary, col.x, col.w, metrics.bodySize, textRgb);
    col.y -= metrics.sectionGap;
    return;
  }

  if (sectionKey === 'experience' && Array.isArray(resume.experience) && resume.experience.length > 0) {
    ensureSpace(metrics.lineHeight * 4);
    col.y = renderSectionHeader(doc, 'Experience', col.x, col.y, col.w, metrics, accentRgb, isDarkCol);
    const useTimeline = style.timelineStyle === 'dots' && !col.isSidebar;
    const contentOffset = useTimeline ? 14 : 0;

    for (const exp of resume.experience) {
      ensureSpace(metrics.lineHeight * 3);
      const startY = col.y;
      const role = exp.role || exp.title || '';
      const companyLine = [exp.company, exp.location].filter(Boolean).join(', ');
      const dateStr = [exp.startDate || exp.start_date, exp.endDate || exp.end_date].filter(Boolean).join(' - ') || exp.dates || '';
      const headerLeft = [role, companyLine].filter(Boolean).join(', ');

      if (useTimeline) {
        doc.circle(col.x + 4, col.y + 3, 3.2, accentRgb);
      }

      drawWrapped(headerLeft, col.x + contentOffset, col.w - contentOffset, metrics.bodySize, textRgb, 'sans-bold');
      if (dateStr) {
        ensureSpace(metrics.lineHeight);
        doc.text(dateStr, col.x + contentOffset, col.y, metrics.smallSize, mutedRgb, 'italic');
        col.y -= metrics.lineHeight;
      }

      const bullets = Array.isArray(exp.bullets) ? exp.bullets : [];
      for (const b of bullets) {
        if (!String(b || '').trim()) continue;
        const lines = wrapText(b, col.w - contentOffset - 13, metrics.bodySize, false);
        lines.forEach((line, idx) => {
          ensureSpace(metrics.lineHeight);
          if (idx === 0) doc.text('*', col.x + contentOffset + 2, col.y, metrics.bodySize, accentRgb, 'sans-bold');
          doc.text(line, col.x + contentOffset + 11, col.y, metrics.bodySize, textRgb, 'regular');
          col.y -= metrics.lineHeight;
        });
      }
      if (useTimeline && startY > col.y) {
        doc.line(col.x + 4, startY - 1, col.x + 4, col.y + 4, accentRgb, 1.1);
      }
      col.y -= metrics.itemGap;
    }
    col.y -= metrics.sectionGap - metrics.itemGap;
    return;
  }

  if (sectionKey === 'projects' && Array.isArray(resume.projects) && resume.projects.length > 0) {
    ensureSpace(metrics.lineHeight * 4);
    col.y = renderSectionHeader(doc, 'Projects', col.x, col.y, col.w, metrics, accentRgb, isDarkCol);
    for (const proj of resume.projects) {
      ensureSpace(metrics.lineHeight * 2.5);
      const tech = Array.isArray(proj.techStack)
        ? proj.techStack.join(', ')
        : Array.isArray(proj.technologies)
          ? proj.technologies.join(', ')
          : '';
      const titleLine = tech ? `${proj.name || proj.title} (${tech})` : (proj.name || proj.title || '');
      drawWrapped(titleLine, col.x, col.w, metrics.bodySize, textRgb, 'sans-bold');
      if (proj.link) {
        drawWrapped(proj.link, col.x, col.w, metrics.smallSize, mutedRgb);
      }
      const bullets = Array.isArray(proj.bullets) ? proj.bullets : [];
      for (const b of bullets) {
        if (!String(b || '').trim()) continue;
        const lines = wrapText(b, col.w - 13, metrics.bodySize, false);
        lines.forEach((line, idx) => {
          ensureSpace(metrics.lineHeight);
          if (idx === 0) doc.text('*', col.x + 2, col.y, metrics.bodySize, accentRgb, 'sans-bold');
          doc.text(line, col.x + 11, col.y, metrics.bodySize, textRgb, 'regular');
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
    col.y = renderSectionHeader(doc, 'Education', col.x, col.y, col.w, metrics, accentRgb, isDarkCol);
    for (const edu of resume.education) {
      ensureSpace(metrics.lineHeight * 2);
      const line = [edu.degree, edu.institution || edu.school].filter(Boolean).join(', ');
      const dateStr = [edu.year || edu.graduationDate || edu.dates, edu.details].filter(Boolean).join(' | ');
      drawWrapped(line, col.x, col.w, metrics.bodySize, textRgb, 'sans-bold');
      if (dateStr) {
        drawWrapped(dateStr, col.x, col.w, metrics.smallSize, mutedRgb);
      }
      col.y -= metrics.itemGap * 0.6;
    }
    col.y -= metrics.sectionGap;
    return;
  }

  if (sectionKey === 'skills') {
    const categories = Array.isArray(resume.skills?.categories) ? resume.skills.categories : null;
    const allItems = categories
      ? categories.flatMap((c) => (Array.isArray(c.items) ? c.items : [])).filter(Boolean)
      : Array.isArray(resume.skills)
        ? resume.skills.map((s) => (typeof s === 'string' ? s : s?.name || '')).filter(Boolean)
        : [];
    if (allItems.length === 0) return;

    ensureSpace(metrics.lineHeight * 3);
    col.y = renderSectionHeader(doc, 'Skills', col.x, col.y, col.w, metrics, accentRgb, isDarkCol);

    if (style.skillStyle === 'bars' && col.isSidebar) {
      const barRgb = isDarkCol ? [0.06, 0.62, 0.56] : accentRgb;
      const trackRgb = isDarkCol ? [0.78, 0.88, 0.90] : [0.88, 0.90, 0.94];
      allItems.slice(0, 10).forEach((skill, idx) => {
        ensureSpace(20);
        doc.text(skill, col.x, col.y, metrics.smallSize, textRgb, 'sans-bold');
        const barY = col.y - 6;
        const pct = Math.max(0.62, 0.94 - idx * 0.04);
        doc.rect(col.x, barY, col.w, 3.8, trackRgb);
        doc.rect(col.x, barY, col.w * pct, 3.8, barRgb);
        col.y -= 17;
      });
    } else if (categories && categories.length > 0) {
      for (const cat of categories) {
        const items = Array.isArray(cat.items) ? cat.items.filter(Boolean).join(', ') : '';
        if (!items) continue;
        drawWrapped(cat.name ? `${cat.name}: ${items}` : items, col.x, col.w, metrics.bodySize, textRgb);
      }
    } else {
      drawWrapped(allItems.join('  |  '), col.x, col.w, metrics.bodySize, textRgb);
    }
    col.y -= metrics.sectionGap;
    return;
  }

  if (sectionKey === 'certifications' && Array.isArray(resume.certifications) && resume.certifications.length > 0) {
    ensureSpace(metrics.lineHeight * 3);
    col.y = renderSectionHeader(doc, 'Certifications', col.x, col.y, col.w, metrics, accentRgb, isDarkCol);
    for (const cert of resume.certifications) {
      const label = typeof cert === 'string' ? cert : [cert.name, cert.issuer, cert.date].filter(Boolean).join(' - ');
      if (!label) continue;
      const lines = wrapText(label, col.w - 13, metrics.bodySize, false);
      lines.forEach((line, idx) => {
        ensureSpace(metrics.lineHeight);
        if (idx === 0) doc.text('*', col.x + 2, col.y, metrics.bodySize, accentRgb, 'sans-bold');
        doc.text(line, col.x + 11, col.y, metrics.bodySize, textRgb, 'regular');
        col.y -= metrics.lineHeight;
      });
    }
    col.y -= metrics.sectionGap;
    return;
  }

  if (sectionKey === 'achievements' && Array.isArray(resume.achievements) && resume.achievements.length > 0) {
    ensureSpace(metrics.lineHeight * 3);
    col.y = renderSectionHeader(doc, 'Achievements', col.x, col.y, col.w, metrics, accentRgb, isDarkCol);
    for (const ach of resume.achievements) {
      const label = typeof ach === 'string' ? ach : ach?.title || '';
      if (!label) continue;
      const lines = wrapText(label, col.w - 13, metrics.bodySize, false);
      lines.forEach((line, idx) => {
        ensureSpace(metrics.lineHeight);
        if (idx === 0) doc.text('*', col.x + 2, col.y, metrics.bodySize, accentRgb, 'sans-bold');
        doc.text(line, col.x + 11, col.y, metrics.bodySize, textRgb, 'regular');
        col.y -= metrics.lineHeight;
      });
    }
    col.y -= metrics.sectionGap;
  }
}

export function buildResumePdf(resume, template = 'executive', density = 'balanced', fontStyle = 'editorial') {
  const safeResume = resume && typeof resume === 'object' ? resume : {};
  const style = TEMPLATE_STYLES[template] || TEMPLATE_STYLES['meridian-exec'] || {
    accent: '#1D4ED8',
    secondary: '#DBEAFE',
    sidebar: '#FFFFFF',
    layout: 'single-column',
    photoStyle: 'none',
    skillStyle: 'pills',
    timelineStyle: 'clean',
    defaultOrder: DEFAULT_ORDER,
    sidebarSections: [],
  };

  const metrics = getDensityMetrics(density);
  const doc = new PdfDocBuilder(style, fontStyle);
  const accentRgb = hexToRgb(style.accent);
  const isDarkPage = style.layout === 'dark-noir';
  const textRgb = isDarkPage ? [0.95, 0.97, 0.99] : [0.09, 0.11, 0.15];
  const mutedRgb = isDarkPage ? [0.70, 0.76, 0.84] : [0.33, 0.38, 0.45];

  const contact = safeResume.contact || {};
  const name = contact.name || 'Tailored Resume';
  const avatarImg = (Array.isArray(safeResume.images) ? safeResume.images : []).find(
    (img) => img && img.placement === 'header_avatar' && img.dataUrl,
  );
  const avatarDataUrl = avatarImg ? avatarImg.dataUrl : null;
  const contactItems = buildContactItems(contact);
  const sectionOrder = Array.isArray(safeResume.sectionOrder) && safeResume.sectionOrder.length > 0
    ? safeResume.sectionOrder
    : (style.defaultOrder || DEFAULT_ORDER);

  const isSidebarLayout = ['dark-sidebar', 'left-sidebar', 'right-sidebar', 'diagonal-split'].includes(style.layout);
  const isBannerLayout = style.layout === 'banner-two-col';

  if (isSidebarLayout) {
    const sidebarOnRight = style.layout === 'right-sidebar';
    const sidebarW = 194;
    const sidebarPad = 20;
    const sidebarX = sidebarOnRight ? doc.pageW - sidebarW + sidebarPad : sidebarPad;
    const sidebarInnerW = sidebarW - sidebarPad * 2;
    const mainX = sidebarOnRight ? metrics.margin : sidebarW + 24;
    const mainW = doc.pageW - sidebarW - metrics.margin - 24;

    const darkSidebar = isDarkHex(style.sidebar);
    const sideTextRgb = darkSidebar ? [0.95, 0.97, 0.99] : [0.09, 0.11, 0.15];
    const sideMutedRgb = darkSidebar ? [0.78, 0.85, 0.89] : [0.33, 0.38, 0.45];
    const sideAccentRgb = darkSidebar ? [0.82, 0.92, 0.94] : accentRgb;

    let sy = doc.pageH - 36;
    if ((style.photoStyle && style.photoStyle !== 'none') || avatarDataUrl) {
      drawMonogram(doc, sidebarX + sidebarInnerW / 2, sy - 26, 28, getInitials(name), style.photoStyle, accentRgb, darkSidebar, avatarDataUrl);
      sy -= 74;
    }

    sy = renderSectionHeader(doc, 'Contact', sidebarX, sy, sidebarInnerW, metrics, sideAccentRgb, darkSidebar);
    for (const item of contactItems) {
      const lines = wrapText(item, sidebarInnerW, metrics.smallSize, false);
      for (const l of lines) {
        doc.text(l, sidebarX, sy, metrics.smallSize, sideTextRgb, 'regular');
        sy -= metrics.lineHeight - 1;
      }
    }
    sy -= metrics.sectionGap;

    const sidebarSet = new Set(style.sidebarSections || ['education', 'skills', 'certifications']);
    const sideCol = {
      x: sidebarX,
      w: sidebarInnerW,
      y: sy,
      isSidebar: true,
      onPageOverflow: () => {
        doc.newPage();
        sideCol.y = doc.pageH - metrics.margin;
      },
    };
    for (const sec of sectionOrder) {
      if (sidebarSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, sideCol, metrics, style, sideAccentRgb, sideTextRgb, sideMutedRgb, darkSidebar);
      }
    }

    doc.currentOps = doc.pages[0];
    let my = doc.pageH - 40;
    doc.text(name, mainX, my, 24, accentRgb, 'bold');
    my -= 14;
    doc.line(mainX, my, mainX + mainW, my, accentRgb, 1.5);
    my -= 20;

    const mainCol = {
      x: mainX,
      w: mainW,
      y: my,
      pageIdx: 0,
      isSidebar: false,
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
    for (const sec of sectionOrder) {
      if (!sidebarSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, mainCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
      }
    }
    return doc.buildBytes();
  }

  if (isBannerLayout) {
    const bannerH = 92;
    doc.rect(0, doc.pageH - bannerH, doc.pageW, bannerH, hexToRgb(style.sidebar || style.accent));
    if ((style.photoStyle && style.photoStyle !== 'none') || avatarDataUrl) {
      drawMonogram(doc, metrics.margin + 26, doc.pageH - 46, 24, getInitials(name), style.photoStyle, accentRgb, true, avatarDataUrl);
    }
    const textStartX = style.photoStyle !== 'none' ? metrics.margin + 66 : metrics.margin;
    doc.text(name, textStartX, doc.pageH - 42, 22, [1, 1, 1], 'bold');
    const cLines = wrapText(contactItems.join('  |  '), doc.pageW - textStartX - metrics.margin, metrics.smallSize, false);
    let cy = doc.pageH - 60;
    for (const cl of cLines.slice(0, 2)) {
      doc.text(cl, textStartX, cy, metrics.smallSize, [0.92, 0.96, 0.99], 'regular');
      cy -= 11;
    }

    const sidebarSet = new Set(style.sidebarSections || ['skills', 'education', 'certifications']);
    const startY = doc.pageH - bannerH - 22;
    const leftW = 175;
    const rightX = metrics.margin + leftW + 22;
    const rightW = doc.pageW - rightX - metrics.margin;

    const sideCol = { x: metrics.margin, w: leftW, y: startY, isSidebar: true };
    for (const sec of sectionOrder) {
      if (sidebarSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, sideCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
      }
    }
    doc.currentOps = doc.pages[0];
    const mainCol = {
      x: rightX,
      w: rightW,
      y: startY,
      pageIdx: 0,
      isSidebar: false,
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
    for (const sec of sectionOrder) {
      if (!sidebarSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, mainCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
      }
    }
    return doc.buildBytes();
  }

  // Single-column / Ribbon / Swiss-grid / Dark-noir
  const contentW = doc.pageW - metrics.margin * 2;
  let y = doc.pageH - metrics.margin;

  if (style.layout === 'ribbon-single') {
    doc.rect(0, doc.pageH - 12, doc.pageW, 12, accentRgb);
    doc.rect(metrics.margin - 10, doc.pageH - 72, 4, 48, accentRgb);
  } else if (isDarkPage) {
    doc.rect(0, doc.pageH - 8, doc.pageW, 8, accentRgb);
  }

  doc.text(name, metrics.margin, y, 22, isDarkPage ? [0.97, 0.98, 1] : accentRgb, 'bold');
  y -= 18;
  const contactLines = wrapText(contactItems.join('  |  '), contentW, metrics.smallSize, false);
  for (const cl of contactLines) {
    doc.text(cl, metrics.margin, y, metrics.smallSize, mutedRgb, 'regular');
    y -= metrics.lineHeight - 1;
  }
  y -= 4;
  doc.line(metrics.margin, y, doc.pageW - metrics.margin, y, accentRgb, 1.2);
  y -= metrics.sectionGap + 2;

  const col = {
    x: metrics.margin,
    w: contentW,
    y,
    isSidebar: false,
    onPageOverflow: () => {
      doc.newPage();
      col.y = doc.pageH - metrics.margin;
    },
  };

  for (const sec of sectionOrder) {
    renderSectionContent(doc, sec, safeResume, col, metrics, style, accentRgb, textRgb, mutedRgb, isDarkPage);
  }

  return doc.buildBytes();
}
