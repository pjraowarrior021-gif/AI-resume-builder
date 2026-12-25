import { Bookmark, BookOpen, HelpCircle, Menu, Moon, SlidersHorizontal, Sun, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';

export type WorkspaceMode = 'studio' | 'career' | 'blog';

interface StudioHeaderProps {
  workspaceMode: WorkspaceMode;
  onWorkspaceModeChange: (mode: WorkspaceMode) => void;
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="border-b border-[#E5E0D8] bg-[#FAF8F5]/95 backdrop-blur-sm md:sticky md:top-0 md:z-20">
      <a
        href="#workspace"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-md focus:bg-[#18181B] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to workspace
      </a>

      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#18181B] font-editorial text-base font-bold text-[#FAF8F5] sm:h-9 sm:w-9 sm:text-lg">
              F
            </div>
            <div className="hidden sm:block">
              <h1 className="font-editorial text-lg font-bold tracking-tight text-[#18181B]">
                FolioPress
              </h1>
              <p className="text-[11px] text-[#52525B]">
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
              className={`min-h-[34px] cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[36px] sm:px-3 sm:py-1.5 sm:text-xs ${
                workspaceMode === 'studio'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Studio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workspaceMode === 'career'}
              onClick={() => onWorkspaceModeChange('career')}
              className={`min-h-[34px] cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[36px] sm:px-3 sm:py-1.5 sm:text-xs ${
                workspaceMode === 'career'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              Career
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workspaceMode === 'blog'}
              onClick={() => onWorkspaceModeChange('blog')}
              className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[36px] sm:px-3 sm:py-1.5 sm:text-xs ${
                workspaceMode === 'blog'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              <BookOpen className="hidden h-3.5 w-3.5 sm:inline" aria-hidden="true" />
              Guides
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

        {/* Desktop controls */}
        <div className="hidden items-center gap-1.5 sm:flex sm:gap-2">
          <div
            role="group"
            aria-label="Interface complexity"
            className="hidden items-center rounded-lg border border-[#D6D0C4] bg-[#F3F0EA] p-0.5 lg:inline-flex"
          >
            {(['guided', 'pro'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onExperienceModeChange(m)}
                className={`min-h-[30px] cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition ${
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
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-white px-2.5 py-1 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5]"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#9F1239]" aria-hidden="true" />
            <span className="hidden md:inline">Guide</span>
          </button>
          <button
            type="button"
            onClick={onSaveVersion}
            disabled={!hasActiveResume}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-white px-3 py-1 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#9F1239]" aria-hidden="true" />
            Save Version
          </button>
          <button
            type="button"
            aria-expanded={showSaved}
            onClick={onToggleSaved}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-white px-3 py-1 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
          >
            Saved ({savedCount})
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#18181B] transition hover:bg-[#F2EDE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
          >
            Load Sample
          </button>
          <button
            type="button"
            aria-expanded={showSettings}
            onClick={onToggleSettings}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-white px-3 py-1 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
            <span className="hidden lg:inline">Model </span>Settings
          </button>
          <button
            type="button"
            aria-label={themeMode === 'dark' ? 'Switch to light studio theme' : 'Switch to dark studio theme'}
            onClick={onToggleTheme}
            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-md border border-[#D6D0C4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
          >
            {themeMode === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#52525B]" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Compact mobile actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:hidden">
          <button
            type="button"
            aria-label={themeMode === 'dark' ? 'Switch to light studio theme' : 'Switch to dark studio theme'}
            onClick={onToggleTheme}
            className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-md border border-[#D6D0C4] bg-white text-[#18181B]"
          >
            {themeMode === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#52525B]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-label="Open studio menu"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-md border border-[#D6D0C4] bg-white text-[#18181B]"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#E5E0D8] bg-[#FAF8F5] px-3 py-2.5 sm:hidden">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onLoadSample();
                setMobileMenuOpen(false);
              }}
              className="min-h-[40px] cursor-pointer rounded-md border border-[#D6D0C4] bg-white px-3 text-xs font-semibold text-[#18181B]"
            >
              Load Sample
            </button>
            <button
              type="button"
              disabled={!hasActiveResume}
              onClick={() => {
                onSaveVersion();
                setMobileMenuOpen(false);
              }}
              className="min-h-[40px] cursor-pointer rounded-md border border-[#D6D0C4] bg-white px-3 text-xs font-semibold text-[#18181B] disabled:opacity-40"
            >
              Save Version
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleSaved();
                setMobileMenuOpen(false);
              }}
              className="min-h-[40px] cursor-pointer rounded-md border border-[#D6D0C4] bg-white px-3 text-xs font-semibold text-[#18181B]"
            >
              Saved ({savedCount})
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleSettings();
                setMobileMenuOpen(false);
              }}
              className="min-h-[40px] cursor-pointer rounded-md border border-[#D6D0C4] bg-white px-3 text-xs font-semibold text-[#18181B]"
            >
              Model Settings
            </button>
            <button
              type="button"
              onClick={() => {
                onOpenTour();
                setMobileMenuOpen(false);
              }}
              className="min-h-[40px] cursor-pointer rounded-md border border-[#D6D0C4] bg-white px-3 text-xs font-semibold text-[#18181B]"
            >
              Quick Guide
            </button>
            <button
              type="button"
              onClick={() => {
                onExperienceModeChange(experienceMode === 'guided' ? 'pro' : 'guided');
                setMobileMenuOpen(false);
              }}
              className="min-h-[40px] cursor-pointer rounded-md border border-[#D6D0C4] bg-white px-3 text-xs font-semibold text-[#18181B]"
            >
              Mode: {experienceMode === 'guided' ? 'Guided' : 'Pro'}
            </button>
          </div>
        </div>
      )}

      {children}
    </header>
  );
}
