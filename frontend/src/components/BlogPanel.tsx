import { ArrowLeft, BookOpen, Clock, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

interface GuideArticle {
  id: string;
  category: 'ATS' | 'Writing' | 'Design' | 'Workflow';
  title: string;
  readTime: string;
  summary: string;
  takeaways: string[];
  sections: { heading: string; body: string }[];
}

const GUIDE_ARTICLES: GuideArticle[] = [
  {
    id: 'ats-parsing-reality',
    category: 'ATS',
    title: 'How Applicant Tracking Systems Actually Read Your PDF',
    readTime: '4 min read',
    summary: 'Plain reading order beats decorative icons, text-in-images, and deeply nested tables every time.',
    takeaways: [
      'Use real selectable text with standard section headings such as Experience, Education, and Skills.',
      'Run the ATS Parser tab after switching templates to verify email, dates, and role titles extract cleanly.',
      'Avoid putting core skills inside graphics, progress bars, or SVG badges.',
    ],
    sections: [
      {
        heading: 'Reading order comes first',
        body: 'Most parsers flatten PDFs top-to-bottom by text stream coordinates. When a template splits contact info or dates into floating boxes, lines merge out of order and drop key facts.',
      },
      {
        heading: 'Verify before you send',
        body: 'FolioPress includes an ATS Parser tab powered by pdfjs-dist so you can inspect the exact text stream a parser receives before submitting an application.',
      },
    ],
  },
  {
    id: 'xyz-quantified-bullets',
    category: 'Writing',
    title: 'Writing Impact Bullets with the XYZ Formula',
    readTime: '3 min read',
    summary: 'Replace passive duty lists with concrete outcomes, scale, and the exact action you took.',
    takeaways: [
      'Start every bullet with a strong past-tense verb such as Built, Reduced, Automated, or Scaled.',
      'Pair every claim with a metric: latency (ms), revenue ($), conversion (%), or time saved.',
      'Cut filler phrases like "responsible for", "worked on", and "helped with".',
    ],
    sections: [
      {
        heading: 'Before and after',
        body: 'Weak: "Responsible for backend API performance." Strong: "Reduced FastAPI billing endpoint p95 latency from 420ms to 140ms by adding Redis read-through caching."',
      },
      {
        heading: 'Quantify honestly',
        body: 'If you do not have an exact revenue number, use scope: request volume, team size, test count, deployment frequency, or SLA uptime.',
      },
    ],
  },
  {
    id: 'single-vs-two-column',
    category: 'Design',
    title: 'Single-Column vs Two-Column Layouts: When Each Works',
    readTime: '3 min read',
    summary: 'Pick structure based on application channel: online portals vs direct recruiter emails.',
    takeaways: [
      'Online portals (Workday, Greenhouse, Lever) favor clean single-column templates.',
      'Two-column editorial layouts shine when sent directly to hiring managers as a PDF attachment.',
      'Keep typography calm: one serif display font paired with one clean sans-serif body font.',
    ],
    sections: [
      {
        heading: 'Design for the 6-second scan',
        body: 'Recruiters check your name, target title, latest role, and top skills above the fold first. Use the 6s Scan toggle in Resume Studio to confirm those zones are clear.',
      },
      {
        heading: 'Respect whitespace',
        body: 'Cramped 0.25-inch margins feel desperate. Switching density to Balanced or Airy makes strong achievements stand out faster.',
      },
    ],
  },
  {
    id: 'yaml-version-workflow',
    category: 'Workflow',
    title: 'Tailoring Faster with Master Resumes and YAML',
    readTime: '4 min read',
    summary: 'Maintain one source-of-truth resume and branch clean, diffable versions for each role.',
    takeaways: [
      'Save a master snapshot before tailoring to a specific job description.',
      'Use the YAML tab for fast bulk edits, keyboard navigation, and Git backups.',
      'Review the Diff tab before exporting so every edit stays factual and tight.',
    ],
    sections: [
      {
        heading: 'Stop rewriting from scratch',
        body: 'A master resume holds every project, metric, and skill you have shipped. For each application, trim irrelevant bullets and emphasize the skills matching the job post.',
      },
      {
        heading: 'Keep a clean paper trail',
        body: 'Link each saved snapshot to a row in the Career Suite Job Tracker so you always know which exact PDF you submitted to each company.',
      },
    ],
  },
];

const CATEGORIES = ['All', 'ATS', 'Writing', 'Design', 'Workflow'] as const;

interface BlogPanelProps {
  onOpenStudio: () => void;
}

export function BlogPanel({ onOpenStudio }: BlogPanelProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GUIDE_ARTICLES.filter((article) => {
      if (category !== 'All' && article.category !== category) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const active = selectedId ? GUIDE_ARTICLES.find((a) => a.id === selectedId) ?? null : null;

  if (active) {
    return (
      <section className="mx-auto max-w-3xl rounded-lg border border-[#E5E0D8] bg-white p-6 sm:p-8">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="mb-5 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#F2EDE4]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#9F1239]" aria-hidden="true" />
          Back to Guides
        </button>

        <div className="mb-2 flex items-center gap-3 text-xs text-[#52525B]">
          <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 font-semibold text-[#9F1239] border border-[#E5E0D8]">
            {active.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {active.readTime}
          </span>
        </div>

        <h2 className="font-editorial text-2xl font-bold tracking-tight text-[#18181B] sm:text-3xl">
          {active.title}
        </h2>
        <div className="my-4 h-[2px] w-16 bg-[#9F1239]" />
        <p className="mb-6 text-sm leading-relaxed text-[#52525B]">{active.summary}</p>

        <div className="mb-6 rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#9F1239]">
            Key Takeaways
          </p>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#18181B]">
            {active.takeaways.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-5">
          {active.sections.map((sec) => (
            <div key={sec.heading}>
              <h3 className="font-editorial text-lg font-bold text-[#18181B]">{sec.heading}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">{sec.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 border-t border-[#E5E0D8] pt-5">
          <button
            type="button"
            onClick={onOpenStudio}
            className="cursor-pointer rounded-md bg-[#9F1239] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#881337]"
          >
            Apply this in Resume Studio
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <section className="rounded-lg border border-[#E5E0D8] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#9F1239]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              FolioPress Guides
            </div>
            <h2 className="font-editorial text-2xl font-bold text-[#18181B]">
              Practical Resume &amp; ATS Playbook
            </h2>
            <p className="mt-1 text-xs text-[#52525B]">
              Short, concrete guides on passing parsers, sharpening bullet points, and running a clean job search.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#71717A]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides..."
              aria-label="Search resume guides"
              className="w-full rounded-md border border-[#D6D0C4] bg-[#FAF8F5] py-2 pl-8 pr-3 text-xs text-[#18181B] placeholder-[#71717A] focus:border-[#9F1239] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'border-[#9F1239] bg-[#9F1239] text-white'
                  : 'border-[#D6D0C4] bg-[#FAF8F5] text-[#18181B] hover:bg-[#F2EDE4]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((article) => (
          <section
            key={article.id}
            className="flex flex-col justify-between rounded-lg border border-[#E5E0D8] bg-white p-5 transition hover:border-[#9F1239]/50"
          >
            <div>
              <div className="mb-2 flex items-center justify-between text-[11px] text-[#52525B]">
                <span className="font-semibold text-[#9F1239]">{article.category}</span>
                <span>{article.readTime}</span>
              </div>
              <h3 className="font-editorial text-lg font-bold leading-snug text-[#18181B]">
                {article.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#52525B]">{article.summary}</p>
            </div>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setSelectedId(article.id)}
                className="cursor-pointer rounded-md border border-[#D6D0C4] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#F2EDE4]"
              >
                Read Guide
              </button>
            </div>
          </section>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-lg border border-[#E5E0D8] bg-white p-8 text-center text-xs text-[#52525B]">
            No guides match your search. Try clearing the filter.
          </div>
        )}
      </div>
    </div>
  );
}
