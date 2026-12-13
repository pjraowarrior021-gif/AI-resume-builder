import { dump, load } from 'js-yaml';
import type { ResumeData } from '../types/resume';

export function resumeToYaml(resume: ResumeData): string {
  const withoutImageBlobs: ResumeData = {
    ...resume,
    images: resume.images.map((img) => ({
      ...img,
      dataUrl: img.dataUrl ? '[embedded-image]' : '',
    })),
  };
  return dump(withoutImageBlobs, {
    indent: 2,
    lineWidth: 100,
    noRefs: true,
  });
}

export function yamlToResume(rawYaml: string, fallback: ResumeData): ResumeData {
  const parsed = load(rawYaml);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('YAML root must be a mapping object.');
  }
  const obj = parsed as Partial<ResumeData>;
  if (!obj.contact || typeof obj.contact.name !== 'string') {
    throw new Error('YAML must contain contact.name.');
  }

  return {
    ...fallback,
    ...obj,
    contact: { ...fallback.contact, ...obj.contact },
    experience: Array.isArray(obj.experience) ? obj.experience : fallback.experience,
    projects: Array.isArray(obj.projects) ? obj.projects : fallback.projects,
    education: Array.isArray(obj.education) ? obj.education : fallback.education,
    skills: obj.skills && Array.isArray(obj.skills.categories) ? obj.skills : fallback.skills,
    certifications: Array.isArray(obj.certifications) ? obj.certifications : fallback.certifications,
    achievements: Array.isArray(obj.achievements) ? obj.achievements : fallback.achievements,
    images: fallback.images,
  };
}

export function resumeToJsonResume(resume: ResumeData): string {
  const payload = {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: {
      name: resume.contact.name,
      email: resume.contact.email,
      phone: resume.contact.phone,
      summary: resume.summary,
      location: { city: resume.contact.location },
      profiles: resume.contact.links.map((url) => ({ url })),
    },
    work: resume.experience.map((e) => ({
      name: e.company,
      position: e.role,
      location: e.location,
      startDate: e.startDate,
      endDate: e.endDate,
      highlights: e.bullets,
    })),
    projects: resume.projects.map((p) => ({
      name: p.name,
      url: p.link,
      keywords: p.techStack,
      highlights: p.bullets,
    })),
    education: resume.education.map((ed) => ({
      institution: ed.institution,
      studyType: ed.degree,
      endDate: ed.year,
    })),
    skills: resume.skills.categories.map((c) => ({
      name: c.name,
      keywords: c.items,
    })),
    certificates: resume.certifications.map((name) => ({ name })),
    awards: resume.achievements.map((title) => ({ title })),
  };
  return JSON.stringify(payload, null, 2);
}

interface JsonResumePayload {
  basics?: {
    name?: string;
    email?: string;
    phone?: string;
    summary?: string;
    location?: { city?: string };
    profiles?: Array<{ url?: string }>;
  };
  work?: Array<{
    name?: string;
    position?: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    highlights?: string[];
  }>;
  projects?: Array<{
    name?: string;
    url?: string;
    keywords?: string[];
    highlights?: string[];
  }>;
  education?: Array<{
    institution?: string;
    studyType?: string;
    area?: string;
    endDate?: string;
  }>;
  skills?: Array<{
    name?: string;
    keywords?: string[];
  }>;
  certificates?: Array<{ name?: string } | string>;
  awards?: Array<{ title?: string } | string>;
}

export function jsonToResume(rawJson: string, fallback: ResumeData): ResumeData {
  const raw = JSON.parse(rawJson) as Record<string, unknown>;
  const parsed = raw as Partial<ResumeData>;
  if (parsed.contact && typeof parsed.contact.name === 'string') {
    return {
      ...fallback,
      ...parsed,
      contact: { ...fallback.contact, ...parsed.contact },
      experience: Array.isArray(parsed.experience) ? parsed.experience : fallback.experience,
      projects: Array.isArray(parsed.projects) ? parsed.projects : fallback.projects,
      education: Array.isArray(parsed.education) ? parsed.education : fallback.education,
      skills: parsed.skills && Array.isArray(parsed.skills.categories) ? parsed.skills : fallback.skills,
      certifications: Array.isArray(parsed.certifications) ? parsed.certifications : fallback.certifications,
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : fallback.achievements,
      images: fallback.images,
    };
  }

  const jr = raw as JsonResumePayload;
  if (jr.basics && typeof jr.basics.name === 'string') {
    const b = jr.basics;
    return {
      ...fallback,
      contact: {
        name: b.name || fallback.contact.name,
        email: b.email ?? fallback.contact.email,
        phone: b.phone ?? fallback.contact.phone,
        location: b.location?.city ?? fallback.contact.location,
        links: Array.isArray(b.profiles)
          ? b.profiles.map((p) => p.url || '').filter(Boolean)
          : fallback.contact.links,
      },
      summary: typeof b.summary === 'string' ? b.summary : fallback.summary,
      experience: Array.isArray(jr.work)
        ? jr.work.map((w, idx) => ({
            id: `exp-import-${idx + 1}`,
            company: w.name || '',
            role: w.position || '',
            startDate: w.startDate || '',
            endDate: w.endDate || '',
            location: w.location || '',
            bullets: Array.isArray(w.highlights) ? w.highlights : [],
          }))
        : fallback.experience,
      projects: Array.isArray(jr.projects)
        ? jr.projects.map((p, idx) => ({
            id: `proj-import-${idx + 1}`,
            name: p.name || '',
            techStack: Array.isArray(p.keywords) ? p.keywords : [],
            link: p.url || '',
            bullets: Array.isArray(p.highlights) ? p.highlights : [],
          }))
        : fallback.projects,
      education: Array.isArray(jr.education)
        ? jr.education.map((ed) => ({
            institution: ed.institution || '',
            degree: [ed.studyType, ed.area].filter(Boolean).join(' in '),
            year: ed.endDate || '',
            details: '',
          }))
        : fallback.education,
      skills: Array.isArray(jr.skills)
        ? {
            categories: jr.skills.map((s) => ({
              name: s.name || 'Skills',
              items: Array.isArray(s.keywords) ? s.keywords : [],
            })),
          }
        : fallback.skills,
      certifications: Array.isArray(jr.certificates)
        ? jr.certificates.map((c) => (typeof c === 'string' ? c : c.name || '')).filter(Boolean)
        : fallback.certifications,
      achievements: Array.isArray(jr.awards)
        ? jr.awards.map((a) => (typeof a === 'string' ? a : a.title || '')).filter(Boolean)
        : fallback.achievements,
      images: fallback.images,
    };
  }

  throw new Error('JSON must be a FolioPress ResumeData object or JSON Resume v1.0.0 payload.');
}

export function resumeToMarkdown(resume: ResumeData): string {
  const lines: string[] = [
    `# ${resume.contact.name}`,
    [resume.contact.email, resume.contact.phone, resume.contact.location, ...resume.contact.links]
      .filter(Boolean)
      .join(' | '),
    '',
  ];
  if (resume.summary) lines.push('## Summary', resume.summary, '');
  if (resume.experience.length) {
    lines.push('## Experience');
    for (const e of resume.experience) {
      lines.push(`### ${e.role} - ${e.company} (${e.startDate} - ${e.endDate})`);
      for (const b of e.bullets) lines.push(`- ${b}`);
      lines.push('');
    }
  }
  if (resume.projects.length) {
    lines.push('## Projects');
    for (const p of resume.projects) {
      lines.push(`### ${p.name} (${p.techStack.join(', ')})`);
      for (const b of p.bullets) lines.push(`- ${b}`);
      lines.push('');
    }
  }
  if (resume.skills.categories.length) {
    lines.push('## Skills');
    for (const c of resume.skills.categories) {
      lines.push(`- **${c.name}**: ${c.items.join(', ')}`);
    }
    lines.push('');
  }
  if (resume.education.length) {
    lines.push('## Education');
    for (const ed of resume.education) {
      lines.push(`- **${ed.degree}**, ${ed.institution} (${ed.year})`);
    }
    lines.push('');
  }
  if (resume.certifications.length) {
    lines.push('## Certifications');
    for (const cert of resume.certifications) {
      lines.push(`- ${cert}`);
    }
    lines.push('');
  }
  if (resume.achievements.length) {
    lines.push('## Achievements');
    for (const ach of resume.achievements) {
      lines.push(`- ${ach}`);
    }
  }
  return lines.join('\n');
}

export function markdownToResume(rawMd: string, fallback: ResumeData): ResumeData {
  const lines = rawMd.replace(/\r\n/g, '\n').split('\n');
  const next: ResumeData = {
    ...fallback,
    contact: { ...fallback.contact, links: [] },
    experience: [],
    projects: [],
    education: [],
    skills: { categories: [] },
    certifications: [],
    achievements: [],
  };
  let section = '';
  let currentExpIdx = -1;
  let currentProjIdx = -1;
  const summaryLines: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('# ') && !line.startsWith('## ')) {
      next.contact.name = line.slice(2).trim();
      continue;
    }
    if (!section && line.includes('|')) {
      const parts = line.split('|').map((p) => p.trim()).filter(Boolean);
      for (const part of parts) {
        if (part.includes('@')) next.contact.email = part;
        else if (/^\+?\d[\d\s()-]{6,}$/.test(part)) next.contact.phone = part;
        else if (part.includes('.') || part.includes('/')) next.contact.links.push(part);
        else next.contact.location = part;
      }
      continue;
    }
    if (line.startsWith('## ')) {
      section = line.slice(3).trim().toLowerCase();
      currentExpIdx = -1;
      currentProjIdx = -1;
      continue;
    }
    if (section === 'summary') {
      summaryLines.push(line);
    } else if (section === 'experience') {
      if (line.startsWith('### ')) {
        const header = line.slice(4).trim();
        const match = header.match(/^(.*?)\s+-\s+(.*?)\s+\((.*?)\s+-\s+(.*?)\)$/);
        next.experience.push({
          id: `exp-md-${next.experience.length + 1}`,
          role: match?.[1]?.trim() || header,
          company: match?.[2]?.trim() || '',
          startDate: match?.[3]?.trim() || '',
          endDate: match?.[4]?.trim() || '',
          location: '',
          bullets: [],
        });
        currentExpIdx = next.experience.length - 1;
      } else if (line.startsWith('- ') && currentExpIdx >= 0) {
        const expTarget = next.experience[currentExpIdx];
        if (expTarget) expTarget.bullets.push(line.slice(2).trim());
      }
    } else if (section === 'projects') {
      if (line.startsWith('### ')) {
        const header = line.slice(4).trim();
        const match = header.match(/^(.*?)\s+\((.*?)\)$/);
        next.projects.push({
          id: `proj-md-${next.projects.length + 1}`,
          name: match?.[1]?.trim() || header,
          techStack: match?.[2] ? match[2].split(',').map((t) => t.trim()).filter(Boolean) : [],
          link: '',
          bullets: [],
        });
        currentProjIdx = next.projects.length - 1;
      } else if (line.startsWith('- ') && currentProjIdx >= 0) {
        const projTarget = next.projects[currentProjIdx];
        if (projTarget) projTarget.bullets.push(line.slice(2).trim());
      }
    } else if (section === 'skills' && line.startsWith('- ')) {
      const m = line.slice(2).match(/^\*\*(.*?)\*\*:\s*(.*)$/);
      if (m?.[1] && m[2] !== undefined) {
        next.skills.categories.push({
          name: m[1].trim(),
          items: m[2].split(',').map((i) => i.trim()).filter(Boolean),
        });
      }
    } else if (section === 'education' && line.startsWith('- ')) {
      const m = line.slice(2).match(/^\*\*(.*?)\*\*,\s*(.*?)\s+\((.*?)\)$/);
      next.education.push({
        degree: m?.[1]?.trim() || line.slice(2).trim(),
        institution: m?.[2]?.trim() || '',
        year: m?.[3]?.trim() || '',
        details: '',
      });
    } else if (section === 'certifications' && line.startsWith('- ')) {
      next.certifications.push(line.slice(2).trim());
    } else if (section === 'achievements' && line.startsWith('- ')) {
      next.achievements.push(line.slice(2).trim());
    }
  }

  if (summaryLines.length) next.summary = summaryLines.join(' ');
  if (!next.contact.links.length) next.contact.links = fallback.contact.links;
  if (!next.experience.length) next.experience = fallback.experience;
  if (!next.skills.categories.length) next.skills = fallback.skills;
  if (!next.education.length) next.education = fallback.education;
  return next;
}
