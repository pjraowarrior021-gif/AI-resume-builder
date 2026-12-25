import { Check, LayoutTemplate, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  QUICK_FAVORITE_IDS,
  TEMPLATE_CATEGORIES,
  TEMPLATE_REGISTRY,
  type TemplateCategory,
  type TemplateConfig,
} from '../constants/templateRegistry';
import type { ResumeTemplate } from '../types/resume';

interface TemplateGalleryPickerProps {
  selectedId: ResumeTemplate;
  onSelect: (id: ResumeTemplate) => void;
  onLoadTemplateSample?: (id: ResumeTemplate) => void;
}

function MiniSkillPreview({ spec, onDark }: { spec: TemplateConfig; onDark?: boolean }) {
  const barBg = onDark ? 'rgba(255,255,255,0.22)' : '#E5E7EB';
  const fillBg = onDark ? '#FFFFFF' : spec.accentHex;
  if (spec.skillStyle === 'bars') {
    return (
      <div className="space-y-1">
        {[85, 70, 58].map((w, i) => (
          <div key={i} className="h-1 w-full overflow-hidden rounded-full" style={{ backgroundColor: barBg }}>
            <div className="h-full rounded-full" style={{ width: `${w}%`, backgroundColor: fillBg }} />
          </div>
        ))}
      </div>
    );
  }
  if (spec.skillStyle === 'pills') {
    return (
      <div className="flex flex-wrap gap-0.5">
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="h-1.5 w-4 rounded-full"
            style={{ backgroundColor: onDark ? 'rgba(255,255,255,0.28)' : spec.secondaryHex, border: `0.5px solid ${onDark ? 'rgba(255,255,255,0.4)' : spec.accentHex}` }}
          />
        ))}
      </div>
    );
  }
  if (spec.skillStyle === 'grid-3') {
    return (
      <div className="grid grid-cols-3 gap-0.5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-0.5 rounded bg-[#D4D4D8]" />
        ))}
      </div>
    );
  }
  return (
    <div className="space-y-0.5">
      <div className="h-0.5 w-full rounded" style={{ backgroundColor: onDark ? 'rgba(255,255,255,0.5)' : '#D4D4D8' }} />
      <div className="h-0.5 w-4/5 rounded" style={{ backgroundColor: onDark ? 'rgba(255,255,255,0.35)' : '#E4E4E7' }} />
    </div>
  );
}

function MiniPhotoDot({ spec, size = 'sm' }: { spec: TemplateConfig; size?: 'sm' | 'md' }) {
  if (spec.photoStyle === 'none') return null;
  const radius =
    spec.photoStyle === 'circle'
      ? 'rounded-full'
      : spec.photoStyle === 'rounded-square'
        ? 'rounded-md'
        : 'rounded-[2px]';
  const dim = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  const initials = spec.persona.candidateName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
  return (
    <div
      className={`${dim} shrink-0 ${radius} border border-white/80 flex items-center justify-center text-[6px] font-bold`}
      style={{ backgroundColor: spec.secondaryHex, color: spec.accentHex }}
    >
      {initials}
    </div>
  );
}

function MiniTemplatePreview({ spec }: { spec: TemplateConfig }) {
  const isDarkSidebar = spec.layoutMode === 'dark-sidebar' || spec.layoutMode === 'diagonal-split';
  const isLightSidebar = spec.layoutMode === 'left-sidebar';
  const isRightSidebar = spec.layoutMode === 'right-sidebar';
  const isBanner = spec.layoutMode === 'banner-two-col';
  const isDarkNoir = spec.layoutMode === 'dark-noir';
  const isSwiss = spec.layoutMode === 'swiss-grid';
  const isRibbon = spec.layoutMode === 'ribbon-single';

  if (isDarkSidebar || isLightSidebar) {
    const bgSidebar = spec.sidebarHex || (isDarkSidebar ? spec.accentHex : spec.secondaryHex);
    return (
      <div className="relative flex h-24 w-full overflow-hidden rounded border border-[#E5E0D8] bg-white shadow-xs">
        {spec.layoutMode === 'diagonal-split' && (
          <div
            className="pointer-events-none absolute top-0 left-0 z-10 h-6 w-6"
            style={{ backgroundColor: spec.accentHex, clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
          />
        )}
        <div
          className="flex w-[36%] flex-col justify-between p-1.5"
          style={{ backgroundColor: bgSidebar }}
        >
          <div className="flex flex-col items-center gap-1 pt-0.5">
            <MiniPhotoDot spec={spec} size="md" />
            <div className="h-0.5 w-8 rounded" style={{ backgroundColor: isDarkSidebar ? 'rgba(255,255,255,0.5)' : '#A1A1AA' }} />
          </div>
          <MiniSkillPreview spec={spec} onDark={isDarkSidebar} />
        </div>
        <div className="flex flex-1 flex-col gap-1 p-1.5">
          <div className="border-b pb-0.5" style={{ borderColor: spec.accentHex }}>
            <div className="h-1.5 w-12 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
          </div>
          <div className="space-y-0.5">
            <div className="h-1 w-7 rounded-xs" style={{ backgroundColor: spec.accentHex, opacity: 0.7 }} />
            <div className="h-0.5 w-full rounded bg-[#D4D4D8]" />
            <div className="h-0.5 w-5/6 rounded bg-[#E4E4E7]" />
          </div>
          <div className="space-y-0.5 pt-0.5">
            <div className="h-1 w-9 rounded-xs" style={{ backgroundColor: spec.accentHex, opacity: 0.7 }} />
            <div className="h-0.5 w-full rounded bg-[#D4D4D8]" />
            <div className="h-0.5 w-3/4 rounded bg-[#E4E4E7]" />
          </div>
        </div>
      </div>
    );
  }

  if (isRightSidebar) {
    return (
      <div className="flex h-24 w-full overflow-hidden rounded border border-[#E5E0D8] bg-white shadow-xs">
        <div className="flex flex-1 flex-col gap-1 p-1.5">
          <div className="border-l-2 pl-1" style={{ borderColor: spec.accentHex }}>
            <div className="h-1.5 w-12 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
          </div>
          <div className="space-y-0.5 pt-0.5">
            <div className="h-0.5 w-full rounded bg-[#D4D4D8]" />
            <div className="h-0.5 w-5/6 rounded bg-[#E4E4E7]" />
            <div className="h-0.5 w-full rounded bg-[#D4D4D8]" />
            <div className="h-0.5 w-3/4 rounded bg-[#E4E4E7]" />
          </div>
        </div>
        <div className="flex w-[36%] flex-col justify-between p-1.5" style={{ backgroundColor: spec.secondaryHex }}>
          <div className="h-1 w-8 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
          <MiniSkillPreview spec={spec} />
        </div>
      </div>
    );
  }

  if (isBanner) {
    return (
      <div className="flex h-24 w-full flex-col overflow-hidden rounded border border-[#E5E0D8] bg-white shadow-xs">
        <div
          className="flex items-center gap-1.5 px-2 py-1.5"
          style={{ backgroundColor: spec.sidebarHex || spec.accentHex }}
        >
          <MiniPhotoDot spec={spec} size="md" />
          <div className="flex-1 space-y-0.5">
            <div className="h-1.5 w-14 rounded-xs bg-white/95" />
            <div className="h-0.5 w-full rounded bg-white/65" />
          </div>
        </div>
        <div className="grid flex-1 grid-cols-[36%_1fr] gap-1 p-1.5">
          <div className="flex flex-col justify-between rounded-xs p-1" style={{ backgroundColor: spec.secondaryHex }}>
            <div className="h-1 w-7 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
            <MiniSkillPreview spec={spec} />
          </div>
          <div className="space-y-1">
            <div className="h-1 w-9 rounded-xs" style={{ backgroundColor: spec.accentHex, opacity: 0.75 }} />
            <div className="h-0.5 w-full rounded bg-[#D4D4D8]" />
            <div className="h-0.5 w-4/5 rounded bg-[#E4E4E7]" />
            <div className="h-0.5 w-full rounded bg-[#D4D4D8]" />
          </div>
        </div>
      </div>
    );
  }

  if (isDarkNoir) {
    return (
      <div
        className="flex h-24 w-full flex-col gap-1 overflow-hidden rounded border border-[#27272A] p-2 shadow-xs"
        style={{ backgroundColor: spec.sidebarHex || '#0D1117' }}
      >
        <div className="flex items-center justify-between border-b pb-1" style={{ borderColor: spec.accentHex }}>
          <div className="h-1.5 w-14 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
          <MiniPhotoDot spec={spec} />
        </div>
        <div className="grid flex-1 grid-cols-[38%_1fr] gap-1.5">
          <div className="flex flex-col justify-between rounded border border-white/15 bg-white/5 p-1">
            <div className="h-0.5 w-7 rounded" style={{ backgroundColor: spec.accentHex }} />
            <MiniSkillPreview spec={spec} onDark />
          </div>
          <div className="space-y-1">
            <div className="h-1 w-8 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
            <div className="h-0.5 w-full rounded bg-white/40" />
            <div className="h-0.5 w-4/5 rounded bg-white/25" />
            <div className="h-0.5 w-full rounded bg-white/40" />
          </div>
        </div>
      </div>
    );
  }

  if (isSwiss) {
    return (
      <div className="flex h-24 w-full flex-col gap-1 overflow-hidden rounded border border-[#E5E0D8] bg-white p-2 shadow-xs">
        <div className="rounded px-1.5 py-1" style={{ backgroundColor: spec.secondaryHex }}>
          <div className="h-1.5 w-14 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
        </div>
        <div className="grid flex-1 grid-cols-2 gap-1.5">
          <div className="space-y-1">
            <div className="h-1 w-8 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
            <MiniSkillPreview spec={spec} />
          </div>
          <div className="space-y-1">
            <div className="h-1 w-9 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
            <div className="h-0.5 w-full rounded bg-[#D4D4D8]" />
            <div className="h-0.5 w-5/6 rounded bg-[#E4E4E7]" />
          </div>
        </div>
      </div>
    );
  }

  // single-column & ribbon-single
  const isCentered = spec.headerStyle === 'centered-serif';
  const isLeftSpine = spec.headerStyle === 'left-spine';

  return (
    <div className="flex h-24 w-full flex-col justify-between rounded border border-[#E5E0D8] bg-white p-2 shadow-xs">
      <div
        className={`pb-1 ${isLeftSpine ? 'border-l-2 pl-1.5' : 'border-b'} ${
          spec.headerStyle === 'boxed-top' || spec.headerStyle === 'split-band' ? 'rounded px-1 py-0.5' : ''
        }`}
        style={{
          borderColor: spec.accentHex,
          backgroundColor:
            spec.headerStyle === 'boxed-top' || spec.headerStyle === 'split-band'
              ? spec.secondaryHex
              : undefined,
        }}
      >
        <div className={`h-1.5 w-14 rounded-xs ${isCentered ? 'mx-auto' : ''}`} style={{ backgroundColor: spec.accentHex }} />
        <div className={`mt-0.5 h-0.5 w-10 rounded-xs bg-[#A1A1AA] ${isCentered ? 'mx-auto' : ''}`} />
      </div>

      <div className="space-y-1">
        {isRibbon ? (
          <div
            className="h-2 w-full rounded-[1px]"
            style={{ backgroundColor: spec.sectionDivider === 'ribbon-bar' ? spec.accentHex : spec.secondaryHex }}
          />
        ) : (
          <div className="h-1 w-8 rounded-xs" style={{ backgroundColor: spec.accentHex, opacity: 0.75 }} />
        )}
        <div className="h-0.5 w-full rounded bg-[#D4D4D8]" />
        <div className="h-0.5 w-5/6 rounded bg-[#E4E4E7]" />
      </div>

      <MiniSkillPreview spec={spec} />
    </div>
  );
}

export function TemplateGalleryPicker({ selectedId, onSelect, onLoadTemplateSample }: TemplateGalleryPickerProps) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<'All' | TemplateCategory>('All');
  const [query, setQuery] = useState('');

  const selectedSpec = useMemo(
    () => TEMPLATE_REGISTRY.find((t) => t.id === selectedId) ?? TEMPLATE_REGISTRY[0]!,
    [selectedId],
  );

  const quickFavorites = useMemo(
    () => TEMPLATE_REGISTRY.filter((t) => QUICK_FAVORITE_IDS.includes(t.id)),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATE_REGISTRY.filter((t) => {
      const catMatch = category === 'All' || t.category === category;
      const textMatch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [category, query]);

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="flex items-center gap-1" role="group" aria-label="Quick favorite templates">
          {quickFavorites.map((fav) => {
            const active = selectedId === fav.id;
            return (
              <button
                key={fav.id}
                type="button"
                title={`${fav.name} (${fav.category})`}
                onClick={() => onSelect(fav.id)}
                className={`h-5 w-5 cursor-pointer rounded-full border transition ${
                  active ? 'scale-110 ring-2 ring-[#18181B] ring-offset-1' : 'opacity-80 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: fav.sidebarHex && fav.sidebarHex !== '#FFFFFF' ? fav.sidebarHex : fav.accentHex,
                  borderColor: fav.accentHex,
                }}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E5E0D8] bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold text-[#18181B] transition hover:border-[#9F1239]/50 hover:text-[#9F1239]"
        >
          <LayoutTemplate className="h-3.5 w-3.5" style={{ color: selectedSpec.accentHex }} aria-hidden="true" />
          <span>{selectedSpec.name}</span>
          <span className="rounded bg-white px-1 py-0.2 text-[10px] font-bold text-[#52525B] border border-[#E5E0D8]">
            {TEMPLATE_REGISTRY.length}
          </span>
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#E5E0D8] bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] bg-[#FAF8F5] px-5 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-[#18181B]">
                  Template Gallery ({TEMPLATE_REGISTRY.length} Unique Designs)
                </h3>
                <p className="text-xs text-[#52525B]">
                  Distinct sidebars, top banners, dark noir, ribbon headers &amp; unique section orders
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-[#71717A]" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search templates..."
                    className="w-48 rounded-md border border-[#E5E0D8] bg-white py-1.5 pr-2.5 pl-8 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close template gallery"
                  className="cursor-pointer rounded-md border border-[#E5E0D8] bg-white p-1.5 text-[#52525B] hover:text-[#18181B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-[#E5E0D8] bg-white px-5 py-2.5">
              {(['All', ...TEMPLATE_CATEGORIES] as const).map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition ${
                      active
                        ? 'bg-[#18181B] text-white'
                        : 'bg-[#FAF8F5] text-[#52525B] hover:bg-[#EFECE6] hover:text-[#18181B]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((spec) => {
                const active = spec.id === selectedId;
                return (
                  <div
                    key={spec.id}
                    className={`group flex flex-col gap-2 rounded-lg border p-3 text-left transition ${
                      active
                        ? 'border-[#9F1239] bg-[#FFF1F2]/40 ring-2 ring-[#9F1239]/20'
                        : 'border-[#E5E0D8] bg-white hover:border-[#18181B]/40 hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(spec.id);
                        setOpen(false);
                      }}
                      className="cursor-pointer text-left"
                    >
                      <MiniTemplatePreview spec={spec} />
                      <div className="mt-2 flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#18181B]">{spec.name}</p>
                          <p className="text-[11px] font-medium text-[#3F3F46]">
                            {spec.persona.candidateName} · {spec.persona.roleTitle}
                          </p>
                          <p className="mt-0.5 text-[10px] text-[#52525B]">{spec.tagline}</p>
                        </div>
                        {active && (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9F1239] text-white">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[10px] text-[#52525B] line-clamp-1">
                        {spec.persona.skills.slice(0, 4).join(' · ')}
                      </p>
                    </button>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#71717A]">
                        <span>{spec.category}</span>
                      </div>
                      {onLoadTemplateSample && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelect(spec.id);
                            onLoadTemplateSample(spec.id);
                            setOpen(false);
                          }}
                          className="cursor-pointer rounded border border-[#E5E0D8] bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-semibold text-[#18181B] transition hover:border-[#9F1239] hover:text-[#9F1239]"
                        >
                          Use Sample
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="col-span-full py-10 text-center text-xs text-[#71717A]">
                  No templates matched &ldquo;{query}&rdquo;.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
