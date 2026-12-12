import { ArrowDown, ArrowUp, Check, Eye, Globe, Pencil, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import { rewriteBullet, rewriteSummary } from '../api/client';
import { getTemplateConfig } from '../constants/templateRegistry';
import { downloadWebFolioHtml } from '../utils/webFolioExport';
import { TemplateGalleryPicker } from './TemplateGalleryPicker';
import type {
  BulletRewriteResponse,
  ImagePlacement,
  ResumeData,
  ResumeDensity,
  ResumeFontStyle,
  ResumeTemplate,
  SummaryTone,
} from '../types/resume';

interface ResumePreviewProps {
  resume: ResumeData | null;
  jobDescription?: string;
  template: ResumeTemplate;
  density: ResumeDensity;
  fontStyle: ResumeFontStyle;
  onTemplateChange: (next: ResumeTemplate) => void;
  onDensityChange: (next: ResumeDensity) => void;
  onFontStyleChange: (next: ResumeFontStyle) => void;
  onUpdateResume?: (next: ResumeData) => void;
  onLoadSample?: () => void;
}

type SectionKey =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'certifications'
  | 'achievements';

const DEFAULT_ORDER: SectionKey[] = [
  'summary',
  'experience',
  'projects',
  'skills',
  'education',
  'certifications',
  'achievements',
];

function SectionImages({ resume, placement }: { resume: ResumeData; placement: ImagePlacement }) {
  const imgs = (resume.images ?? []).filter((i) => i.placement === placement && i.dataUrl);
  if (imgs.length === 0) return null;

  return (
    <div className="mt-2.5 flex flex-wrap gap-3">
      {imgs.map((img) => (
        <figure key={img.id} className="max-w-[200px]">
          <img
            src={img.dataUrl}
            alt={img.label || 'Resume attachment'}
            width={180}
            height={112}
            className="max-h-28 w-auto rounded border border-[#E5E0D8] object-contain"
          />
          {img.label && (
            <figcaption className="mt-1 text-[10px] italic text-[#52525B]">{img.label}</figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

export function ResumePreview({
  resume,
  jobDescription = '',
  template,
  density,
  fontStyle,
  onTemplateChange,
  onDensityChange,
  onFontStyleChange,
  onUpdateResume,
  onLoadSample,
}: ResumePreviewProps) {
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(DEFAULT_ORDER);
  const [zoom, setZoom] = useState<'fit' | 'full'>('full');
  const [inlineEdit, setInlineEdit] = useState(false);
  const [recruiterScan, setRecruiterScan] = useState(false);
  const [summaryToneLoading, setSummaryToneLoading] = useState<SummaryTone | null>(null);
  const [activeBulletAi, setActiveBulletAi] = useState<string | null>(null);
  const [bulletAiLoading, setBulletAiLoading] = useState(false);
  const [bulletAiData, setBulletAiData] = useState<BulletRewriteResponse | null>(null);

  const handleRewriteSummaryTone = async (tone: SummaryTone) => {
    if (!resume || !onUpdateResume) return;
    setSummaryToneLoading(tone);
    try {
      const res = await rewriteSummary({ resume, jobDescription, tone });
      onUpdateResume({ ...resume, summary: res.summary });
    } finally {
      setSummaryToneLoading(null);
    }
  };

  const handleInlineBulletAi = async (
    key: string,
    bullet: string,
    role: string,
    company: string,
  ) => {
    if (activeBulletAi === key) {
      setActiveBulletAi(null);
      setBulletAiData(null);
      return;
    }
    setActiveBulletAi(key);
    setBulletAiData(null);
    setBulletAiLoading(true);
    try {
      const res = await rewriteBullet({
        bullet,
        role,
        company,
        jobDescription,
        focus: 'metrics',
      });
      setBulletAiData(res);
    } finally {
      setBulletAiLoading(false);
    }
  };

  const templateSpec = getTemplateConfig(template);
  const accentColor = templateSpec.accentHex;

  const padClass =
    templateSpec.defaultDensity === 'compact' || density === 'compact'
      ? 'p-4 sm:p-6'
      : density === 'airy'
        ? 'p-5 sm:p-10'
        : 'p-4 sm:p-8';

  const gapClass =
    templateSpec.defaultDensity === 'compact' || density === 'compact'
      ? 'mt-3'
      : density === 'airy'
        ? 'mt-5'
        : 'mt-4';

  const headingFontClass =
    fontStyle === 'modern' ? 'font-sans' : 'font-editorial';
  const bodyFontClass =
    fontStyle === 'classic' ? 'font-editorial' : 'font-sans';

  const moveSection = (key: SectionKey, dir: -1 | 1) => {
    setSectionOrder((prev) => {
      const idx = prev.indexOf(key);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const currentItem = copy[idx];
      const targetItem = copy[nextIdx];
      if (!currentItem || !targetItem) return prev;
      copy[idx] = targetItem;
      copy[nextIdx] = currentItem;
      return copy;
    });
  };

  const updateName = (name: string) => {
    if (!resume || !onUpdateResume) return;
    onUpdateResume({ ...resume, contact: { ...resume.contact, name } });
  };

  const updateSummary = (summary: string) => {
    if (!resume || !onUpdateResume) return;
    onUpdateResume({ ...resume, summary });
  };

  const updateExpBullet = (expIdx: number, bulletIdx: number, value: string) => {
    if (!resume || !onUpdateResume) return;
    const nextExp = resume.experience.map((exp, i) =>
      i === expIdx
        ? { ...exp, bullets: exp.bullets.map((b, bi) => (bi === bulletIdx ? value : b)) }
        : exp,
    );
    onUpdateResume({ ...resume, experience: nextExp });
  };

  const updateProjBullet = (projIdx: number, bulletIdx: number, value: string) => {
    if (!resume || !onUpdateResume) return;
    const nextProj = resume.projects.map((proj, i) =>
      i === projIdx
        ? { ...proj, bullets: proj.bullets.map((b, bi) => (bi === bulletIdx ? value : b)) }
        : proj,
    );
    onUpdateResume({ ...resume, projects: nextProj });
  };

  return (
    <div className="min-w-0 rounded-xl border border-[#DFDBD2] bg-[#EAE6DF] p-2.5 sm:p-5">
      {/* Paper Style Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E0D8] bg-white px-2.5 py-2 sm:px-3">
        <TemplateGalleryPicker template={template} onSelectTemplate={onTemplateChange} />

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Font pairing"
            value={fontStyle}
            onChange={(e) => onFontStyleChange(e.target.value as ResumeFontStyle)}
            className="min-h-[32px] rounded-md border border-[#E5E0D8] bg-[#FAF8F5] px-2 py-1 text-[11px] font-semibold text-[#18181B] focus:border-[#9F1239] focus:outline-none"
          >
            <option value="editorial">Editorial Serif</option>
            <option value="modern">Modern Sans</option>
            <option value="classic">Classic All-Serif</option>
          </select>

          <div className="inline-flex rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-0.5">
            {(['airy', 'balanced', 'compact'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onDensityChange(d)}
                className={`cursor-pointer rounded px-2 py-1 text-[11px] font-semibold capitalize transition ${
                  density === d
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {resume && onUpdateResume && (
            <button
              type="button"
              onClick={() => setInlineEdit((v) => !v)}
              aria-pressed={inlineEdit}
              className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                inlineEdit
                  ? 'border-[#9F1239] bg-[#9F1239] text-white'
                  : 'border-[#E5E0D8] bg-white text-[#18181B] hover:bg-[#FAF8F5]'
              }`}
            >
              {inlineEdit ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Done Editing
                </>
              ) : (
                <>
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  Edit Sheet
                </>
              )}
            </button>
          )}

          {resume && (
            <>
              <button
                type="button"
                onClick={() => setRecruiterScan((v) => !v)}
                aria-pressed={recruiterScan}
                title="Simulate 6-second recruiter eye-scan above the fold"
                className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                  recruiterScan
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                    : 'border-[#E5E0D8] bg-white text-[#18181B] hover:bg-[#FAF8F5]'
                }`}
              >
                <Eye className="h-3 w-3" aria-hidden="true" />
                6s Scan
              </button>
              <button
                type="button"
                onClick={() => downloadWebFolioHtml(resume, template, fontStyle)}
                title="Download self-contained luxury HTML resume folio"
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#FAF8F5]"
              >
                <Globe className="h-3 w-3" aria-hidden="true" />
                Web Folio
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setZoom((z) => (z === 'full' ? 'fit' : 'full'))}
            aria-label={zoom === 'full' ? 'Zoom out paper view' : 'Zoom in paper view'}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#52525B] hover:text-[#18181B]"
          >
            {zoom === 'full' ? (
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {zoom === 'full' ? '90%' : '100%'}
          </button>
        </div>
      </div>

      {!resume ? (
        <div className="mx-auto flex min-h-[620px] max-w-[760px] flex-col items-center justify-center rounded border border-[#DFDBD2] bg-white p-8 text-center shadow-[0_14px_38px_-12px_rgba(24,24,27,0.14)]">
          <div className="max-w-sm space-y-3">
            <p className="font-editorial text-2xl font-semibold text-[#18181B]">
              Your Print-Ready Sheet
            </p>
            <p className="text-xs leading-relaxed text-[#52525B]">
              Upload or paste your resume and target job description on the left, or load a sample
              to preview the live paper layout immediately.
            </p>
            {onLoadSample && (
              <button
                type="button"
                onClick={onLoadSample}
                className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-md bg-[#9F1239] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#881337]"
              >
                Load Sample &amp; Preview Sheet
              </button>
            )}
          </div>
        </div>
      ) : (
        <div
          className={
            zoom === 'fit'
              ? 'mx-auto origin-top scale-[0.92] transition-transform'
              : 'mx-auto transition-transform'
          }
        >
          {recruiterScan && (
            <div className="mx-auto mb-2.5 max-w-[760px] rounded-md border border-[#1E3A8A]/30 bg-[#EFF6FF] px-3 py-2 text-xs text-[#1E3A8A]">
              <strong>6-Second Recruiter Scan:</strong> Highlighting above-the-fold priority zones (Header, Summary, Recent Role, Core Skills). Lower sections are dimmed.
            </div>
          )}
          {(() => {
            const layoutMode = templateSpec.layoutMode ?? 'single-column';
            const isDarkNoir = layoutMode === 'dark-noir';
            const isDarkSidebar = layoutMode === 'dark-sidebar';
            const isLeftSidebar = layoutMode === 'left-sidebar';
            const isSidebarLayout = isDarkSidebar || isLeftSidebar;
            const isBannerLayout = layoutMode === 'banner-two-col';

            const contactItems = [
              resume.contact.email,
              resume.contact.phone,
              resume.contact.location,
              ...resume.contact.links,
            ].filter(Boolean);
            const avatar = (resume.images ?? []).find(
              (i) => i.placement === 'header_avatar' && i.dataUrl,
            );

            const isCenteredHeader = templateSpec.headerStyle === 'centered-serif';
            const isLeftSpineHeader = templateSpec.headerStyle === 'left-spine';
            const isTintedHeader =
              templateSpec.headerStyle === 'boxed-top' ||
              templateSpec.headerStyle === 'split-band';

            const sidebarKeys: SectionKey[] = [
              'skills',
              'education',
              'certifications',
              'achievements',
            ];
            const sidebarOrder = sectionOrder.filter((k) => sidebarKeys.includes(k));
            const mainOrder = sectionOrder.filter((k) => !sidebarKeys.includes(k));

            const renderNameHeader = (compact = false, onBanner = false) => (
              <div className="min-w-0 flex-1">
                {inlineEdit ? (
                  <input
                    type="text"
                    aria-label="Edit candidate name"
                    value={resume.contact.name}
                    onChange={(e) => updateName(e.target.value)}
                    className={`w-full rounded border border-dashed px-2 py-0.5 text-2xl font-bold tracking-tight focus:outline-none ${headingFontClass} ${
                      onBanner
                        ? 'border-white/50 bg-white/10 text-white'
                        : isDarkNoir
                          ? 'border-white/30 bg-white/10 text-white'
                          : 'border-[#9F1239]/60 bg-[#FAF8F5] text-[#18181B]'
                    }`}
                  />
                ) : (
                  <h2
                    className={`${compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[26px]'} font-bold tracking-tight ${headingFontClass}`}
                    style={{
                      color: onBanner ? '#FFFFFF' : isDarkNoir ? accentColor : '#18181B',
                    }}
                  >
                    {resume.contact.name || 'Candidate Name'}
                  </h2>
                )}
                {contactItems.length > 0 && (
                  <p
                    className={`mt-1 text-xs ${
                      onBanner
                        ? 'text-white/90'
                        : isDarkNoir
                          ? 'text-[#D4D4D8]'
                          : 'text-[#52525B]'
                    }`}
                  >
                    {contactItems.join('  |  ')}
                  </p>
                )}
              </div>
            );

            const renderSection = (key: SectionKey) => {
              const SectionHeader = ({ title }: { title: string }) => {
                const isSolidRule = templateSpec.sectionDivider === 'solid-accent';
                const isPill = templateSpec.sectionDivider === 'pill-label';
                const isMinimal = templateSpec.sectionDivider === 'minimal-space';

                return (
                  <div
                    className={`group flex items-center justify-between pb-0.5 ${
                      isMinimal ? '' : 'border-b'
                    }`}
                    style={
                      isMinimal
                        ? undefined
                        : { borderColor: isSolidRule ? accentColor : '#E5E0D8' }
                    }
                  >
                    <h3
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isPill ? 'rounded px-2 py-0.5' : ''
                      }`}
                      style={{
                        color: accentColor,
                        backgroundColor: isPill
                          ? isDarkNoir
                            ? 'rgba(255,255,255,0.08)'
                            : templateSpec.secondaryHex
                          : undefined,
                      }}
                    >
                      {title}
                    </h3>
                    <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                      <button
                        type="button"
                        onClick={() => moveSection(key, -1)}
                        aria-label={`Move ${title} up`}
                        className="cursor-pointer rounded p-0.5 text-[#52525B] hover:bg-[#FAF8F5] hover:text-[#18181B]"
                      >
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(key, 1)}
                        aria-label={`Move ${title} down`}
                        className="cursor-pointer rounded p-0.5 text-[#52525B] hover:bg-[#FAF8F5] hover:text-[#18181B]"
                      >
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              };

              if (key === 'summary' && resume.summary) {
                return (
                  <section key={key} className={gapClass}>
                    <SectionHeader title="Summary" />
                    {inlineEdit ? (
                      <div className="mt-1.5 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-[#52525B]">
                            AI Tone:
                          </span>
                          {(['impact', 'executive', 'technical'] as const).map((tone) => (
                            <button
                              key={tone}
                              type="button"
                              disabled={summaryToneLoading !== null}
                              onClick={() => void handleRewriteSummaryTone(tone)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E5E0D8] bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-semibold capitalize text-[#18181B] transition hover:border-[#9F1239] hover:text-[#9F1239] disabled:opacity-50"
                            >
                              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                              {summaryToneLoading === tone ? 'Rewriting...' : tone}
                            </button>
                          ))}
                        </div>
                        <textarea
                          rows={3}
                          aria-label="Edit summary"
                          value={resume.summary}
                          onChange={(e) => updateSummary(e.target.value)}
                          className="w-full rounded border border-dashed border-[#9F1239]/60 bg-[#FAF8F5] p-2 text-xs leading-relaxed text-[#18181B] focus:outline-none"
                        />
                      </div>
                    ) : (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#18181B]">
                        {resume.summary}
                      </p>
                    )}
                  </section>
                );
              }
              if (key === 'experience' && resume.experience.length > 0) {
                return (
                  <section key={key} className={gapClass}>
                    <SectionHeader title="Experience" />
                    <div className="mt-2 space-y-3">
                      {resume.experience.map((exp, idx) => (
                        <div key={exp.id || idx}>
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-xs font-bold text-[#18181B]">
                              {exp.role}
                              {exp.company ? `, ${exp.company}` : ''}
                            </p>
                            <p className="text-[11px] tabular-nums text-[#52525B]">
                              {[exp.startDate, exp.endDate].filter(Boolean).join(' - ')}
                              {exp.location ? ` | ${exp.location}` : ''}
                            </p>
                          </div>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#18181B]">
                            {exp.bullets.map((b, bIdx) => {
                              const bKey = `exp-${idx}-${bIdx}`;
                              const isPickerOpen = activeBulletAi === bKey;
                              return (
                                <li key={bIdx}>
                                  {inlineEdit ? (
                                    <div className="space-y-1">
                                      <div className="flex items-center gap-1">
                                        <input
                                          type="text"
                                          aria-label={`Edit experience bullet ${bIdx + 1}`}
                                          value={b}
                                          onChange={(e) => updateExpBullet(idx, bIdx, e.target.value)}
                                          className="w-full rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-xs text-[#18181B] focus:outline-none"
                                        />
                                        <button
                                          type="button"
                                          title="Rewrite bullet with AI"
                                          onClick={() =>
                                            void handleInlineBulletAi(bKey, b, exp.role, exp.company)
                                          }
                                          className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 rounded border border-[#E5E0D8] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#9F1239] hover:bg-[#FAF8F5]"
                                        >
                                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                                          AI
                                        </button>
                                      </div>
                                      {isPickerOpen && (
                                        <div className="rounded border border-[#E5E0D8] bg-[#FAF8F5] p-2 text-[11px]">
                                          {bulletAiLoading && (
                                            <p className="text-[#52525B]">Generating variations...</p>
                                          )}
                                          {bulletAiData && (
                                            <div className="space-y-1">
                                              {bulletAiData.variations.map((v) => (
                                                <button
                                                  key={v.label}
                                                  type="button"
                                                  onClick={() => {
                                                    updateExpBullet(idx, bIdx, v.rewritten);
                                                    setActiveBulletAi(null);
                                                  }}
                                                  className="block w-full cursor-pointer rounded border border-[#E5E0D8] bg-white p-1.5 text-left hover:border-[#9F1239]"
                                                >
                                                  <span className="font-semibold text-[#9F1239]">
                                                    {v.label}:{' '}
                                                  </span>
                                                  <span className="text-[#18181B]">{v.rewritten}</span>
                                                </button>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    b
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }
              if (key === 'projects' && resume.projects.length > 0) {
                return (
                  <section key={key} className={`${gapClass} ${recruiterScan ? 'opacity-30 transition-opacity' : ''}`}>
                    <SectionHeader title="Projects" />
                    <div className="mt-2 space-y-2.5">
                      {resume.projects.map((proj, idx) => (
                        <div key={proj.id || idx}>
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="text-xs font-bold text-[#18181B]">
                              {proj.name}
                              {proj.techStack.length > 0 && (
                                <span className="font-normal text-[#52525B]">
                                  {' '}
                                  ({proj.techStack.join(', ')})
                                </span>
                              )}
                            </p>
                            {proj.link && <p className="text-[11px] text-[#52525B]">{proj.link}</p>}
                          </div>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#18181B]">
                            {proj.bullets.map((b, bIdx) => (
                              <li key={bIdx}>
                                {inlineEdit ? (
                                  <input
                                    type="text"
                                    aria-label={`Edit project bullet ${bIdx + 1}`}
                                    value={b}
                                    onChange={(e) => updateProjBullet(idx, bIdx, e.target.value)}
                                    className="w-full rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-xs text-[#18181B] focus:outline-none"
                                  />
                                ) : (
                                  b
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <SectionImages resume={resume} placement="projects" />
                  </section>
                );
              }
              if (key === 'skills' && resume.skills.categories.length > 0) {
                return (
                  <section key={key} className={gapClass}>
                    <SectionHeader title="Skills" />
                    <div className="mt-1.5 space-y-1">
                      {resume.skills.categories.map((cat, idx) => (
                        <p key={idx} className="text-xs text-[#18181B]">
                          <span className="font-semibold">{cat.name}:</span> {cat.items.join(', ')}
                        </p>
                      ))}
                    </div>
                  </section>
                );
              }
              if (key === 'education' && resume.education.length > 0) {
                return (
                  <section key={key} className={gapClass}>
                    <SectionHeader title="Education" />
                    <div className="mt-1.5 space-y-1">
                      {resume.education.map((edu, idx) => (
                        <div key={idx} className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                          <p className="text-[#18181B]">
                            <span className="font-semibold">{edu.degree}</span>
                            {edu.institution ? `, ${edu.institution}` : ''}
                          </p>
                          <p className="text-[11px] tabular-nums text-[#52525B]">
                            {[edu.year, edu.details].filter(Boolean).join(' | ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              }
              if (key === 'certifications' && resume.certifications.length > 0) {
                return (
                  <section key={key} className={gapClass}>
                    <SectionHeader title="Certifications" />
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[#18181B]">
                      {resume.certifications.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                    <SectionImages resume={resume} placement="certifications" />
                  </section>
                );
              }
              if (key === 'achievements' && resume.achievements.length > 0) {
                return (
                  <section key={key} className={gapClass}>
                    <SectionHeader title="Achievements" />
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[#18181B]">
                      {resume.achievements.map((a, idx) => (
                        <li key={idx}>{a}</li>
                      ))}
                    </ul>
                    <SectionImages resume={resume} placement="achievements" />
                  </section>
                );
              }
              return null;
            };

            return (
              <article
                aria-label="Formatted resume preview"
                className={`mx-auto min-h-[780px] max-w-[760px] overflow-hidden rounded border shadow-[0_14px_38px_-12px_rgba(24,24,27,0.16)] ${
                  isDarkNoir
                    ? 'fp-dark-surface border-[#27272A] bg-[#0D1117] text-[#FAFAFA]'
                    : 'border-[#DFDBD2] bg-white text-[#18181B]'
                } ${isSidebarLayout || isBannerLayout ? '' : padClass} ${bodyFontClass}`}
              >
                <style>{`
                  .fp-dark-surface { color: #FAFAFA; }
                  .fp-dark-surface .text-\\[\\#18181B\\] { color: #FAFAFA !important; }
                  .fp-dark-surface .text-\\[\\#3F3F46\\] { color: #E4E4E7 !important; }
                  .fp-dark-surface .text-\\[\\#52525B\\] { color: #D4D4D8 !important; }
                  .fp-dark-surface .border-\\[\\#E5E0D8\\] { border-color: rgba(255,255,255,0.22) !important; }
                  .fp-dark-surface .bg-\\[\\#FAF8F5\\] { background-color: rgba(255,255,255,0.1) !important; }
                  .fp-dark-sidebar h3 { color: #FFFFFF !important; border-color: rgba(255,255,255,0.35) !important; background-color: rgba(255,255,255,0.14) !important; }
                `}</style>

                {isSidebarLayout ? (
                  <div className="grid min-h-[780px] grid-cols-1 md:grid-cols-[235px_1fr]">
                    <aside
                      className={`p-5 ${isDarkSidebar ? 'fp-dark-surface fp-dark-sidebar' : ''}`}
                      style={{
                        backgroundColor:
                          templateSpec.sidebarHex ||
                          (isDarkSidebar ? accentColor : templateSpec.secondaryHex),
                      }}
                    >
                      {avatar && (
                        <div className="mb-4 flex justify-center">
                          <img
                            src={avatar.dataUrl}
                            alt={avatar.label || `${resume.contact.name || 'Candidate'} profile photo`}
                            width={88}
                            height={88}
                            className="h-22 w-22 rounded-full border-2 border-white/70 object-cover shadow-sm"
                          />
                        </div>
                      )}
                      {contactItems.length > 0 && (
                        <div className="mb-4">
                          <h3
                            className="border-b pb-0.5 text-[11px] font-bold uppercase tracking-wider"
                            style={{
                              color: isDarkSidebar ? '#FFFFFF' : accentColor,
                              borderColor: isDarkSidebar ? 'rgba(255,255,255,0.3)' : '#E5E0D8',
                            }}
                          >
                            Contact
                          </h3>
                          <ul
                            className={`mt-1.5 space-y-1 text-[11px] break-all ${
                              isDarkSidebar ? 'text-white/90' : 'text-[#3F3F46]'
                            }`}
                          >
                            {contactItems.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {sidebarOrder.map((k) => renderSection(k))}
                    </aside>

                    <div className={padClass}>
                      <header
                        className="border-b-2 pb-3"
                        style={{ borderColor: accentColor }}
                      >
                        {inlineEdit ? (
                          <input
                            type="text"
                            aria-label="Edit candidate name"
                            value={resume.contact.name}
                            onChange={(e) => updateName(e.target.value)}
                            className={`w-full rounded border border-dashed border-[#9F1239]/60 bg-[#FAF8F5] px-2 py-0.5 text-2xl font-bold tracking-tight text-[#18181B] focus:outline-none ${headingFontClass}`}
                          />
                        ) : (
                          <h2
                            className={`text-2xl font-bold tracking-tight text-[#18181B] sm:text-[26px] ${headingFontClass}`}
                            style={{ color: accentColor }}
                          >
                            {resume.contact.name || 'Candidate Name'}
                          </h2>
                        )}
                      </header>
                      {mainOrder.map((k) => renderSection(k))}
                      <SectionImages resume={resume} placement="footer" />
                      <div className="mt-8 border-t border-dashed border-[#D6D0C4] pt-1.5 text-center text-[10px] font-medium uppercase tracking-widest text-[#71717A]">
                        US Letter Page 1 Reference
                      </div>
                    </div>
                  </div>
                ) : isBannerLayout ? (
                  <div>
                    <header
                      className="flex flex-wrap items-center gap-4 px-6 py-5 text-white"
                      style={{ backgroundColor: templateSpec.sidebarHex || accentColor }}
                    >
                      {avatar && (
                        <img
                          src={avatar.dataUrl}
                          alt={avatar.label || `${resume.contact.name || 'Candidate'} profile photo`}
                          width={76}
                          height={76}
                          className="h-19 w-19 shrink-0 rounded-full border-2 border-white/80 object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        {renderNameHeader(true, true)}
                        {resume.summary && (
                          <p className="mt-2 text-xs leading-relaxed text-white/95">
                            {resume.summary}
                          </p>
                        )}
                      </div>
                    </header>
                    <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-[225px_1fr]">
                      <aside
                        className="rounded-md p-4"
                        style={{ backgroundColor: templateSpec.secondaryHex }}
                      >
                        {sidebarOrder.map((k) => renderSection(k))}
                      </aside>
                      <div>
                        {mainOrder
                          .filter((k) => k !== 'summary')
                          .map((k) => renderSection(k))}
                        <SectionImages resume={resume} placement="footer" />
                      </div>
                    </div>
                  </div>
                ) : isDarkNoir ? (
                  <div className={padClass}>
                    <header
                      className="flex items-center justify-between gap-4 border-b-2 pb-3"
                      style={{ borderColor: accentColor }}
                    >
                      {renderNameHeader(false, false)}
                      {avatar && (
                        <img
                          src={avatar.dataUrl}
                          alt={avatar.label || `${resume.contact.name || 'Candidate'} profile photo`}
                          width={68}
                          height={68}
                          className="h-17 w-17 shrink-0 rounded-full border-2 object-cover"
                          style={{ borderColor: accentColor }}
                        />
                      )}
                    </header>
                    <div className="mt-2 grid grid-cols-1 gap-5 md:grid-cols-[225px_1fr]">
                      <aside className="rounded border border-white/15 bg-white/[0.03] p-3.5">
                        {sidebarOrder.map((k) => renderSection(k))}
                      </aside>
                      <div>{mainOrder.map((k) => renderSection(k))}</div>
                    </div>
                    <SectionImages resume={resume} placement="footer" />
                    <div className="mt-8 border-t border-dashed border-white/20 pt-1.5 text-center text-[10px] font-medium uppercase tracking-widest text-[#A1A1AA]">
                      US Letter Page 1 Reference
                    </div>
                  </div>
                ) : (
                  <>
                    <header
                      className={`flex items-center justify-between gap-4 pb-3 ${
                        isLeftSpineHeader ? 'border-l-4 pl-3' : 'border-b-2'
                      } ${isTintedHeader ? 'rounded-md px-3 pt-3' : ''} ${
                        isCenteredHeader && !avatar ? 'text-center' : ''
                      }`}
                      style={{
                        borderColor: accentColor,
                        backgroundColor: isTintedHeader ? templateSpec.secondaryHex : undefined,
                      }}
                    >
                      {renderNameHeader(false, false)}
                      {avatar && (
                        <img
                          src={avatar.dataUrl}
                          alt={avatar.label || `${resume.contact.name || 'Candidate'} profile photo`}
                          width={68}
                          height={68}
                          className="h-17 w-17 shrink-0 rounded-md border border-[#E5E0D8] object-cover"
                        />
                      )}
                    </header>

                    {sectionOrder.map((k) => renderSection(k))}

                    <SectionImages resume={resume} placement="footer" />

                    <div className="mt-8 border-t border-dashed border-[#D6D0C4] pt-1.5 text-center text-[10px] font-medium uppercase tracking-widest text-[#71717A]">
                      US Letter Page 1 Reference
                    </div>
                  </>
                )}
              </article>
            );
          })()}
        </div>
      )}
    </div>
  );
}
