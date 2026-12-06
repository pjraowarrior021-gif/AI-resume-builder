import type { ResumeData, TailoringPreferences } from '../types/resume';

export const DEFAULT_PREFERENCES: TailoringPreferences = {
  targetRole: '',
  tone: 'impact-driven',
  pageLimit: 1,
  focusAreas: '',
};

export const SAMPLE_RESUME = `Alex Rivera
alex.rivera@example.com | +1-555-0142 | Austin, TX | github.com/arivera

SUMMARY
Software Engineer with 3+ years of experience building Python and React web applications.

EXPERIENCE
Software Engineer | Northstar Cloud | 2023 - Present | Remote
- Built REST APIs in FastAPI for customer billing and onboarding.
- Collaborated with frontend engineers on React dashboards.

PROJECTS
TaskFlow | Python, React, PostgreSQL
- Built a Kanban task tracker with JWT authentication.

SKILLS
Languages: Python, TypeScript, SQL
Frameworks: FastAPI, React, Tailwind CSS

EDUCATION
B.S. Computer Science | UT Austin | 2022`;

export const SAMPLE_ADDITIONS = `- Added Redis caching to FastAPI billing endpoints, cutting p95 latency from 420ms to 140ms.
- Earned AWS Certified Developer - Associate (2025).`;

export const SAMPLE_JD = `Senior Backend Engineer (Python / FastAPI)
We are looking for a Backend Engineer experienced with Python, FastAPI, PostgreSQL, Redis caching, Docker, and cloud deployments (AWS). Experience optimizing API latency and mentoring junior engineers is a plus.`;

export const SAMPLE_PARSED_RESUME: ResumeData = {
  contact: {
    name: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    phone: '+1-555-0142',
    location: 'Austin, TX',
    links: ['github.com/arivera'],
  },
  summary:
    'Software Engineer with 3+ years of experience building high-throughput Python, FastAPI, and React web applications.',
  experience: [
    {
      id: 'exp-1',
      company: 'Northstar Cloud',
      role: 'Software Engineer',
      startDate: '2023',
      endDate: 'Present',
      location: 'Remote',
      bullets: [
        'Built REST APIs in FastAPI for customer billing and onboarding.',
        'Added Redis caching to FastAPI billing endpoints, cutting p95 latency from 420ms to 140ms.',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'TaskFlow',
      techStack: ['Python', 'React', 'PostgreSQL'],
      link: 'github.com/arivera/taskflow',
      bullets: ['Built a Kanban task tracker with JWT authentication.'],
    },
  ],
  skills: {
    categories: [
      { name: 'Languages', items: ['Python', 'TypeScript', 'SQL'] },
      { name: 'Frameworks & Cloud', items: ['FastAPI', 'React', 'Redis', 'AWS'] },
    ],
  },
  education: [
    {
      institution: 'UT Austin',
      degree: 'B.S. Computer Science',
      year: '2022',
      details: '',
    },
  ],
  certifications: ['AWS Certified Developer - Associate (2025)'],
  achievements: [],
  images: [],
};
