import { buildResumePdf } from './pdfBuilder.mjs';
import { buildResumeDocx } from './docxBuilder.mjs';

const BACKUP_ORIGIN = 'https://foliopress-backup-origin.netlify.app';

const SKILL_LEXICON = [
  'Python', 'TypeScript', 'JavaScript', 'Rust', 'Go', 'Java', 'SQL', 'React', 'Next.js',
  'FastAPI', 'Node.js', 'PostgreSQL', 'Redis', 'Kafka', 'Docker', 'Kubernetes', 'AWS',
  'GCP', 'Azure', 'Terraform', 'GraphQL', 'REST', 'Tailwind CSS', 'OpenTelemetry', 'CI/CD',
];

async function callGemini(apiKey, model, systemPrompt, userPrompt) {
  const candidates = Array.from(new Set([model || 'gemini-2.5-flash', 'gemini-2.5-flash', 'gemini-2.0-flash']));
  for (const targetModel of candidates) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    }
  }
  throw new Error('Gemini upstream failed across candidate models');
}

async function callOpenAiCompatible(apiKey, model, baseUrl, systemPrompt, userPrompt) {
  const endpoint = `${(baseUrl || 'https://api.openai.com/v1').replace(/\/$/, '')}/chat/completions`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Provider error (${res.status})`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? '{}';
}

async function tryInvokeLlm(body, systemPrompt, userPrompt) {
  const provider = (body.llmProvider || process.env.LLM_PROVIDER || 'gemini').toLowerCase();
  const model = body.llmModel || process.env.LLM_MODEL || 'gemini-2.5-flash';
  const apiKey =
    provider === 'gemini'
      ? process.env.GEMINI_API_KEY || ''
      : process.env.OPENAI_API_KEY || '';
  if (!apiKey) return null;

  try {
    const raw =
      provider === 'gemini'
        ? await callGemini(apiKey, model, systemPrompt, userPrompt)
        : await callOpenAiCompatible(apiKey, model, process.env.OPENAI_BASE_URL, systemPrompt, userPrompt);
    const cleaned = String(raw).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

function cloneResume(resume) {
  return JSON.parse(JSON.stringify(resume || {}));
}

function parsePlainResume(resumeText, additionalInfo, images) {
  const lines = String(resumeText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const name = lines[0] || 'Candidate Name';
  const contactLine = lines[1] || '';
  const email = contactLine.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] || '';
  const phone = contactLine.match(/(\+?\d[\d\s\-()]{6,}\d)/)?.[0] || '';
  const links = contactLine
    .split('|')
    .map((s) => s.trim())
    .filter((s) => /(github|linkedin|http|\.dev|\.io|\.com)/i.test(s) && !s.includes('@'));

  const sections = { summary: [], experience: [], projects: [], skills: [], education: [] };
  let active = 'summary';
  for (let i = 2; i < lines.length; i += 1) {
    const upper = lines[i].toUpperCase();
    if (upper === 'SUMMARY') { active = 'summary'; continue; }
    if (upper === 'EXPERIENCE') { active = 'experience'; continue; }
    if (upper === 'PROJECTS') { active = 'projects'; continue; }
    if (upper === 'SKILLS') { active = 'skills'; continue; }
    if (upper === 'EDUCATION') { active = 'education'; continue; }
    sections[active].push(lines[i]);
  }

  const experience = [];
  let currentExp = null;
  for (const line of sections.experience) {
    if (line.startsWith('- ') || line.startsWith('* ')) {
      if (currentExp) currentExp.bullets.push(line.slice(2).trim());
    } else if (line.includes('|')) {
      const parts = line.split('|').map((p) => p.trim());
      currentExp = {
        id: `exp-${experience.length + 1}`,
        role: parts[0] || 'Engineer',
        company: parts[1] || '',
        startDate: (parts[2] || '').split('-')[0]?.trim() || '2023',
        endDate: (parts[2] || '').split('-')[1]?.trim() || 'Present',
        location: parts[3] || '',
        bullets: [],
      };
      experience.push(currentExp);
    }
  }

  const projects = [];
  let currentProj = null;
  for (const line of sections.projects) {
    if (line.startsWith('- ') || line.startsWith('* ')) {
      if (currentProj) currentProj.bullets.push(line.slice(2).trim());
    } else {
      const [projName, stackRaw] = line.split('|').map((p) => p.trim());
      currentProj = {
        id: `proj-${projects.length + 1}`,
        name: projName || 'Project',
        techStack: stackRaw ? stackRaw.split(',').map((s) => s.trim()).filter(Boolean) : [],
        link: '',
        bullets: [],
      };
      projects.push(currentProj);
    }
  }

  const skillCategories = [];
  for (const line of sections.skills) {
    if (line.includes(':')) {
      const [cat, itemsRaw] = line.split(':', 2);
      skillCategories.push({
        name: cat.trim(),
        items: itemsRaw.split(',').map((s) => s.trim()).filter(Boolean),
      });
    }
  }
  if (skillCategories.length === 0) {
    const found = SKILL_LEXICON.filter((s) => resumeText.toLowerCase().includes(s.toLowerCase()));
    if (found.length) skillCategories.push({ name: 'Core Skills', items: found });
  }

  const education = sections.education.map((line) => {
    const parts = line.split('|').map((p) => p.trim());
    return {
      degree: parts[0] || line,
      institution: parts[1] || '',
      year: parts[2] || '',
      details: '',
    };
  });

  const extraBullets = String(additionalInfo || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-*]\s*/, '').trim())
    .filter(Boolean);
  const certifications = [];
  for (const item of extraBullets) {
    if (/certif|aws|gcp|azure/i.test(item)) {
      certifications.push(item);
    } else if (experience[0]) {
      experience[0].bullets.push(item);
    }
  }

  return {
    contact: { name, email, phone, location: '', links },
    summary: sections.summary.join(' '),
    experience,
    projects,
    skills: { categories: skillCategories },
    education,
    certifications,
    achievements: [],
    images: images || [],
  };
}

function applyOfflineChatEdit(currentResume, instruction) {
  const updated = cloneResume(currentResume);
  const text = String(instruction || '').trim();
  const lower = text.toLowerCase();
  const changes = [];

  if (lower.includes('image') && lower.includes('header')) {
    if (Array.isArray(updated.images) && updated.images.length > 0) {
      const before = updated.images[0].placement;
      updated.images[0].placement = 'header_avatar';
      changes.push({
        section: 'images',
        itemId: updated.images[0].id,
        before,
        after: 'header_avatar',
        rationale: 'Moved uploaded image to the header profile photo.',
      });
      return {
        updatedResume: updated,
        assistantMessage: 'Moved your uploaded image to the header profile photo.',
        changes,
      };
    }
  }

  const keywordMatch = text.match(/keyword\s+"([^"]+)"/i);
  if (keywordMatch) {
    const kw = keywordMatch[1].trim();
    const cats = updated.skills?.categories || [];
    if (cats.length > 0 && !cats.some((c) => c.items.some((i) => i.toLowerCase() === kw.toLowerCase()))) {
      cats[0].items.push(kw);
      changes.push({
        section: 'skills',
        itemId: cats[0].name,
        before: cats[0].items.slice(0, -1).join(', '),
        after: cats[0].items.join(', '),
        rationale: `Added "${kw}" to ${cats[0].name}.`,
      });
    }
    if (updated.experience?.[0]?.bullets?.length) {
      const before = updated.experience[0].bullets[0];
      if (!before.toLowerCase().includes(kw.toLowerCase())) {
        const after = before.replace(/\.$/, '') + ` leveraging ${kw}.`.replace('leveraging', 'using');
        updated.experience[0].bullets[0] = after;
        changes.push({
          section: 'experience',
          itemId: updated.experience[0].id,
          before,
          after,
          rationale: `Wove "${kw}" into your lead experience bullet.`,
        });
      }
    }
    return {
      updatedResume: updated,
      assistantMessage: `Added "${kw}" to your skills and experience.`,
      changes,
    };
  }

  if (lower.includes('project')) {
    const body = text.replace(/^add\s+(a\s+)?(new\s+)?project\s*:?\s*/i, '').trim() || text;
    const [rawTitle, rawRest] = body.split(/\s+using\s+|\s+with\s+|\s+-\s+/i, 2);
    const tech = rawRest
      ? rawRest.split(/,|and/).map((s) => s.trim().replace(/\.$/, '')).filter(Boolean)
      : [];
    const newProject = {
      id: `proj-${(updated.projects?.length || 0) + 1}`,
      name: (rawTitle || 'New Project').trim(),
      techStack: tech,
      link: '',
      bullets: [`Engineered ${(rawTitle || 'application').trim()}${tech.length ? ` using ${tech.join(', ')}` : ''}.`],
    };
    updated.projects = [...(updated.projects || []), newProject];
    changes.push({
      section: 'projects',
      itemId: newProject.id,
      before: '',
      after: `${newProject.name}: ${newProject.bullets[0]}`,
      rationale: 'Added new project from your instruction.',
    });
    return {
      updatedResume: updated,
      assistantMessage: `Added project "${newProject.name}" to your resume.`,
      changes,
    };
  }

  if (lower.includes('cert')) {
    const certName = text.replace(/^add\s+(my\s+)?/i, '').trim();
    updated.certifications = [...(updated.certifications || []), certName];
    changes.push({
      section: 'certifications',
      itemId: `cert-${updated.certifications.length}`,
      before: '',
      after: certName,
      rationale: 'Added certification entry.',
    });
    return {
      updatedResume: updated,
      assistantMessage: `Added "${certName}" to Certifications.`,
      changes,
    };
  }

  if (lower.includes('summary')) {
    const before = updated.summary || '';
    const after = `${before.replace(/\.$/, '')}. Proven track record delivering measurable backend performance and reliable production systems.`;
    updated.summary = after;
    changes.push({
      section: 'summary',
      itemId: 'summary',
      before,
      after,
      rationale: 'Sharpened summary around measurable impact.',
    });
    return {
      updatedResume: updated,
      assistantMessage: 'Sharpened your executive summary.',
      changes,
    };
  }

  if (lower.includes('skill')) {
    const cleaned = text.replace(/^add\s+(skills?\s*:?\s*)?/i, '').trim();
    const items = cleaned.split(/,|and/).map((s) => s.trim()).filter(Boolean);
    if (!updated.skills?.categories?.length) {
      updated.skills = { categories: [{ name: 'Skills', items: [] }] };
    }
    const before = updated.skills.categories[0].items.join(', ');
    updated.skills.categories[0].items.push(...items);
    changes.push({
      section: 'skills',
      itemId: updated.skills.categories[0].name,
      before,
      after: updated.skills.categories[0].items.join(', '),
      rationale: 'Added requested skills.',
    });
    return {
      updatedResume: updated,
      assistantMessage: `Added ${items.join(', ')} to Skills.`,
      changes,
    };
  }

  // Default: add as a new bullet in experience[0] or achievements
  const bulletText = text.replace(/^add\s+/i, '').trim();
  const formatted = bulletText.charAt(0).toUpperCase() + bulletText.slice(1).replace(/\.?$/, '.');
  if (updated.experience?.[0]) {
    updated.experience[0].bullets = [...updated.experience[0].bullets, formatted];
    changes.push({
      section: 'experience',
      itemId: updated.experience[0].id,
      before: '',
      after: formatted,
      rationale: 'Added new bullet to most recent experience.',
    });
    return {
      updatedResume: updated,
      assistantMessage: `Added "${formatted}" to ${updated.experience[0].role}.`,
      changes,
    };
  }

  updated.achievements = [...(updated.achievements || []), formatted];
  changes.push({
    section: 'achievements',
    itemId: `ach-${updated.achievements.length}`,
    before: '',
    after: formatted,
    rationale: 'Added achievement entry.',
  });
  return {
    updatedResume: updated,
    assistantMessage: `Added "${formatted}" to Achievements.`,
    changes,
  };
}

export default async function handler(req) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/\.netlify\/functions\/api/, '').replace(/^\/api/, '');

  if (url.searchParams.get('force_backup') === '1') {
    const targetUrl = new URL(`/api${path}${url.search}`, BACKUP_ORIGIN);
    targetUrl.searchParams.delete('force_backup');
    const init = { method: req.method, headers: new Headers(req.headers), signal: AbortSignal.timeout(10000) };
    init.headers.delete('host');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      init.body = await req.arrayBuffer();
    }
    const backupRes = await fetch(targetUrl.toString(), init);
    const headers = new Headers(backupRes.headers);
    headers.set('X-FolioPress-Upstream', 'backup-failover');
    return new Response(backupRes.body, { status: backupRes.status, headers });
  }

  if (req.method === 'GET' && path === '/failover-status') {
    const backupOk = await fetch(`${BACKUP_ORIGIN}/api/health`, { signal: AbortSignal.timeout(5000) })
      .then((r) => r.ok)
      .catch(() => false);
    return Response.json({
      activeLink: url.origin,
      primary: { role: 'primary', healthy: true },
      backup: { role: 'backup', origin: BACKUP_ORIGIN, healthy: backupOk },
      failoverReady: backupOk,
    });
  }

  if (req.method === 'GET' && path === '/health') {
    return Response.json({
      status: 'ok',
      runtime: 'netlify-functions',
      provider: process.env.LLM_PROVIDER || 'gemini',
      model: process.env.LLM_MODEL || 'gemini-2.5-flash-lite',
      workerHealthy: true,
    });
  }

  if (req.method !== 'POST') {
    return Response.json({ detail: 'Method not allowed' }, { status: 405 });
  }

  try {
    if (path === '/parse-file') {
      const form = await req.formData();
      const file = form.get('file');
      if (!file || typeof file.text !== 'function') {
        return Response.json({ detail: 'No file uploaded.' }, { status: 400 });
      }
      const text = await file.text();
      return Response.json({ filename: file.name || 'resume.txt', text });
    }

    const body = await req.json();

    if (path === '/export/pdf') {
      const pdfBytes = buildResumePdf(body.resume, body.template, body.density, body.fontStyle, body.typography);
      return new Response(pdfBytes, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="tailored-resume.pdf"',
        },
      });
    }

    if (path === '/export/docx') {
      const docxBytes = buildResumeDocx(body.resume);
      return new Response(docxBytes, {
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': 'attachment; filename="tailored-resume.docx"',
        },
      });
    }

    if (path === '/rewrite-bullet') {
      if (!String(body.bullet || '').trim()) {
        return Response.json({ detail: 'bullet must not be empty.' }, { status: 400 });
      }
      const llm = await tryInvokeLlm(
        body,
        'Return JSON {"variations":[{"label":"Impact & Metrics","rewritten":"...","rationale":"..."}],"metricPrompt":"..."} with 3 truthful variations.',
        JSON.stringify(body),
      );
      if (llm) return Response.json(llm);

      const b = String(body.bullet).trim().replace(/^(worked on|helped with|responsible for)\s+/i, '');
      return Response.json({
        variations: [
          { label: 'Impact & Metrics', rewritten: `Engineered ${b.replace(/\.$/, '')} with measurable latency and reliability gains.`, rationale: 'Strong action verb + outcome framing.' },
          { label: 'Leadership & Ownership', rewritten: `Led end-to-end delivery of ${b.replace(/\.$/, '')}.`, rationale: 'Highlights ownership.' },
          { label: 'Concise ATS', rewritten: `Delivered ${b.replace(/\.$/, '')}.`, rationale: 'Compact ATS phrasing.' },
        ],
        metricPrompt: 'What percentage improvement, latency reduction, or user scale did you achieve?',
      });
    }

    if (path === '/rewrite-summary') {
      const llm = await tryInvokeLlm(
        body,
        'Return JSON {"summary":"...","rationale":"..."} rewriting the resume summary in the requested tone.',
        JSON.stringify(body),
      );
      if (llm) return Response.json(llm);
      return Response.json({
        summary: `${body.resume?.summary || 'Software Engineer'} Focused on ${body.tone || 'impact'}-driven architecture and measurable delivery.`,
        rationale: `Updated summary for ${body.tone || 'impact'} tone.`,
      });
    }

    if (path === '/chat-edit') {
      const llm = await tryInvokeLlm(
        body,
        'You are an interactive AI Resume Editor. Apply the user instruction to currentResume and return JSON {"updatedResume": <ResumeData>, "assistantMessage": "...", "changes": [{"section":"...","itemId":"...","before":"...","after":"...","rationale":"..."}]}.',
        JSON.stringify({ currentResume: body.currentResume, instruction: body.instruction, jobDescription: body.jobDescription }),
      );
      if (llm) return Response.json(llm);
      return Response.json(applyOfflineChatEdit(body.currentResume, body.instruction));
    }

    if (path === '/analyze') {
      const llm = await tryInvokeLlm(
        body,
        'Parse resumeText + additionalInfo into {"parsedResume": <ResumeData>, "gapAnalysis": {"matchScore": 0-100, "matchedKeywords": [], "missingKeywords": [], "clarifyingQuestions": [{"id":"q1","question":"...","hint":"..."}]}}.',
        JSON.stringify(body),
      );
      if (llm) return Response.json(llm);

      const parsedResume = parsePlainResume(body.resumeText, body.additionalInfo, body.images);
      const jdLower = String(body.jobDescription || '').toLowerCase();
      const resumeLower = `${body.resumeText || ''} ${body.additionalInfo || ''}`.toLowerCase();
      const jdSkills = SKILL_LEXICON.filter((s) => jdLower.includes(s.toLowerCase()));
      const matchedKeywords = jdSkills.filter((s) => resumeLower.includes(s.toLowerCase()));
      const missingKeywords = jdSkills.filter((s) => !matchedKeywords.includes(s));
      const matchScore = jdSkills.length ? Math.round((matchedKeywords.length / jdSkills.length) * 100) : 72;

      return Response.json({
        parsedResume,
        gapAnalysis: {
          matchScore,
          matchedKeywords,
          missingKeywords,
          clarifyingQuestions: [
            { id: 'q1', question: 'What measurable latency, revenue, or scale metric did your top project achieve?', hint: 'e.g. 40% faster p95, 10k daily users' },
            { id: 'q2', question: 'Which missing JD tools have you used in production or side projects?', hint: missingKeywords.slice(0, 3).join(', ') || 'Docker, AWS, Redis' },
          ],
        },
      });
    }

    if (path === '/tailor') {
      const llm = await tryInvokeLlm(
        body,
        'Tailor parsedResume to jobDescription incorporating answers. Return JSON {"tailoredResume": <ResumeData>, "changes": [], "atsReport": {"overallScore": 85, "pageEstimate": 1, "warnings": [], "sectionOrder": ["summary","experience","projects","skills","education"]}}.',
        JSON.stringify(body),
      );
      if (llm) return Response.json(llm);

      const tailored = cloneResume(body.parsedResume);
      const changes = [];
      for (const ans of body.answers || []) {
        if (ans.answer && tailored.experience?.[0]) {
          tailored.experience[0].bullets.push(ans.answer.trim());
          changes.push({
            section: 'experience',
            itemId: tailored.experience[0].id,
            before: '',
            after: ans.answer.trim(),
            rationale: 'Incorporated clarifying answer.',
          });
        }
      }
      return Response.json({
        tailoredResume: tailored,
        changes,
        atsReport: {
          overallScore: 84,
          pageEstimate: 1,
          warnings: [],
          sectionOrder: ['summary', 'experience', 'projects', 'skills', 'education'],
        },
      });
    }

    if (path === '/executive-brief' && !body.resume) {
      return Response.json({ detail: [{ type: 'missing', loc: ['body', 'resume'], msg: 'Field required' }] }, { status: 422 });
    }

    const llm = await tryInvokeLlm(
      body,
      `You are an expert ATS Resume Strategist handling endpoint ${path}. Return ONLY valid JSON matching the expected schema. Never invent facts.`,
      JSON.stringify(body),
    );
    if (llm) return Response.json(llm);

    if (path === '/cover-letter') {
      const topRole = body.resume?.experience?.[0];
      const secondRole = body.resume?.experience?.[1];
      const roleTitle = body.preferences?.targetRole || topRole?.role || 'Engineering Role';
      const skills = (body.resume?.skills || []).slice(0, 6).join(', ');
      const topBullet = topRole?.bullets?.[0] || 'Delivered reliable production systems with measurable impact.';
      const secondBullet = topRole?.bullets?.[1] || secondRole?.bullets?.[0] || 'Collaborated closely across engineering and product to ship features on schedule.';
      return Response.json({
        subject: `Application: ${roleTitle} - ${body.resume?.contact?.name || 'Candidate'}`,
        salutation: 'Dear Hiring Team,',
        paragraphs: [
          `I am writing to apply for the ${roleTitle} position. ${body.resume?.summary || `I bring hands-on experience delivering production software and measurable business outcomes.`}`,
          `Most recently as ${topRole?.role || 'a key contributor'}${topRole?.company ? ` at ${topRole.company}` : ''}, I focused on high-impact execution: ${topBullet} ${secondBullet}`,
          skills
            ? `My core toolkit includes ${skills}, and I would welcome the chance to discuss how this background fits your team's roadmap.`
            : `I would welcome the opportunity to discuss how my background aligns with your team's priorities.`,
        ],
        closing: 'Sincerely,',
        signature: body.resume?.contact?.name || 'Candidate',
        isOfflineDraft: true,
      });
    }

    if (path === '/interview-prep') {
      return Response.json({
        questions: [
          {
            category: 'technical',
            question: `Walk through the architecture of ${body.resume?.projects?.[0]?.name || 'your recent system'}.`,
            whyAsked: 'Evaluates system design depth.',
            talkingPoint: body.resume?.projects?.[0]?.bullets?.[0] || 'Highlight latency and reliability trade-offs.',
          },
          {
            category: 'behavioral',
            question: 'Tell me about a time you improved an underperforming service or workflow.',
            whyAsked: 'Probes ownership and impact.',
            talkingPoint: body.resume?.experience?.[0]?.bullets?.[0] || 'Use STAR framing with metrics.',
          },
        ],
      });
    }

    if (path === '/linkedin-optimize') {
      return Response.json({
        headlines: [`${body.resume?.experience?.[0]?.role || 'Software Engineer'} | Python, TypeScript & Cloud Systems`],
        aboutSection: body.resume?.summary || 'Software engineer focused on reliable backend and full-stack systems.',
        topSkills: (body.resume?.skills?.categories || []).flatMap((c) => c.items).slice(0, 8),
        experienceHighlights: (body.resume?.experience?.[0]?.bullets || []).slice(0, 3),
      });
    }

    if (path === '/executive-brief') {
      return Response.json({
        seniorityBand: 'Mid-to-Senior Engineer',
        positioningStatement: body.resume?.summary || 'Engineer focused on measurable system performance.',
        leverageAnchors: (body.resume?.experience?.[0]?.bullets || []).slice(0, 3),
        scopeFramingTips: ['Lead with quantified latency, throughput, or cost metrics.'],
        recruiterScreenHook: `I am ${body.resume?.contact?.name || 'a software engineer'} specializing in ${body.preferences?.focusAreas || 'backend and full-stack engineering'}.`,
      });
    }

    if (path === '/fetch-job-url') {
      const rawUrl = String(body.url || '').trim();
      let parsedUrl;
      try {
        parsedUrl = new URL(rawUrl);
      } catch {
        return Response.json({ detail: 'Invalid job URL.' }, { status: 400 });
      }
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        return Response.json({ detail: 'Only HTTP/HTTPS URLs are supported.' }, { status: 400 });
      }
      const host = parsedUrl.hostname.toLowerCase();
      if (host === 'localhost' || host === '127.0.0.1' || host.startsWith('10.') || host.startsWith('192.168.') || host === '169.254.169.254') {
        return Response.json({ detail: 'Private or local network URLs are not allowed.' }, { status: 400 });
      }
      try {
        const pageRes = await fetch(parsedUrl.toString(), {
          headers: { 'User-Agent': 'FolioPress-JobImporter/1.0' },
          signal: AbortSignal.timeout(8000),
        });
        if (!pageRes.ok) {
          return Response.json({ detail: `Target job page returned HTTP ${pageRes.status}.` }, { status: 400 });
        }
        const html = await pageRes.text();
        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : parsedUrl.hostname;
        const text = html
          .replace(/<script[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<[^>]+>/g, '\n')
          .replace(/&nbsp;/gi, ' ')
          .replace(/&amp;/gi, '&')
          .replace(/\n{2,}/g, '\n')
          .replace(/[ \t]{2,}/g, ' ')
          .trim()
          .slice(0, 6000);
        return Response.json({ title, url: parsedUrl.toString(), description: text });
      } catch (err) {
        return Response.json({ detail: `Could not fetch job URL (${err instanceof Error ? err.message : 'timeout'}). Paste description directly.` }, { status: 400 });
      }
    }

    if (path === '/translate-resume') {
      const targetLang = String(body.targetLanguage || 'Spanish').trim();
      const llm = await tryInvokeLlm(
        body,
        `Translate all user-facing resume prose (summary, role titles, bullets, degree, achievements) into ${targetLang} while preserving the exact JSON structure, proper nouns, company names, emails, URLs, and numeric metrics.`,
        JSON.stringify(body.resume || {}),
      );
      if (llm && llm.contact) {
        return Response.json({ translatedResume: llm, language: targetLang });
      }
      return Response.json({
        translatedResume: {
          ...(body.resume || {}),
          summary: `[${targetLang}] ${body.resume?.summary || ''}`.trim(),
        },
        language: targetLang,
        note: 'Connect an LLM key in Model Settings for full neural translation.',
      });
    }

    if (path === '/interview-feedback') {
      const question = String(body.question || '').trim();
      const answer = String(body.answer || '').trim();
      if (!answer) {
        return Response.json({ detail: 'Answer must not be empty.' }, { status: 400 });
      }
      const llm = await tryInvokeLlm(
        body,
        'Evaluate the candidate interview answer using the STAR rubric. Return JSON {"score": 0-100, "strengths": ["..."], "improvements": ["..."], "sampleUpgrade": "..."}.',
        JSON.stringify({ question, answer, jobDescription: body.jobDescription || '' }),
      );
      if (llm && typeof llm.score === 'number') {
        return Response.json(llm);
      }
      const hasNumbers = /\d+%|\$\d+|\d+x|\d+ms|\d+/.test(answer);
      const wordCount = answer.split(/\s+/).filter(Boolean).length;
      const score = Math.min(96, 48 + (hasNumbers ? 22 : 0) + (wordCount >= 40 ? 18 : 8));
      return Response.json({
        score,
        strengths: [
          wordCount >= 40 ? 'Good level of detail and narrative pacing.' : 'Concise response structure.',
          hasNumbers ? 'Includes concrete quantified metrics.' : 'Clear ownership framing.',
        ],
        improvements: [
          hasNumbers ? 'Connect your result even more explicitly to business impact.' : 'Add at least one quantified metric (%, $, latency, or scale).',
          wordCount < 40 ? 'Expand Situation and Action steps using STAR framing.' : 'Keep the closing Result under 2 crisp sentences.',
        ],
        sampleUpgrade: `${answer} This resulted in a measurable 35% improvement in team delivery speed and reliability.`,
      });
    }

    if (path === '/outreach-email') {
      const llm = await tryInvokeLlm(
        body,
        'Generate 3 concise outreach messages grounded in the candidate resume and target role: JSON {"inmail": {"subject": "...", "body": "..."}, "referral": {"subject": "...", "body": "..."}, "thankYou": {"subject": "...", "body": "..."}}.',
        JSON.stringify(body),
      );
      if (llm && llm.inmail) return Response.json(llm);

      const name = body.resume?.contact?.name || 'Candidate';
      const role = body.preferences?.targetRole || body.resume?.experience?.[0]?.role || 'Software Engineer';
      const topBullet = body.resume?.experience?.[0]?.bullets?.[0] || 'Delivered measurable production system improvements.';
      return Response.json({
        inmail: {
          subject: `${role} Application - ${name}`,
          body: `Hi Hiring Team,\n\nI noticed you are hiring for ${role}. Recently, I ${topBullet.charAt(0).toLowerCase() + topBullet.slice(1)} Would welcome a brief 10-minute chat to share how I can help your team.\n\nBest,\n${name}`,
        },
        referral: {
          subject: `Quick question about ${role} role`,
          body: `Hi,\n\nI am applying for the ${role} opening and saw your work on the team. My background includes: ${topBullet} If you are open to it, I would appreciate a referral or any team context.\n\nThanks,\n${name}`,
        },
        thankYou: {
          subject: `Thank you - ${role} conversation`,
          body: `Hi,\n\nThank you for speaking with me about the ${role} role. Our discussion around system reliability aligned closely with my experience (${topBullet}). Looking forward to next steps.\n\nBest,\n${name}`,
        },
      });
    }

    if (path === '/skill-gap-projects') {
      const missing = Array.isArray(body.missingKeywords) ? body.missingKeywords.slice(0, 6) : [];
      const llm = await tryInvokeLlm(
        body,
        'Generate 2 weekend portfolio mini-projects that prove the missing skills. Return JSON {"projects": [{"title": "...", "skillsCovered": ["..."], "weekendPlan": "...", "resumeBullet": "..."}]}.',
        JSON.stringify({ missingKeywords: missing, targetRole: body.preferences?.targetRole || '' }),
      );
      if (llm && Array.isArray(llm.projects)) return Response.json(llm);

      const skillsA = missing.slice(0, 3);
      const skillsB = missing.slice(3, 6);
      return Response.json({
        projects: [
          {
            title: `${skillsA[0] || 'Cloud'} Telemetry & Benchmark Service`,
            skillsCovered: skillsA.length ? skillsA : ['Docker', 'Redis', 'Observability'],
            weekendPlan: 'Build a containerized API with automated load testing, structured metrics, and a live health dashboard.',
            resumeBullet: `Engineered a benchmarked ${(skillsA.join(', ') || 'Docker & Redis')} service handling 5k req/s with sub-30ms p95 latency.`,
          },
          {
            title: `${skillsB[0] || 'Distributed'} Event Pipeline Demo`,
            skillsCovered: skillsB.length ? skillsB : ['Kafka', 'PostgreSQL', 'CI/CD'],
            weekendPlan: 'Implement an idempotent queue worker with dead-letter retry handling and GitHub Actions integration tests.',
            resumeBullet: `Built an idempotent ${(skillsB.join(', ') || 'event-driven')} pipeline with 100% automated integration test coverage.`,
          },
        ],
      });
    }

    return Response.json({ detail: `Unsupported endpoint ${path}` }, { status: 404 });
  } catch (err) {
    return Response.json({ detail: err instanceof Error ? err.message : 'Request failed' }, { status: 400 });
  }
}
