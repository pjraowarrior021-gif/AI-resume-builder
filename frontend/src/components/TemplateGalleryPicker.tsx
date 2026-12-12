import { LayoutGrid, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  getTemplateConfig,
  QUICK_FAVORITE_IDS,
  TEMPLATE_CATEGORIES,
  TEMPLATE_REGISTRY,
  type TemplateCategory,
  type TemplateConfig,
} from '../constants/templateRegistry';
import type { ResumeTemplate } from '../types/resume';

interface TemplateGalleryPickerProps {
  template: ResumeTemplate;
  onSelectTemplate: (next: ResumeTemplate) => void;
}

function MiniTemplatePreview({ spec }: { spec: TemplateConfig }) {
  const mode = spec.layoutMode ?? 'single-column';
  const isCentered = spec.headerStyle === 'centered-serif';
  const isLeftSpine = spec.headerStyle === 'left-spine';
  const isTinted = spec.headerStyle === 'boxed-top' || spec.headerStyle === 'split-band';

  if (mode === 'dark-sidebar' || mode === 'left-sidebar') {
    const isDarkSide = mode === 'dark-sidebar';
    return (
      <div
        className="mb-2 grid h-16 w-full grid-cols-12 overflow-hidden rounded border border-[#E5E0D8] bg-white"
        aria-hidden="true"
      >
        <div
          className="col-span-4 space-y-1 p-1.5"
          style={{ backgroundColor: spec.sidebarHex ?? spec.accentHex }}
        >
          <div className={`mx-auto h-3 w-3 rounded-full ${isDarkSide ? 'bg-white/80' : 'bg-[#18181B]/70'}`} />
          <div className={`h-1 w-full rounded-xs ${isDarkSide ? 'bg-white/60' : 'bg-[#18181B]/40'}`} />
          <div className={`h-1 w-3/4 rounded-xs ${isDarkSide ? 'bg-white/40' : 'bg-[#18181B]/25'}`} />
        </div>
        <div className="col-span-8 space-y-1 p-1.5">
          <div className="h-1.5 w-12 rounded-xs bg-[#18181B]" />
          <div className="h-1 w-8 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
          <div className="mt-1 h-1 w-full rounded-xs bg-[#E5E0D8]" />
          <div className="h-1 w-5/6 rounded-xs bg-[#E5E0D8]" />
        </div>
      </div>
    );
  }

  if (mode === 'banner-two-col') {
    return (
      <div
        className="mb-2 h-16 w-full overflow-hidden rounded border border-[#E5E0D8] bg-white"
        aria-hidden="true"
      >
        <div className="px-2 py-1.5" style={{ backgroundColor: spec.accentHex }}>
          <div className="h-1.5 w-14 rounded-xs bg-white" />
          <div className="mt-0.5 h-1 w-9 rounded-xs bg-white/70" />
        </div>
        <div className="grid grid-cols-12 gap-1.5 p-1.5">
          <div className="col-span-4 space-y-1">
            <div className="h-1 w-full rounded-xs bg-[#E5E0D8]" />
            <div className="h-1 w-3/4 rounded-xs bg-[#E5E0D8]" />
          </div>
          <div className="col-span-8 space-y-1">
            <div className="h-1 w-full rounded-xs bg-[#E5E0D8]" />
            <div className="h-1 w-5/6 rounded-xs bg-[#E5E0D8]" />
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'dark-noir') {
    return (
      <div
        className="mb-2 h-16 w-full overflow-hidden rounded border border-[#27272A] bg-[#09090B] p-2"
        aria-hidden="true"
      >
        <div className="flex items-center gap-1.5 border-b border-[#27272A] pb-1">
          <div className="h-3 w-3 rounded-full" style={{ backgroundColor: spec.accentHex }} />
          <div className="h-1.5 w-14 rounded-xs bg-white" />
        </div>
        <div className="mt-1.5 space-y-1">
          <div className="h-1 w-8 rounded-xs" style={{ backgroundColor: spec.accentHex }} />
          <div className="h-1 w-full rounded-xs bg-[#27272A]" />
          <div className="h-1 w-4/5 rounded-xs bg-[#27272A]" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="mb-2 h-16 w-full overflow-hidden rounded border border-[#E5E0D8] bg-white p-2"
      aria-hidden="true"
    >
      <div
        className={`pb-1 ${isCentered ? 'text-center' : ''} ${
          isLeftSpine ? 'border-l-2 pl-1.5' : 'border-b'
        }`}
        style={{
          borderColor: spec.accentHex,
          backgroundColor: isTinted ? spec.secondaryHex : undefined,
        }}
      >
        <div className={`h-1.5 w-14 rounded-xs bg-[#18181B] ${isCentered ? 'mx-auto' : ''}`} />
        <div
          className={`mt-1 h-1 w-20 rounded-xs opacity-60 ${isCentered ? 'mx-auto' : ''}`}
          style={{ backgroundColor: spec.accentHex }}
        />
      </div>
      <div className="mt-1.5 space-y-1">
        <div
          className="h-1 w-8 rounded-xs"
          style={{ backgroundColor: spec.accentHex }}
        />
        <div className="h-1 w-full rounded-xs bg-[#E5E0D8]" />
        <div className="h-1 w-4/5 rounded-xs bg-[#E5E0D8]" />
      </div>
    </div>
  );
}

export function TemplateGalleryPicker({
  template,
  onSelectTemplate,
}: TemplateGalleryPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'All' | TemplateCategory>('All');
  const [query, setQuery] = useState('');

  const activeSpec = getTemplateConfig(template);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATE_REGISTRY.filter((t) => {
      const catOk = selectedCategory === 'All' || t.category === selectedCategory;
      const queryOk =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.headerStyle.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [selectedCategory, query]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Resume templates">
        {QUICK_FAVORITE_IDS.map((favId) => {
          const spec = getTemplateConfig(favId);
          const active = template === spec.id;
          return (
            <button
              key={spec.id}
              type="button"
              onClick={() => onSelectTemplate(spec.id)}
              title={`${spec.name} (${spec.category})`}
              aria-label={`Select ${spec.name} template`}
              aria-pressed={active}
              className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] ${
                active
                  ? 'border-[#18181B] bg-[#FAF8F5] text-[#18181B]'
                  : 'border-[#E5E0D8] bg-white text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: spec.accentHex }}
                aria-hidden="true"
              />
              <span className="hidden xl:inline">{spec.name.split(' ')[0]}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-md border border-[#18181B]/25 bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#18181B] transition hover:border-[#9F1239] hover:text-[#9F1239] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
        >
          <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{activeSpec.name}</span>
          <span className="rounded bg-[#18181B] px-1.5 py-0.5 text-[10px] text-white">
            {TEMPLATE_REGISTRY.length}
          </span>
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resume Template Gallery"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] bg-white px-5 py-3.5">
              <div>
                <h2 className="font-editorial text-lg font-bold text-[#18181B]">
                  Template Gallery ({TEMPLATE_REGISTRY.length} ATS-Safe Designs)
                </h2>
                <p className="text-xs text-[#52525B]">
                  Every template renders 1:1 across browser preview, Web Folio HTML, PDF, and DOCX
                </p>
              </div>
              <button
                type="button"
                aria-label="Close template gallery"
                onClick={() => setIsOpen(false)}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-3 text-xs font-semibold text-[#18181B] hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Close
              </button>
            </div>

            <div className="space-y-3 border-b border-[#E5E0D8] bg-white px-5 py-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52525B]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search templates by name, category, or header style..."
                  aria-label="Search resume templates"
                  className="w-full rounded-md border border-[#D6D0C4] bg-[#FAF8F5] py-2 pl-8 pr-3 text-xs text-[#18181B] placeholder-[#71717A] focus:border-[#9F1239] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['All', ...TEMPLATE_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                      selectedCategory === cat
                        ? 'border-[#9F1239] bg-[#9F1239] text-white'
                        : 'border-[#E5E0D8] bg-[#FAF8F5] text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    {cat === 'All' ? `All (${TEMPLATE_REGISTRY.length})` : cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filtered.map((spec) => {
                const isSelected = template === spec.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => {
                      onSelectTemplate(spec.id);
                      setIsOpen(false);
                    }}
                    className={`flex cursor-pointer flex-col rounded-lg border p-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] ${
                      isSelected
                        ? 'border-[#9F1239] bg-white ring-2 ring-[#9F1239]/25'
                        : 'border-[#E5E0D8] bg-white hover:border-[#18181B]/40'
                    }`}
                  >
                    <MiniTemplatePreview spec={spec} />
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#18181B]">{spec.name}</span>
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: spec.accentHex }}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="mt-0.5 text-[10px] text-[#52525B]">{spec.category}</span>
                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#52525B]">
                      <span>{spec.headerStyle}</span>
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-900">
                        ATS
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
