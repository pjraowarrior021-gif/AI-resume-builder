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
    .replace(/\u00B7/g, '|')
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

function getDensityMetrics(density, typography = {}) {
  const base = density === 'compact'
    ? { margin: 36, bodySize: 9.1, smallSize: 8.2, headingSize: 10.0, lineHeight: 12.0, sectionGap: 10, itemGap: 5.5 }
    : density === 'airy'
      ? { margin: 46, bodySize: 10.1, smallSize: 8.9, headingSize: 11.0, lineHeight: 14.0, sectionGap: 14, itemGap: 8.5 }
      : { margin: 40, bodySize: 9.5, smallSize: 8.4, headingSize: 10.6, lineHeight: 13.0, sectionGap: 12, itemGap: 7 };

  const margin = Number(typography?.marginPt) >= 24 && Number(typography?.marginPt) <= 64 ? Number(typography.marginPt) : base.margin;
  const bodySize = Number(typography?.fontSizePt) >= 8 && Number(typography?.fontSizePt) <= 13 ? Number(typography.fontSizePt) : base.bodySize;
  const lineHeightRatio = Number(typography?.lineHeight) >= 1.15 && Number(typography?.lineHeight) <= 1.8 ? Number(typography.lineHeight) : (base.lineHeight / base.bodySize);
  return {
    ...base,
    margin,
    bodySize,
    smallSize: Math.max(7.2, bodySize - 1.1),
    headingSize: bodySize + 1.1,
    lineHeight: Number((bodySize * lineHeightRatio).toFixed(2)),
  };
}

class PdfDocBuilder {
  constructor(style, fontStyle, paperSize = 'letter') {
    const isA4 = paperSize === 'a4';
    this.pageW = isA4 ? 595.28 : 612;
    this.pageH = isA4 ? 841.89 : 792;
    this.style = style;
    this.fontStyle = fontStyle;
    this.isSerif = fontStyle === 'editorial' || fontStyle === 'classic';
    this.isAllSerif = fontStyle === 'classic';
    this.pages = [];
    this.currentOps = [];
    this.images = [];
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
    if (this.style.layout === 'dark-noir') {
      this.rect(0, 0, this.pageW, this.pageH, hexToRgb(this.style.sidebar || '#0D1117'));
    } else if (this.style.paperTint) {
      this.rect(0, 0, this.pageW, this.pageH, hexToRgb(this.style.paperTint));
    }

    if (['dark-sidebar', 'left-sidebar', 'diagonal-split'].includes(this.style.layout)) {
      this.rect(0, 0, 194, this.pageH, hexToRgb(this.style.sidebar));
      if (this.style.layout === 'diagonal-split') {
        const accentRgb = hexToRgb(this.style.accent);
        this.currentOps.push(
          `${rgbFill(accentRgb)} 0 ${this.pageH.toFixed(2)} m 54 ${this.pageH.toFixed(2)} l 0 ${(this.pageH - 54).toFixed(2)} l h f`,
        );
      }
    } else if (this.style.layout === 'right-sidebar') {
      this.rect(this.pageW - 194, 0, 194, this.pageH, hexToRgb(this.style.sidebar));
    }
  }

  rect(x, y, w, h, rgb) {
    this.currentOps.push(`${rgbFill(rgb)} ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  }

  rectStroke(x, y, w, h, fillRgb, strokeRgb, width = 1.0) {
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
    let fontRef = this.isAllSerif ? '/F5' : '/F1';
    if (variant === 'bold') fontRef = this.isSerif ? '/F4' : '/F2';
    else if (variant === 'italic') fontRef = '/F3';
    else if (variant === 'sans-bold') fontRef = this.isAllSerif ? '/F4' : '/F2';
    else if (variant === 'sans') fontRef = '/F1';
    this.currentOps.push(`BT ${fontRef} ${size.toFixed(2)} Tf ${rgbFill(rgb)} ${x.toFixed(2)} ${y.toFixed(2)} Td (${clean}) Tj ET`);
  }

  addJpegImage(dataUrl) {
    if (typeof dataUrl !== 'string') return null;
    const match = dataUrl.match(/^data:image\/jpe?g;base64,(.+)$/i);
    if (!match) return null;
    const bytes = Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0));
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

    for (let i = 0; i < 7; i += 1) {
      offsets.push(byteLen);
      pushAscii(`${objs[i]}\n`);
    }
    for (const im of imageObjEntries) {
      offsets.push(byteLen);
      pushAscii(`${im.objNum} 0 obj << /Type /XObject /Subtype /Image /Width ${im.width} /Height ${im.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >> stream\n`);
      parts.push(im.bytes);
      byteLen += im.bytes.length;
      pushAscii('\nendstream endobj\n');
    }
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
  const parts = String(name || 'CV').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function drawMonogram(doc, cx, cy, r, initials, photoStyle, accentRgb, isDarkBg, avatarDataUrl = null) {
  if (photoStyle === 'none' && !avatarDataUrl) return;
  const strokeRgb = isDarkBg ? [0.78, 0.86, 0.92] : [1, 1, 1];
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
  const fontSize = 16;
  const w = estimateTextWidth(initials, fontSize, true);
  doc.text(initials, cx - w / 2, cy - 5.5, fontSize, [1, 1, 1], 'sans-bold');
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

function renderImpactStripPdf(doc, resume, x, y, width, style, accentRgb, isDark) {
  if (!style.showKpiStrip) return y;
  const allBullets = [
    ...(Array.isArray(resume.experience) ? resume.experience.flatMap((e) => e.bullets || []) : []),
    ...(Array.isArray(resume.projects) ? resume.projects.flatMap((p) => p.bullets || []) : []),
  ];
  const metrics = [];
  for (const b of allBullets) {
    const m = String(b || '').match(/(\$?\d[\d,.]*%|\$\d[\d,.]*[KMB]?|\d+x|\d+\s*ms|\d+\s*TPS)/i);
    if (m) {
      const label = String(b).replace(m[0], '').trim().slice(0, 22);
      metrics.push({ val: m[0], label: label || 'Impact' });
    }
    if (metrics.length >= 3) break;
  }
  if (metrics.length === 0) return y;

  const boxGap = 8;
  const boxW = (width - boxGap * (metrics.length - 1)) / metrics.length;
  const boxH = 30;
  const bgRgb = isDark ? [0.12, 0.16, 0.22] : hexToRgb(style.secondary || '#F8FAFC');
  const labelRgb = isDark ? [0.78, 0.84, 0.90] : [0.35, 0.40, 0.46];

  metrics.forEach((m, idx) => {
    const bx = x + idx * (boxW + boxGap);
    doc.rectStroke(bx, y - boxH, boxW, boxH, bgRgb, accentRgb, 0.6);
    doc.text(m.val, bx + 6, y - 13, 10.5, accentRgb, 'sans-bold');
    doc.text(m.label.toUpperCase(), bx + 6, y - 24, 6.8, labelRgb, 'sans');
  });

  return y - boxH - 12;
}

function renderSectionHeader(doc, title, x, y, width, metrics, accentRgb, isDarkBg) {
  const headerRgb = isDarkBg ? [0.95, 0.97, 0.99] : accentRgb;
  doc.text(title.toUpperCase(), x, y, metrics.headingSize, headerRgb, 'sans-bold');
  const ruleY = y - 4.5;
  doc.line(x, ruleY, x + width, ruleY, isDarkBg ? [0.35, 0.50, 0.56] : accentRgb, 0.9);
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

    if (style.skillStyle === 'bars') {
      const barRgb = isDarkCol ? [0.16, 0.72, 0.62] : accentRgb;
      const trackRgb = isDarkCol ? [0.25, 0.34, 0.40] : [0.88, 0.90, 0.94];
      allItems.slice(0, 10).forEach((skill, idx) => {
        ensureSpace(20);
        doc.text(skill, col.x, col.y, metrics.smallSize, textRgb, 'sans-bold');
        const barY = col.y - 6;
        const pct = Math.max(0.62, 0.94 - idx * 0.04);
        doc.rect(col.x, barY, col.w, 3.8, trackRgb);
        doc.rect(col.x, barY, col.w * pct, 3.8, barRgb);
        col.y -= 17;
      });
    } else if (style.skillStyle === 'pills') {
      const pillBg = isDarkCol ? [0.14, 0.18, 0.26] : hexToRgb(style.secondary || '#F1F5F9');
      let px = col.x;
      const pillH = 14;
      const pillGap = 5;
      for (const item of allItems) {
        const w = estimateTextWidth(item, metrics.smallSize, false) + 12;
        if (px + w > col.x + col.w && px > col.x) {
          px = col.x;
          col.y -= pillH + 4;
          ensureSpace(pillH + 4);
        }
        doc.rectStroke(px, col.y - 3, w, pillH, pillBg, accentRgb, 0.6);
        doc.text(item, px + 6, col.y + 1, metrics.smallSize, textRgb, 'sans');
        px += w + pillGap;
      }
      col.y -= pillH + 2;
    } else if ((style.skillStyle === 'grid-2' || style.skillStyle === 'grid-3') && categories && categories.length > 0) {
      const colsCount = style.skillStyle === 'grid-3' ? 3 : 2;
      const colW = (col.w - (colsCount - 1) * 10) / colsCount;
      for (let i = 0; i < categories.length; i += colsCount) {
        const rowCats = categories.slice(i, i + colsCount);
        let maxRowY = col.y;
        rowCats.forEach((cat, ci) => {
          const cx = col.x + ci * (colW + 10);
          let cy = col.y;
          if (cat.name) {
            doc.text(cat.name, cx, cy, metrics.smallSize, accentRgb, 'sans-bold');
            cy -= metrics.lineHeight;
          }
          const lines = wrapText((cat.items || []).join(', '), colW, metrics.smallSize, false);
          for (const l of lines) {
            doc.text(l, cx, cy, metrics.smallSize, textRgb, 'regular');
            cy -= metrics.lineHeight - 1;
          }
          if (cy < maxRowY) maxRowY = cy;
        });
        col.y = maxRowY - 4;
      }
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
    return;
  }

  if (sectionKey === 'customSections' && Array.isArray(resume.customSections) && resume.customSections.length > 0) {
    for (const cs of resume.customSections) {
      if (!cs?.title) continue;
      ensureSpace(metrics.lineHeight * 3);
      col.y = renderSectionHeader(doc, cs.title, col.x, col.y, col.w, metrics, accentRgb, isDarkCol);
      for (const item of cs.items || []) {
        if (!item) continue;
        const lines = wrapText(item, col.w - 13, metrics.bodySize, false);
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
}

function drawQrBadge(doc, link, margin, accentRgb) {
  const size = 28;
  const x0 = doc.pageW - margin - size;
  const y0 = margin - 4;
  doc.rectStroke(x0 - 2, y0 - 2, size + 4, size + 4, [1, 1, 1], accentRgb, 0.7);
  const seed = String(link || 'foliopress').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const cell = size / 7;
  for (let r = 0; r < 7; r += 1) {
    for (let c = 0; c < 7; c += 1) {
      const isCorner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      const fill = isCorner || ((seed + r * 11 + c * 7) % 3 === 0);
      if (fill) {
        doc.rect(x0 + c * cell, y0 + (6 - r) * cell, cell * 0.9, cell * 0.9, [0.1, 0.12, 0.16]);
      }
    }
  }
}

export function buildResumePdf(resume, template = 'meridian-exec', density = 'balanced', fontStyle = 'editorial', typography = {}) {
  const safeResume = resume && typeof resume === 'object' ? resume : {};
  const style = TEMPLATE_STYLES[template] || TEMPLATE_STYLES['meridian-exec'] || {
    accent: '#1E3A8A',
    secondary: '#DBEAFE',
    sidebar: '#FFFFFF',
    layout: 'single-column',
    headerStyle: 'classic-rule',
    photoStyle: 'none',
    skillStyle: 'list',
    timelineStyle: 'clean',
    defaultOrder: DEFAULT_ORDER,
    sidebarSections: [],
  };

  const metrics = getDensityMetrics(density, typography);
  const doc = new PdfDocBuilder(style, fontStyle, typography?.paperSize === 'a4' ? 'a4' : 'letter');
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

  // 1. Sidebar layouts (dark-sidebar, left-sidebar, right-sidebar, diagonal-split)
  if (['dark-sidebar', 'left-sidebar', 'right-sidebar', 'diagonal-split'].includes(style.layout)) {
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
    my -= 16;
    my = renderImpactStripPdf(doc, safeResume, mainX, my, mainW, style, accentRgb, false);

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
    if (Array.isArray(safeResume.customSections) && !sectionOrder.includes('customSections')) {
      renderSectionContent(doc, 'customSections', safeResume, mainCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
    }
    if (typography?.showQrCode) {
      doc.currentOps = doc.pages[0];
      drawQrBadge(doc, contactItems[contactItems.length - 1] || contact.name, metrics.margin, accentRgb);
    }
    return doc.buildBytes();
  }

  // 2. Banner Two-Col (cobalt-wave, emerald-crest, plum-horizon)
  if (style.layout === 'banner-two-col') {
    const summaryLines = safeResume.summary
      ? wrapText(safeResume.summary, doc.pageW - metrics.margin * 2 - 70, metrics.smallSize, false).slice(0, 3)
      : [];
    const bannerH = summaryLines.length > 0 ? 116 : 90;
    doc.rect(0, doc.pageH - bannerH, doc.pageW, bannerH, hexToRgb(style.sidebar || style.accent));
    if ((style.photoStyle && style.photoStyle !== 'none') || avatarDataUrl) {
      drawMonogram(doc, metrics.margin + 26, doc.pageH - 46, 24, getInitials(name), style.photoStyle, accentRgb, true, avatarDataUrl);
    }
    const textStartX = (style.photoStyle !== 'none' || avatarDataUrl) ? metrics.margin + 66 : metrics.margin;
    doc.text(name, textStartX, doc.pageH - 36, 22, [1, 1, 1], 'bold');
    const cLines = wrapText(contactItems.join('  |  '), doc.pageW - textStartX - metrics.margin, metrics.smallSize, false);
    let cy = doc.pageH - 52;
    for (const cl of cLines.slice(0, 2)) {
      doc.text(cl, textStartX, cy, metrics.smallSize, [0.92, 0.96, 0.99], 'regular');
      cy -= 11;
    }
    cy -= 3;
    for (const sl of summaryLines) {
      doc.text(sl, textStartX, cy, metrics.smallSize, [0.96, 0.98, 1], 'regular');
      cy -= 11;
    }

    const sidebarSet = new Set(style.sidebarSections || ['skills', 'education', 'certifications']);
    const startY = doc.pageH - bannerH - 22;
    const leftW = 180;
    const rightX = metrics.margin + leftW + 20;
    const rightW = doc.pageW - rightX - metrics.margin;

    // Tinted aside card background matching preview
    doc.rect(metrics.margin - 8, metrics.margin, leftW + 16, startY - metrics.margin + 12, hexToRgb(style.secondary || '#F8FAFC'));

    const sideCol = { x: metrics.margin, w: leftW, y: startY, isSidebar: true };
    for (const sec of sectionOrder) {
      if (sidebarSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, sideCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
      }
    }
    doc.currentOps = doc.pages[0];
    let mainY = renderImpactStripPdf(doc, safeResume, rightX, startY, rightW, style, accentRgb, false);
    const mainCol = {
      x: rightX,
      w: rightW,
      y: mainY,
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
      if (!sidebarSet.has(sec) && sec !== 'summary') {
        renderSectionContent(doc, sec, safeResume, mainCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
      }
    }
    if (Array.isArray(safeResume.customSections) && !sectionOrder.includes('customSections')) {
      renderSectionContent(doc, 'customSections', safeResume, mainCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
    }
    if (typography?.showQrCode) {
      doc.currentOps = doc.pages[0];
      drawQrBadge(doc, contactItems[contactItems.length - 1] || contact.name, metrics.margin, accentRgb);
    }
    return doc.buildBytes();
  }

  // 3. Dark Noir (obsidian-neon, midnight-cyan, velvet-rose, graphite-amber, abyssal-violet)
  if (style.layout === 'dark-noir') {
    doc.rect(0, doc.pageH - 6, doc.pageW, 6, accentRgb);
    let y = doc.pageH - 36;
    doc.text(name, metrics.margin, y, 22, accentRgb, 'bold');
    if ((style.photoStyle && style.photoStyle !== 'none') || avatarDataUrl) {
      drawMonogram(doc, doc.pageW - metrics.margin - 24, y - 8, 22, getInitials(name), style.photoStyle, accentRgb, true, avatarDataUrl);
    }
    y -= 18;
    const cLines = wrapText(contactItems.join('  |  '), doc.pageW - metrics.margin * 2 - 60, metrics.smallSize, false);
    for (const cl of cLines) {
      doc.text(cl, metrics.margin, y, metrics.smallSize, mutedRgb, 'regular');
      y -= metrics.lineHeight - 1;
    }
    y -= 6;
    doc.line(metrics.margin, y, doc.pageW - metrics.margin, y, accentRgb, 1.4);
    y -= 14;
    y = renderImpactStripPdf(doc, safeResume, metrics.margin, y, doc.pageW - metrics.margin * 2, style, accentRgb, true);

    const asideSet = new Set(['skills', 'education', 'certifications', 'achievements']);
    const leftW = 180;
    const rightX = metrics.margin + leftW + 20;
    const rightW = doc.pageW - rightX - metrics.margin;

    // Subtle dark card border on left aside matching preview
    doc.rectStroke(metrics.margin - 6, metrics.margin, leftW + 12, y - metrics.margin + 10, [0.09, 0.11, 0.16], [0.22, 0.26, 0.34], 0.6);

    const sideCol = { x: metrics.margin, w: leftW, y, isSidebar: true };
    for (const sec of sectionOrder) {
      if (asideSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, sideCol, metrics, style, accentRgb, textRgb, mutedRgb, true);
      }
    }
    doc.currentOps = doc.pages[0];
    const mainCol = {
      x: rightX,
      w: rightW,
      y,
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
      if (!asideSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, mainCol, metrics, style, accentRgb, textRgb, mutedRgb, true);
      }
    }
    if (Array.isArray(safeResume.customSections) && !sectionOrder.includes('customSections')) {
      renderSectionContent(doc, 'customSections', safeResume, mainCol, metrics, style, accentRgb, textRgb, mutedRgb, true);
    }
    if (typography?.showQrCode) {
      doc.currentOps = doc.pages[0];
      drawQrBadge(doc, contactItems[contactItems.length - 1] || contact.name, metrics.margin, accentRgb);
    }
    return doc.buildBytes();
  }

  // 4. Swiss Grid (swiss-bauhaus, blueprint-cad, kernel-terminal, vector-indigo, cobalt-matrix)
  if (style.layout === 'swiss-grid') {
    const contentW = doc.pageW - metrics.margin * 2;
    const headerH = 58;
    const headerTop = doc.pageH - metrics.margin;
    doc.rect(metrics.margin - 8, headerTop - headerH, contentW + 16, headerH, hexToRgb(style.secondary || '#F3F4F6'));
    doc.line(metrics.margin - 8, headerTop - headerH, metrics.margin + contentW + 8, headerTop - headerH, accentRgb, 1.5);

    doc.text(name, metrics.margin + 2, headerTop - 22, 20, [0.09, 0.11, 0.15], 'bold');
    const cLines = wrapText(contactItems.join('  |  '), contentW - 60, metrics.smallSize, false);
    let cy = headerTop - 38;
    for (const cl of cLines.slice(0, 2)) {
      doc.text(cl, metrics.margin + 2, cy, metrics.smallSize, mutedRgb, 'regular');
      cy -= 10;
    }
    if ((style.photoStyle && style.photoStyle !== 'none') || avatarDataUrl) {
      drawMonogram(doc, doc.pageW - metrics.margin - 20, headerTop - 29, 20, getInitials(name), style.photoStyle, accentRgb, false, avatarDataUrl);
    }

    const startY = headerTop - headerH - 18;
    const leftW = (contentW - 22) * 0.44;
    const rightX = metrics.margin + leftW + 22;
    const rightW = contentW - leftW - 22;
    const leftSet = new Set(style.sidebarSections || ['skills', 'education', 'certifications']);

    const leftCol = { x: metrics.margin, w: leftW, y: startY, isSidebar: true };
    for (const sec of sectionOrder) {
      if (leftSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, leftCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
      }
    }
    doc.currentOps = doc.pages[0];
    const rightCol = {
      x: rightX,
      w: rightW,
      y: startY,
      pageIdx: 0,
      isSidebar: false,
      onPageOverflow: () => {
        if (rightCol.pageIdx + 1 < doc.pages.length) {
          rightCol.pageIdx += 1;
          doc.currentOps = doc.pages[rightCol.pageIdx];
        } else {
          doc.newPage();
          rightCol.pageIdx = doc.pages.length - 1;
        }
        rightCol.y = doc.pageH - metrics.margin;
      },
    };
    for (const sec of sectionOrder) {
      if (!leftSet.has(sec)) {
        renderSectionContent(doc, sec, safeResume, rightCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
      }
    }
    if (Array.isArray(safeResume.customSections) && !sectionOrder.includes('customSections')) {
      renderSectionContent(doc, 'customSections', safeResume, rightCol, metrics, style, accentRgb, textRgb, mutedRgb, false);
    }
    if (typography?.showQrCode) {
      doc.currentOps = doc.pages[0];
      drawQrBadge(doc, contactItems[contactItems.length - 1] || contact.name, metrics.margin, accentRgb);
    }
    return doc.buildBytes();
  }

  // 5. Single-column & Ribbon (meridian-exec, bordeaux-counsel, charcoal-board, sovereign-gold, alpine-slate, oxford-press, cambridge-latex, harvard-monograph, monocle-ink, vermilion-folio)
  const contentW = doc.pageW - metrics.margin * 2;
  let y = doc.pageH - metrics.margin;

  if (style.layout === 'ribbon-single') {
    doc.rect(0, doc.pageH - 12, doc.pageW, 12, accentRgb);
    if (style.headerStyle === 'left-spine') {
      doc.rect(metrics.margin - 10, doc.pageH - 72, 4, 48, accentRgb);
    } else if (style.headerStyle === 'split-band') {
      doc.rect(metrics.margin - 8, doc.pageH - 78, contentW + 16, 54, hexToRgb(style.secondary || '#F1F5F9'));
    }
  } else if (style.headerStyle === 'left-spine') {
    doc.rect(metrics.margin - 10, doc.pageH - 72, 4, 48, accentRgb);
  }

  const isCentered = style.headerStyle === 'centered-serif' && !avatarDataUrl;
  if (isCentered) {
    const nw = estimateTextWidth(name, 22, true);
    doc.text(name, (doc.pageW - nw) / 2, y, 22, [0.09, 0.11, 0.15], 'bold');
  } else {
    doc.text(name, metrics.margin, y, 22, [0.09, 0.11, 0.15], 'bold');
  }
  y -= 18;
  const contactLines = wrapText(contactItems.join('  |  '), contentW, metrics.smallSize, false);
  for (const cl of contactLines) {
    if (isCentered) {
      const cw = estimateTextWidth(cl, metrics.smallSize, false);
      doc.text(cl, (doc.pageW - cw) / 2, y, metrics.smallSize, mutedRgb, 'regular');
    } else {
      doc.text(cl, metrics.margin, y, metrics.smallSize, mutedRgb, 'regular');
    }
    y -= metrics.lineHeight - 1;
  }
  y -= 4;
  doc.line(metrics.margin, y, doc.pageW - metrics.margin, y, accentRgb, 1.2);
  y -= metrics.sectionGap + 2;
  y = renderImpactStripPdf(doc, safeResume, metrics.margin, y, contentW, style, accentRgb, false);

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
    renderSectionContent(doc, sec, safeResume, col, metrics, style, accentRgb, textRgb, mutedRgb, false);
  }
  if (Array.isArray(safeResume.customSections) && !sectionOrder.includes('customSections')) {
    renderSectionContent(doc, 'customSections', safeResume, col, metrics, style, accentRgb, textRgb, mutedRgb, false);
  }
  if (typography?.showQrCode) {
    doc.currentOps = doc.pages[0];
    drawQrBadge(doc, contactItems[contactItems.length - 1] || contact.name, metrics.margin, accentRgb);
  }

  return doc.buildBytes();
}
