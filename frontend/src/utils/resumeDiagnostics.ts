import type { ResumeData } from '../types/resume';

export interface VerbRepetitionFinding {
  verb: string;
  count: number;
  locations: Array<{ section: 'experience' | 'projects'; itemIdx: number; bulletIdx: number; text: string }>;
  suggestions: string[];
}

const VERB_ALTERNATIVES: Record<string, string[]> = {
  built: ['Engineered', 'Architected', 'Delivered', 'Implemented'],
  created: ['Designed', 'Launched', 'Established', 'Developed'],
  managed: ['Directed', 'Orchestrated', 'Led', 'Supervised'],
  led: ['Spearheaded', 'Directed', 'Mentored', 'Championed'],
  helped: ['Accelerated', 'Enabled', 'Streamlined', 'Supported'],
  worked: ['Collaborated', 'Executed', 'Delivered', 'Contributed'],
  improved: ['Optimized', 'Elevated', 'Reduced', 'Transformed'],
  made: ['Produced', 'Formulated', 'Built', 'Generated'],
  used: ['Applied', 'Integrated', 'Deployed', 'Adopted'],
  developed: ['Engineered', 'Crafted', 'Shipped', 'Formulated'],
};

export function detectRepeatedVerbs(resume: ResumeData): VerbRepetitionFinding[] {
  const counts = new Map<string, VerbRepetitionFinding['locations']>();

  const scan = (section: 'experience' | 'projects', items: Array<{ bullets: string[] }>) => {
    items.forEach((item, itemIdx) => {
      item.bullets.forEach((text, bulletIdx) => {
        const firstWord = text.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '');
        if (!firstWord || firstWord.length < 3) return;
        const list = counts.get(firstWord) ?? [];
        list.push({ section, itemIdx, bulletIdx, text });
        counts.set(firstWord, list);
      });
    });
  };

  scan('experience', resume.experience);
  scan('projects', resume.projects);

  const findings: VerbRepetitionFinding[] = [];
  for (const [verb, locations] of counts.entries()) {
    if (locations.length >= 2) {
      findings.push({
        verb,
        count: locations.length,
        locations,
        suggestions: VERB_ALTERNATIVES[verb] ?? ['Spearheaded', 'Engineered', 'Delivered', 'Optimized'],
      });
    }
  }
  return findings.sort((a, b) => b.count - a.count);
}

export interface ResumeVersionDiff {
  summaryChanged: boolean;
  addedSkills: string[];
  removedSkills: string[];
  experienceCountDelta: number;
  bulletChanges: Array<{ role: string; added: string[]; removed: string[] }>;
}

export function diffResumeVersions(base: ResumeData, current: ResumeData): ResumeVersionDiff {
  const baseSkills = new Set(base.skills.categories.flatMap((c) => c.items));
  const curSkills = new Set(current.skills.categories.flatMap((c) => c.items));

  const addedSkills = [...curSkills].filter((s) => !baseSkills.has(s));
  const removedSkills = [...baseSkills].filter((s) => !curSkills.has(s));

  const bulletChanges: ResumeVersionDiff['bulletChanges'] = [];
  current.experience.forEach((exp, idx) => {
    const prevExp = base.experience[idx];
    const prevSet = new Set(prevExp?.bullets ?? []);
    const curSet = new Set(exp.bullets);
    const added = exp.bullets.filter((b) => !prevSet.has(b));
    const removed = (prevExp?.bullets ?? []).filter((b) => !curSet.has(b));
    if (added.length > 0 || removed.length > 0) {
      bulletChanges.push({ role: `${exp.role} (${exp.company})`, added, removed });
    }
  });

  return {
    summaryChanged: base.summary.trim() !== current.summary.trim(),
    addedSkills,
    removedSkills,
    experienceCountDelta: current.experience.length - base.experience.length,
    bulletChanges,
  };
}

export function buildAutofillProfile(resume: ResumeData) {
  const nameParts = resume.contact.name.trim().split(/\s+/);
  const firstName = nameParts[0] ?? '';
  const lastName = nameParts.slice(1).join(' ');
  const linkedin = resume.contact.links.find((l) => /linkedin/i.test(l)) ?? '';
  const github = resume.contact.links.find((l) => /github/i.test(l)) ?? '';
  const portfolio = resume.contact.links.find((l) => !/linkedin|github/i.test(l)) ?? '';

  return {
    schema: 'foliopress-autofill-v1',
    personal: {
      fullName: resume.contact.name,
      firstName,
      lastName,
      email: resume.contact.email,
      phone: resume.contact.phone,
      location: resume.contact.location,
      linkedin,
      github,
      portfolio,
    },
    summary: resume.summary,
    workHistory: resume.experience.map((e) => ({
      company: e.company,
      title: e.role,
      location: e.location,
      startDate: e.startDate,
      endDate: e.endDate,
      description: e.bullets.join('\n'),
    })),
    education: resume.education.map((ed) => ({
      school: ed.institution,
      degree: ed.degree,
      graduationYear: ed.year,
    })),
    skills: resume.skills.categories.flatMap((c) => c.items),
  };
}

async function deriveAesKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  const saltCopy = new Uint8Array(salt);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltCopy, iterations: 100000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptResumeBackup(resume: ResumeData, passphrase: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(passphrase, salt);
  const plain = new TextEncoder().encode(JSON.stringify(resume));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
  const toB64 = (arr: Uint8Array) => btoa(String.fromCharCode(...arr));
  return JSON.stringify({
    format: 'foliopress-encrypted-v1',
    salt: toB64(salt),
    iv: toB64(iv),
    ciphertext: toB64(cipher),
  });
}

export async function decryptResumeBackup(payloadJson: string, passphrase: string): Promise<ResumeData> {
  const parsed = JSON.parse(payloadJson) as { format?: string; salt?: string; iv?: string; ciphertext?: string };
  if (parsed.format !== 'foliopress-encrypted-v1' || !parsed.salt || !parsed.iv || !parsed.ciphertext) {
    throw new Error('Invalid encrypted FolioPress backup file.');
  }
  const fromB64 = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const salt = fromB64(parsed.salt);
  const iv = fromB64(parsed.iv);
  const cipher = fromB64(parsed.ciphertext);
  const key = await deriveAesKey(passphrase, salt);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher);
  return JSON.parse(new TextDecoder().decode(plain)) as ResumeData;
}
