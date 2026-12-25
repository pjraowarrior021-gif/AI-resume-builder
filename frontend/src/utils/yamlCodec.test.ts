import { describe, expect, it } from 'vitest';
import { resumeToYaml, yamlToResume } from './yamlCodec';
import type { ResumeData } from '../types/resume';

const sample: ResumeData = {
  contact: {
    name: 'Alex Rivera',
    email: 'alex@example.com',
    phone: '+1-555-0142',
    location: 'Austin, TX',
    links: ['github.com/arivera'],
  },
  summary: 'Backend engineer specializing in Python and distributed systems.',
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Backend Engineer',
      company: 'Northstar Cloud',
      startDate: '2023',
      endDate: 'Present',
      location: 'Remote',
      bullets: ['Cut API p95 latency from 420ms to 140ms with Redis caching.'],
    },
  ],
  projects: [],
  education: [
    {
      degree: 'B.S. Computer Science',
      institution: 'UT Austin',
      year: '2022',
      details: '',
    },
  ],
  skills: { categories: [{ name: 'Backend', items: ['Python', 'FastAPI', 'PostgreSQL'] }] },
  certifications: ['AWS Certified Developer'],
  achievements: [],
  images: [],
};

describe('yamlCodec', () => {
  it('round-trips a structured resume through YAML cleanly', () => {
    const yaml = resumeToYaml(sample);
    const parsed = yamlToResume(yaml, sample);
    expect(parsed.contact.name).toBe('Alex Rivera');
    expect(parsed.experience[0]?.company).toBe('Northstar Cloud');
    expect(parsed.skills.categories[0]?.items).toContain('FastAPI');
    expect(parsed.certifications).toContain('AWS Certified Developer');
  });
});
