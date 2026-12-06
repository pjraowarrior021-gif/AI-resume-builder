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
  };
  return JSON.stringify(payload, null, 2);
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
  }
  return lines.join('\n');
}
