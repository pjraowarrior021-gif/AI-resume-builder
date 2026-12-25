import { describe, expect, it } from 'vitest';
import { auditResume } from './resumeAudit';
import type { ResumeData } from '../types/resume';

function makeSampleResume(bullets: string[]): ResumeData {
  return {
    contact: {
      name: 'Alex Rivera',
      email: 'alex@example.com',
      phone: '+1-555-0142',
      location: 'Austin, TX',
      links: ['github.com/arivera'],
    },
    summary: 'Software Engineer with 3+ years building Python and FastAPI APIs.',
    experience: [
      {
        id: 'exp-1',
        role: 'Software Engineer',
        company: 'Northstar Cloud',
        startDate: '2023',
        endDate: 'Present',
        location: 'Remote',
        bullets,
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
    skills: { categories: [{ name: 'Languages', items: ['Python', 'TypeScript'] }] },
    certifications: [],
    achievements: [],
    images: [],
  };
}

describe('auditResume', () => {
  it('detects quantified metrics including ms latency ranges', () => {
    const resume = makeSampleResume([
      'Added Redis caching to FastAPI billing endpoints, cutting p95 latency from 420ms to 140ms.',
      'Reduced deployment time by 60% using automated CI pipelines.',
    ]);
    const report = auditResume(resume, null);
    expect(report.stats.totalBullets).toBe(2);
    expect(report.stats.quantifiedBullets).toBe(2);
    expect(report.pillars.quantifiedImpact).toBe(100);
    expect(report.overallScore).toBeGreaterThanOrEqual(60);
  });

  it('flags weak phrases and cliché buzzwords', () => {
    const resume = makeSampleResume([
      'Responsible for backend work as a passionate team player.',
    ]);
    const report = auditResume(resume, null);
    expect(report.stats.weakPhrasesCount).toBe(1);
    expect(report.stats.buzzwordsFound).toContain('team player');
    expect(report.stats.buzzwordsFound).toContain('passionate');
    expect(report.flaggedBullets.length).toBe(1);
  });

  it('keeps overall score bounded between 0 and 100', () => {
    const empty = makeSampleResume([]);
    const report = auditResume(empty, null);
    expect(report.overallScore).toBeGreaterThanOrEqual(0);
    expect(report.overallScore).toBeLessThanOrEqual(100);
  });
});
