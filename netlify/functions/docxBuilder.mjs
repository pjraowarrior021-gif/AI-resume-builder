function escapeXml(input) {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function p(text, { bold = false, italic = false, size = 20, color = '111827', spaceAfter = 80, borderBottom = false } = {}) {
  const borderXml = borderBottom
    ? '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="3" w:color="' + escapeXml(color) + '"/></w:pBdr>'
    : '';
  const rPr = [
    bold ? '<w:b/>' : '',
    italic ? '<w:i/>' : '',
    `<w:color w:val="${escapeXml(color)}"/>`,
    `<w:sz w:val="${size}"/><w:szCs w:val="${size}"/>`,
  ].join('');
  return `<w:p><w:pPr>${borderXml}<w:spacing w:after="${spaceAfter}"/></w:pPr><w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

function buildDocumentXml(resume, accentHex = '1E3A8A') {
  const safe = resume && typeof resume === 'object' ? resume : {};
  const contact = safe.contact || {};
  const accent = String(accentHex || '1E3A8A').replace('#', '').toUpperCase();
  const body = [];

  body.push(p(contact.name || 'Tailored Resume', { bold: true, size: 36, color: accent, spaceAfter: 60 }));
  if (safe.targetRole || contact.title) {
    body.push(p(safe.targetRole || contact.title, { bold: true, size: 22, color: '334155', spaceAfter: 60 }));
  }
  const contactParts = [
    contact.email,
    contact.phone,
    contact.location,
    ...(Array.isArray(contact.links) ? contact.links : []),
  ].filter(Boolean);
  if (contactParts.length) {
    body.push(p(contactParts.join('  |  '), { size: 18, color: '475569', spaceAfter: 160, borderBottom: true }));
  }

  const order = Array.isArray(safe.sectionOrder) && safe.sectionOrder.length
    ? safe.sectionOrder
    : ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements', 'customSections'];

  for (const sec of order) {
    if (sec === 'summary' && safe.summary) {
      body.push(p('PROFESSIONAL SUMMARY', { bold: true, size: 22, color: accent, spaceAfter: 80, borderBottom: true }));
      body.push(p(safe.summary, { size: 20, spaceAfter: 140 }));
    } else if (sec === 'experience' && Array.isArray(safe.experience) && safe.experience.length) {
      body.push(p('EXPERIENCE', { bold: true, size: 22, color: accent, spaceAfter: 80, borderBottom: true }));
      for (const exp of safe.experience) {
        const dates = [exp.startDate || exp.start_date, exp.endDate || exp.end_date].filter(Boolean).join(' - ') || exp.dates || '';
        const header = [exp.role || exp.title, exp.company, exp.location, dates].filter(Boolean).join('  |  ');
        body.push(p(header, { bold: true, size: 20, spaceAfter: 50 }));
        for (const b of exp.bullets || []) {
          if (b) body.push(p(`• ${b}`, { size: 19, spaceAfter: 40 }));
        }
      }
    } else if (sec === 'projects' && Array.isArray(safe.projects) && safe.projects.length) {
      body.push(p('PROJECTS', { bold: true, size: 22, color: accent, spaceAfter: 80, borderBottom: true }));
      for (const proj of safe.projects) {
        const tech = Array.isArray(proj.techStack) ? proj.techStack.join(', ') : Array.isArray(proj.technologies) ? proj.technologies.join(', ') : '';
        body.push(p([proj.name || proj.title, tech].filter(Boolean).join('  |  '), { bold: true, size: 20, spaceAfter: 50 }));
        if (proj.description) body.push(p(proj.description, { size: 19, spaceAfter: 40 }));
        for (const b of proj.bullets || []) {
          if (b) body.push(p(`• ${b}`, { size: 19, spaceAfter: 40 }));
        }
      }
    } else if (sec === 'education' && Array.isArray(safe.education) && safe.education.length) {
      body.push(p('EDUCATION', { bold: true, size: 22, color: accent, spaceAfter: 80, borderBottom: true }));
      for (const edu of safe.education) {
        const line = [edu.degree, edu.institution || edu.school, edu.year || edu.graduationDate || edu.dates].filter(Boolean).join('  |  ');
        body.push(p(line, { bold: true, size: 20, spaceAfter: 60 }));
      }
    } else if (sec === 'skills') {
      const cats = Array.isArray(safe.skills?.categories) ? safe.skills.categories : null;
      const flat = Array.isArray(safe.skills) ? safe.skills.map((s) => (typeof s === 'string' ? s : s?.name || '')).filter(Boolean) : [];
      if ((cats && cats.length) || flat.length) {
        body.push(p('SKILLS', { bold: true, size: 22, color: accent, spaceAfter: 80, borderBottom: true }));
        if (cats && cats.length) {
          for (const cat of cats) {
            const items = Array.isArray(cat.items) ? cat.items.filter(Boolean).join(', ') : '';
            if (items) body.push(p(cat.name ? `${cat.name}: ${items}` : items, { size: 19, spaceAfter: 50 }));
          }
        } else {
          body.push(p(flat.join(', '), { size: 19, spaceAfter: 60 }));
        }
      }
    } else if (sec === 'certifications' && Array.isArray(safe.certifications) && safe.certifications.length) {
      body.push(p('CERTIFICATIONS', { bold: true, size: 22, color: accent, spaceAfter: 80, borderBottom: true }));
      for (const cert of safe.certifications) {
        const label = typeof cert === 'string' ? cert : [cert.name, cert.issuer, cert.date].filter(Boolean).join(' - ');
        if (label) body.push(p(`• ${label}`, { size: 19, spaceAfter: 40 }));
      }
    } else if (sec === 'achievements' && Array.isArray(safe.achievements) && safe.achievements.length) {
      body.push(p('ACHIEVEMENTS', { bold: true, size: 22, color: accent, spaceAfter: 80, borderBottom: true }));
      for (const ach of safe.achievements) {
        if (ach) body.push(p(`• ${ach}`, { size: 19, spaceAfter: 40 }));
      }
    } else if (sec === 'customSections' && Array.isArray(safe.customSections) && safe.customSections.length) {
      for (const cs of safe.customSections) {
        if (!cs?.title) continue;
        body.push(p(cs.title.toUpperCase(), { bold: true, size: 22, color: accent, spaceAfter: 80, borderBottom: true }));
        for (const item of cs.items || []) {
          if (item) body.push(p(`• ${item}`, { size: 19, spaceAfter: 40 }));
        }
      }
    }
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${body.join('\n    ')}
    <w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/></w:sectPr>
  </w:body>
</w:document>`;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZipStore(files) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const { name, content } of files) {
    const nameBytes = enc.encode(name);
    const dataBytes = enc.encode(content);
    const crc = crc32(dataBytes);

    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, 0, true); // Store
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30);
    localParts.push(lh, dataBytes);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(10, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);
    centralParts.push(ch);

    offset += lh.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + centralSize + eocd.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

export function buildResumeDocx(resume, accentHex = '#1E3A8A') {
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docXml = buildDocumentXml(resume, accentHex);

  return buildZipStore([
    { name: '[Content_Types].xml', content: contentTypes },
    { name: '_rels/.rels', content: rels },
    { name: 'word/document.xml', content: docXml },
  ]);
}
