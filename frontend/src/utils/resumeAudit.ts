import type { BulletTarget, GapAnalysisResult, ResumeData } from '../types/resume';

export interface AuditBulletIssue extends BulletTarget {
  reasons: string[];
}

export interface ResumeAuditReport {
  overallScore: number;
  pillars: {
    keywordMatch: number;
    quantifiedImpact: number;
    actionVerbs: number;
    atsStructure: number;
  };
  stats: {
    totalBullets: number;
    quantifiedBullets: number;
    strongVerbBullets: number;
    weakPhrasesCount: number;
    summaryWordCount: number;
    totalWordCount: number;
    avgBulletWords: number;
    estimatedPages: number;
    buzzwordsFound: string[];
    readabilityVerdict: string;
  };
  flaggedBullets: AuditBulletIssue[];
  checklist: { label: string; passed: boolean; detail: string }[];
}

const WEAK_PHRASES = [
  'responsible for',
  'helped with',
  'worked on',
  'assisted with',
  'assisted in',
  'duties included',
  'tasked with',
  'participated in',
  'involved in',
];

const CLICHE_BUZZWORDS = [
  'synergy',
  'team player',
  'hard worker',
  'self-starter',
  'detail-oriented',
  'results-driven',
  'go-getter',
  'think outside the box',
  'dynamic',
  'passionate',
  'proven track record',
];

const METRIC_REGEX = /(\d+%|\$\d+|\d+\+|\d+(?:x|ms|s|k|m|b|hrs?|days?|yrs?|mb|gb|tb|rps|qps)\b|\b\d{2,}\b|\b\d+\.\d+)/i;

const STRONG_VERB_STARTS = new Set([
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'championed',
  'consolidated', 'created', 'cut', 'decreased', 'delivered', 'designed',
  'developed', 'devised', 'directed', 'drove', 'eliminated', 'engineered',
  'established', 'expanded', 'expedited', 'founded', 'generated', 'grew',
  'implemented', 'improved', 'increased', 'initiated', 'innovated', 'integrated',
  'launched', 'led', 'managed', 'mentored', 'migrated', 'modernized',
  'negotiated', 'optimized', 'orchestrated', 'overhauled', 'pioneered',
  'planned', 'produced', 'reduced', 'reengineered', 'refactored', 'resolved',
  'scaled', 'secured', 'shipped', 'simplified', 'spearheaded', 'standardized',
  'streamlined', 'strengthened', 'transformed', 'unified', 'upgraded',
]);

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function auditResume(
  resume: ResumeData,
  gapAnalysis: GapAnalysisResult | null,
): ResumeAuditReport {
  const bullets: BulletTarget[] = [];

  resume.experience.forEach((exp, itemIndex) => {
    exp.bullets.forEach((text, bulletIndex) => {
      if (text.trim()) {
        bullets.push({
          section: 'experience',
          itemIndex,
          bulletIndex,
          role: exp.role,
          company: exp.company,
          text,
        });
      }
    });
  });

  resume.projects.forEach((proj, itemIndex) => {
    proj.bullets.forEach((text, bulletIndex) => {
      if (text.trim()) {
        bullets.push({
          section: 'projects',
          itemIndex,
          bulletIndex,
          role: proj.name,
          company: 'Project',
          text,
        });
      }
    });
  });

  let quantifiedBullets = 0;
  let strongVerbBullets = 0;
  let weakPhrasesCount = 0;
  const flaggedBullets: AuditBulletIssue[] = [];

  for (const item of bullets) {
    const reasons: string[] = [];
    const lower = item.text.toLowerCase().trim();
    const firstWord = lower.replace(/[^a-z\s]/g, '').split(/\s+/)[0] ?? '';

    const hasMetric = METRIC_REGEX.test(item.text);
    if (hasMetric) {
      quantifiedBullets += 1;
    } else {
      reasons.push('Missing quantified metric (%, $, scale)');
    }

    const hasWeakPhrase = WEAK_PHRASES.some((phrase) => lower.includes(phrase));
    if (hasWeakPhrase) {
      weakPhrasesCount += 1;
      reasons.push('Contains passive duty phrasing');
    }

    const startsStrong = STRONG_VERB_STARTS.has(firstWord);
    if (startsStrong && !hasWeakPhrase) {
      strongVerbBullets += 1;
    } else if (!hasWeakPhrase) {
      reasons.push('Start with a stronger action verb');
    }

    const words = countWords(item.text);
    if (words > 34) {
      reasons.push(`Too long (${words} words; aim for <= 30)`);
    } else if (words < 7) {
      reasons.push(`Too brief (${words} words; add outcome)`);
    }

    if (reasons.length > 0) {
      flaggedBullets.push({ ...item, reasons });
    }
  }

  const totalBullets = bullets.length;
  const quantifiedImpact = totalBullets
    ? Math.round((quantifiedBullets / totalBullets) * 100)
    : 0;
  const actionVerbs = totalBullets
    ? Math.round((strongVerbBullets / totalBullets) * 100)
    : 0;

  const summaryWordCount = countWords(resume.summary);
  const allSkillsCount = resume.skills.categories.reduce(
    (sum, category) => sum + category.items.length,
    0,
  );

  const checklist = [
    {
      label: 'Contact header complete',
      passed: Boolean(resume.contact.name && resume.contact.email && resume.contact.phone),
      detail: 'Name, email, and phone present for ATS parsing',
    },
    {
      label: 'Focused summary (25-65 words)',
      passed: summaryWordCount >= 25 && summaryWordCount <= 75,
      detail: `Currently ${summaryWordCount} words`,
    },
    {
      label: 'Quantified impact (>= 50% bullets)',
      passed: totalBullets > 0 && quantifiedImpact >= 50,
      detail: `${quantifiedBullets}/${totalBullets} bullets include metrics`,
    },
    {
      label: 'Zero passive duty phrasing',
      passed: weakPhrasesCount === 0,
      detail: weakPhrasesCount === 0 ? 'Clean active voice' : `${weakPhrasesCount} weak phrases found`,
    },
    {
      label: 'Core skills indexed (>= 6 skills)',
      passed: allSkillsCount >= 6,
      detail: `${allSkillsCount} skills listed`,
    },
  ];

  const passedCount = checklist.filter((c) => c.passed).length;
  const atsStructure = Math.round((passedCount / checklist.length) * 100);
  const keywordMatch = gapAnalysis ? gapAnalysis.matchScore : atsStructure;

  const overallScore = Math.round(
    keywordMatch * 0.35 +
      quantifiedImpact * 0.25 +
      actionVerbs * 0.2 +
      atsStructure * 0.2,
  );

  const totalWordCount =
    countWords(resume.summary) +
    bullets.reduce((acc, b) => acc + countWords(b.text), 0) +
    allSkillsCount * 2;
  const estimatedPages = Math.max(1, Math.ceil(totalWordCount / 460));

  const avgBulletWords = totalBullets
    ? Math.round(bullets.reduce((acc, b) => acc + countWords(b.text), 0) / totalBullets)
    : 0;

  const fullTextLower = `${resume.summary} ${bullets.map((b) => b.text).join(' ')}`.toLowerCase();
  const buzzwordsFound = CLICHE_BUZZWORDS.filter((bw) => fullTextLower.includes(bw));
  const readabilityVerdict =
    avgBulletWords === 0
      ? 'No bullets yet'
      : avgBulletWords <= 24
        ? 'Crisp executive scan'
        : avgBulletWords <= 32
          ? 'Balanced detail'
          : 'Dense (trim bullets)';

  return {
    overallScore,
    pillars: {
      keywordMatch,
      quantifiedImpact,
      actionVerbs,
      atsStructure,
    },
    stats: {
      totalBullets,
      quantifiedBullets,
      strongVerbBullets,
      weakPhrasesCount,
      summaryWordCount,
      totalWordCount,
      avgBulletWords,
      estimatedPages,
      buzzwordsFound,
      readabilityVerdict,
    },
    flaggedBullets,
    checklist,
  };
}
