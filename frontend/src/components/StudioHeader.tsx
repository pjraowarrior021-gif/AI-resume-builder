import { Bookmark, HelpCircle, Moon, SlidersHorizontal, Sun } from 'lucide-react';
import type { ReactNode } from 'react';

interface StudioHeaderProps {
  workspaceMode: 'studio' | 'career';
  onWorkspaceModeChange: (mode: 'studio' | 'career') => void;
  experienceMode: 'guided' | 'pro';
  onExperienceModeChange: (mode: 'guided' | 'pro') => void;
  onOpenTour: () => void;
  hasResumeText: boolean;
  hasGapAnalysis: boolean;
  hasTailoredResume: boolean;
  hasActiveResume: boolean;
  savedCount: number;
  showSaved: boolean;
  showSettings: boolean;
  themeMode: 'light' | 'dark';
  onToggleTheme: () => void;
  onSaveVersion: () => void;
  onToggleSaved: () => void;
  onLoadSample: () => void;
  onToggleSettings: () => void;
  children?: ReactNode;
}

export function StudioHeader({
  workspaceMode,
  onWorkspaceModeChange,
  experienceMode,
  onExperienceModeChange,
  onOpenTour,
  hasResumeText,
  hasGapAnalysis,
  hasTailoredResume,
  hasActiveResume,
  savedCount,
  showSaved,
  showSettings,
  themeMode,
  onToggleTheme,
  onSaveVersion,
  onToggleSaved,
  onLoadSample,
  onToggleSettings,
  children,
}: StudioHeaderProps) {
  return (
    <header className="border-b border-[#E5E0D8] bg-[#FAF8F5]/95 backdrop-blur-sm md:sticky md:top-0 md:z-20">
      <a
        href="#workspace"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-md focus:bg-[#18181B] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to workspace
      </a>

      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-6 sm:py-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#18181B] font-editorial text-base font-bold text-[#FAF8F5] sm:h-9 sm:w-9 sm:text-lg">
              F
            </div>
            <div>
              <h1 className="font-editorial text-base font-bold tracking-tight text-[#18181B] sm:text-lg">
                FolioPress
              </h1>
              <p className="hidden text-[11px] text-[#52525B] sm:block">
                Resume Tailoring &amp; Print Studio
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Primary workspace mode"
            className="inline-flex items-center rounded-lg border border-[#E5E0D8] bg-[#F3F0EA] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={workspaceMode === 'studio'}
              onClick={() => onWorkspaceModeChange('studio')}
              className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] ${
                workspaceMode === 'studio'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Resume Studio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workspaceMode === 'career'}
              onClick={() => onWorkspaceModeChange('career')}
              className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] ${
                workspaceMode === 'career'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Career Suite
            </button>
          </div>

          <ol
            aria-label="Workflow progress"
            className="hidden items-center gap-2 border-l border-[#E5E0D8] pl-4 text-xs xl:flex"
          >
            <li className={`font-semibold ${hasResumeText ? 'text-[#047857]' : 'text-[#18181B]'}`}>
              1. Source &amp; JD
            </li>
            <li aria-hidden="true" className="text-[#71717A]">/</li>
            <li
              className={`font-semibold ${
                hasTailoredResume
                  ? 'text-[#047857]'
                  : hasGapAnalysis
                    ? 'text-[#9F1239]'
                    : 'text-[#52525B]'
              }`}
            >
              2. Tailor &amp; Coach
            </li>
            <li aria-hidden="true" className="text-[#71717A]">/</li>
            <li className={`font-semibold ${hasActiveResume ? 'text-[#18181B]' : 'text-[#52525B]'}`}>
              3. Print &amp; Apply
            </li>
          </ol>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="Interface complexity"
            className="inline-flex items-center rounded-lg border border-[#D6D0C4] bg-[#F3F0EA] p-0.5"
          >
            {(['guided', 'pro'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onExperienceModeChange(m)}
                className={`min-h-[30px] cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold capitalize transition sm:px-2.5 ${
                  experienceMode === m
                    ? 'bg-white text-[#18181B] shadow-xs'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {m === 'guided' ? 'Guided' : 'Pro'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onOpenTour}
            title="Open 4-step Quick Start Guide"
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] sm:min-h-[36px] sm:px-2.5 sm:text-xs"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#9F1239]" aria-hidden="true" />
            Guide
          </button>
          <button
            type="button"
            onClick={onSaveVersion}
            disabled={!hasActiveResume}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[36px] sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#9F1239]" aria-hidden="true" />
            <span>Save<span className="hidden sm:inline"> Version</span></span>
          </button>
          <button
            type="button"
            aria-expanded={showSaved}
            onClick={onToggleSaved}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[36px] sm:px-3 sm:text-xs"
          >
            Saved ({savedCount})
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-[#FAF8F5] px-2 py-1 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#F2EDE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[36px] sm:px-3 sm:text-xs"
          >
            <span><span className="hidden sm:inline">Load </span>Sample<span className="hidden sm:inline"> Resume</span></span>
          </button>
          <button
            type="button"
            aria-expanded={showSettings}
            onClick={onToggleSettings}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[36px] sm:gap-1.5 sm:px-3 sm:text-xs"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
            <span><span className="hidden sm:inline">Model </span>Settings</span>
          </button>
          <button
            type="button"
            aria-label={themeMode === 'dark' ? 'Switch to light studio theme' : 'Switch to dark studio theme'}
            onClick={onToggleTheme}
            className="inline-flex min-h-[34px] cursor-pointer items-center justify-center rounded-md border border-[#D6D0C4] bg-white px-2 py-1 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[36px] sm:px-2.5 sm:py-1.5"
          >
            {themeMode === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-600" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#52525B]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {children}
    </header>
  );
}
