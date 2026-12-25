import {
  Award,
  Briefcase,
  Code2,
  Download,
  FileDiff,
  FileSearch,
  FileText,
  HelpCircle,
  Mail,
  Share2,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { decodeSharePayload } from './utils/resumeDiagnostics';
import { AgentChatColumn } from './components/AgentChatColumn';
import { AtsParserView } from './components/AtsParserView';
import { AtsScoreCard } from './components/AtsScoreCard';
import { ClarifyingQuestions } from './components/ClarifyingQuestions';
import { CoverLetterPanel } from './components/CoverLetterPanel';
import { DiffView } from './components/DiffView';
import { ExecutiveBriefPanel } from './components/ExecutiveBriefPanel';
import { GuidedTourModal } from './components/GuidedTourModal';
import { InputPanel } from './components/InputPanel';
import { InterviewPrepPanel } from './components/InterviewPrepPanel';
import { JobTrackerPanel } from './components/JobTrackerPanel';
import { LinkedInPanel } from './components/LinkedInPanel';
import { ModelSettingsDrawer } from './components/ModelSettingsDrawer';
import { ResumePreview } from './components/ResumePreview';
import { SavedVersionsDrawer } from './components/SavedVersionsDrawer';
import { StudioHeader, type WorkspaceMode } from './components/StudioHeader';
import { BlogPanel } from './components/BlogPanel';
import { VersionDiffModal } from './components/VersionDiffModal';
import { YamlEditorView } from './components/YamlEditorView';
import { ZeroToDraftWizard } from './components/ZeroToDraftWizard';
import { useCareerSuite, type CareerTab } from './hooks/useCareerSuite';
import { useResumeWorkspace } from './hooks/useResumeWorkspace';

const CAREER_TABS: { id: CareerTab; label: string; icon: typeof Mail }[] = [
  { id: 'cover', label: 'Cover Letter', icon: Mail },
  { id: 'interview', label: 'Interview Prep', icon: HelpCircle },
  { id: 'linkedin', label: 'LinkedIn Optimizer', icon: Share2 },
  { id: 'executive', label: 'Executive Brief', icon: Award },
  { id: 'jobs', label: 'Job Tracker', icon: Briefcase },
];

export function App() {
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('studio');
  const [showSaved, setShowSaved] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [showVersionDiff, setShowVersionDiff] = useState(false);
  const [experienceMode, setExperienceMode] = useState<'guided' | 'pro'>(() => {
    try {
      return localStorage.getItem('foliopress_exp_mode_v1') === 'pro' ? 'pro' : 'guided';
    } catch {
      return 'guided';
    }
  });
  const [showTour, setShowTour] = useState<boolean>(() => {
    try {
      return localStorage.getItem('foliopress_tour_seen_v1') !== '1';
    } catch {
      return false;
    }
  });
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const ws = useResumeWorkspace();
  const [sharedViewStats, setSharedViewStats] = useState<{ views: number } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareParam = params.get('share');
    if (shareParam) {
      try {
        const decoded = decodeSharePayload(shareParam);
        ws.handleWizardComplete(decoded.resume);
        ws.setTemplate(decoded.template as typeof ws.template);
        const key = `foliopress_share_views_${shareParam.slice(0, 16)}`;
        const views = Number(localStorage.getItem(key) || '0') + 1;
        localStorage.setItem(key, String(views));
        setSharedViewStats({ views });
      } catch {
        // ignore invalid share token
      }
    }
    const jobUrlParam = params.get('jobUrl');
    if (jobUrlParam) {
      ws.setStatusNote(`Clipped job URL from extension: ${jobUrlParam}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const career = useCareerSuite({
    activeResume: ws.activeResume,
    jobDescription: ws.jobDescription,
    preferences: ws.preferences,
    missingKeywords: ws.gapAnalysis?.missingKeywords ?? [],
    llmProvider: ws.llmProvider,
    llmModel: ws.llmModel,
    onError: ws.setError,
    onStatus: (msg) => ws.setStatusNote(msg),
  });

  return (
    <div
      className={`min-h-screen overflow-x-hidden transition-colors ${
        themeMode === 'dark' ? 'studio-dark' : 'bg-[#F3F0EA] text-[#18181B]'
      }`}
    >
      <StudioHeader
        workspaceMode={workspaceMode}
        onWorkspaceModeChange={setWorkspaceMode}
        experienceMode={experienceMode}
        onExperienceModeChange={(mode) => {
          setExperienceMode(mode);
          try {
            localStorage.setItem('foliopress_exp_mode_v1', mode);
          } catch {
            // ignore storage errors
          }
        }}
        onOpenTour={() => setShowTour(true)}
        hasResumeText={Boolean(ws.resumeText.trim())}
        hasGapAnalysis={Boolean(ws.gapAnalysis)}
        hasTailoredResume={Boolean(ws.tailoredResume)}
        hasActiveResume={Boolean(ws.activeResume)}
        savedCount={ws.savedVersions.length}
        showSaved={showSaved}
        showSettings={showSettings}
        themeMode={themeMode}
        onToggleTheme={() => setThemeMode((m) => (m === 'light' ? 'dark' : 'light'))}
        onSaveVersion={ws.handleSaveVersion}
        onToggleSaved={() => setShowSaved((prev) => !prev)}
        onLoadSample={ws.handleLoadSample}
        onToggleSettings={() => setShowSettings((prev) => !prev)}
      >
        {showSaved && (
          <SavedVersionsDrawer
            versions={ws.savedVersions}
            onLoad={(ver) => {
              ws.handleLoadVersion(ver);
              setShowSaved(false);
            }}
            onDelete={ws.handleDeleteVersion}
            onClose={() => setShowSaved(false)}
          />
        )}
        {showSettings && (
          <ModelSettingsDrawer
            llmProvider={ws.llmProvider}
            llmModel={ws.llmModel}
            llmApiKey={ws.llmApiKey}
            onProviderChange={ws.setLlmProvider}
            onModelChange={ws.setLlmModel}
            onApiKeyChange={ws.setLlmApiKey}
            onClose={() => setShowSettings(false)}
          />
        )}
      </StudioHeader>

      <main id="workspace" className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
        <div aria-live="polite" className="sr-only">
          {ws.statusNote}
        </div>

        {sharedViewStats && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#1E3A8A]/30 bg-[#EFF6FF] px-4 py-2.5 text-xs text-[#1E3A8A]">
            <span>
              <strong>Shared Resume View:</strong> Opened {sharedViewStats.views}x in this browser session.
            </span>
            <button
              type="button"
              onClick={() => {
                setSharedViewStats(null);
                window.history.replaceState({}, '', '/');
              }}
              className="cursor-pointer rounded bg-[#1E3A8A] px-2.5 py-1 text-[11px] font-semibold text-white"
            >
              Clone into Studio
            </button>
          </div>
        )}

        {ws.error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-950"
          >
            <span className="font-bold">Error:</span> {ws.error}
          </div>
        )}

        {workspaceMode === 'blog' ? (
          <BlogPanel onOpenStudio={() => setWorkspaceMode('studio')} />
        ) : workspaceMode === 'career' ? (
          <div className="mx-auto max-w-4xl space-y-4">
            <div
              role="tablist"
              aria-label="Career suite tools"
              className="inline-flex flex-wrap gap-1 rounded-lg border border-[#E5E0D8] bg-white p-1"
            >
              {CAREER_TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={career.careerTab === id}
                  onClick={() => career.setCareerTab(id)}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[38px] ${
                    career.careerTab === id
                      ? 'bg-[#9F1239] text-white'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>

            {career.careerTab === 'cover' && (
              <CoverLetterPanel
                hasResume={Boolean(ws.activeResume)}
                coverLetter={career.coverLetter}
                isGenerating={career.isGeneratingCover}
                onGenerate={() => void career.handleGenerateCoverLetter()}
                resume={ws.activeResume}
                jobDescription={ws.jobDescription}
                preferences={ws.preferences}
                missingKeywords={ws.gapAnalysis?.missingKeywords ?? []}
              />
            )}
            {career.careerTab === 'interview' && (
              <InterviewPrepPanel
                hasResume={Boolean(ws.activeResume)}
                prep={career.interviewPrep}
                isGenerating={career.isGeneratingPrep}
                onGenerate={() => void career.handleGenerateInterviewPrep()}
                jobDescription={ws.jobDescription}
              />
            )}
            {career.careerTab === 'linkedin' && (
              <LinkedInPanel
                hasResume={Boolean(ws.activeResume)}
                data={career.linkedinData}
                isGenerating={career.isOptimizingLinkedin}
                onGenerate={() => void career.handleOptimizeLinkedin()}
              />
            )}
            {career.careerTab === 'executive' && (
              <ExecutiveBriefPanel
                hasResume={Boolean(ws.activeResume)}
                brief={career.executiveBrief}
                isGenerating={career.isGeneratingBrief}
                onGenerate={() => void career.handleGenerateExecutiveBrief()}
              />
            )}
            {career.careerTab === 'jobs' && (
              <JobTrackerPanel
                jobs={career.jobs}
                savedVersions={ws.savedVersions}
                defaultRole={ws.preferences.targetRole}
                onAddJob={career.handleAddJob}
                onUpdateStatus={career.handleUpdateJobStatus}
                onDeleteJob={career.handleDeleteJob}
                onLoadSnapshot={(ver) => {
                  ws.handleLoadVersion(ver);
                  setWorkspaceMode('studio');
                }}
              />
            )}
          </div>
        ) : (
          <>
            <div
              role="tablist"
              aria-label="Mobile workspace sections"
              className="mb-4 grid grid-cols-3 gap-1 rounded-lg border border-[#E5E0D8] bg-white p-1 md:hidden"
            >
              {(
                [
                  { id: 'source', label: '1. Source' },
                  { id: 'editor', label: '2. Ask Editor' },
                  { id: 'preview', label: '3. Preview' },
                ] as const
              ).map((pane) => (
                <button
                  key={pane.id}
                  type="button"
                  role="tab"
                  aria-selected={ws.mobilePane === pane.id}
                  onClick={() => ws.setMobilePane(pane.id)}
                  className={`min-h-[44px] cursor-pointer rounded-md px-2 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] ${
                    ws.mobilePane === pane.id
                      ? 'bg-[#9F1239] text-white'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  {pane.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div
                className={`min-w-0 space-y-4 md:col-span-6 xl:col-span-3 ${
                  ws.mobilePane === 'source' ? 'block' : 'hidden md:block'
                }`}
              >
                <InputPanel
                  resumeText={ws.resumeText}
                  onResumeTextChange={ws.setResumeText}
                  additionalInfo={ws.additionalInfo}
                  onAdditionalInfoChange={ws.setAdditionalInfo}
                  jobDescription={ws.jobDescription}
                  onJobDescriptionChange={ws.setJobDescription}
                  preferences={ws.preferences}
                  onPreferencesChange={ws.setPreferences}
                  images={ws.images}
                  onAddImage={ws.handleAddImage}
                  onUpdateImage={ws.handleUpdateImage}
                  onRemoveImage={ws.handleRemoveImage}
                  onFileUpload={(f) => void ws.handleFileUpload(f)}
                  onAnalyze={() => void ws.handleAnalyze()}
                  isUploading={ws.isUploading}
                  isAnalyzing={ws.isAnalyzing}
                  uploadedFilename={ws.uploadedFilename}
                  onOpenWizard={() => setShowWizard(true)}
                />

                {ws.gapAnalysis && (
                  <ClarifyingQuestions
                    questions={ws.gapAnalysis.clarifyingQuestions}
                    answers={ws.answers}
                    onAnswerChange={(id, val) =>
                      ws.setAnswers((prev) => ({ ...prev, [id]: val }))
                    }
                    onTailor={() => void ws.handleTailor()}
                    isTailoring={ws.isTailoring}
                  />
                )}
              </div>

              <div
                className={`min-w-0 md:col-span-6 xl:col-span-3 ${
                  ws.mobilePane === 'editor' ? 'block' : 'hidden md:block'
                }`}
              >
                <AgentChatColumn
                  messages={ws.chatMessages}
                  hasResume={Boolean(ws.activeResume)}
                  isSending={ws.isChatting}
                  onSendInstruction={(inst) => void ws.handleChatEdit(inst)}
                />
              </div>

              <div
                className={`min-w-0 space-y-3 md:col-span-12 xl:col-span-6 ${
                  ws.mobilePane === 'preview' ? 'block' : 'hidden md:block'
                }`}
              >
                <AtsScoreCard
                  resume={ws.activeResume}
                  jobDescription={ws.jobDescription}
                  gapAnalysis={ws.gapAnalysis}
                  atsReport={ws.atsReport}
                  onApplyBulletRewrite={ws.handleApplyBulletRewrite}
                  onWeaveKeyword={ws.handleWeaveKeyword}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="tablist"
                    aria-label="Resume output views"
                    className="inline-flex flex-wrap gap-1 rounded-lg border border-[#E5E0D8] bg-white p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={ws.activeTab === 'preview'}
                      onClick={() => ws.setActiveTab('preview')}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[34px] ${
                        ws.activeTab === 'preview'
                          ? 'bg-[#9F1239] text-white'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      {experienceMode === 'guided' ? 'Resume Preview' : 'Preview'}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={ws.activeTab === 'yaml'}
                      onClick={() => ws.setActiveTab('yaml')}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[34px] ${
                        ws.activeTab === 'yaml'
                          ? 'bg-[#9F1239] text-white'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {experienceMode === 'guided' ? 'Code View' : 'YAML'}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={ws.activeTab === 'diff'}
                      onClick={() => ws.setActiveTab('diff')}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[34px] ${
                        ws.activeTab === 'diff'
                          ? 'bg-[#9F1239] text-white'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      <FileDiff className="h-3.5 w-3.5" aria-hidden="true" />
                      {experienceMode === 'guided' ? `Changes (${ws.changes.length})` : `Diff (${ws.changes.length})`}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={ws.activeTab === 'parser'}
                      onClick={() => ws.setActiveTab('parser')}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[34px] ${
                        ws.activeTab === 'parser'
                          ? 'bg-[#9F1239] text-white'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                      {experienceMode === 'guided' ? 'Bot Check' : 'ATS Parser'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void ws.handleExport('pdf')}
                      disabled={!ws.activeResume || ws.isExporting !== null}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md bg-[#18181B] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#27272A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[36px]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      {ws.isExporting === 'pdf' ? 'Exporting...' : 'Download PDF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void ws.handleExport('docx')}
                      disabled={!ws.activeResume || ws.isExporting !== null}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[36px]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#18181B]" aria-hidden="true" />
                      {ws.isExporting === 'docx' ? 'Exporting...' : 'DOCX'}
                    </button>
                    {(['json', 'yaml', 'md'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        disabled={!ws.activeResume}
                        onClick={() => ws.handleExportStructured(fmt)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center rounded-md border border-[#D6D0C4] bg-white px-2 py-1.5 text-[11px] font-semibold uppercase text-[#18181B] transition hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[36px]"
                      >
                        .{fmt}
                      </button>
                    ))}
                    <input
                      ref={importInputRef}
                      type="file"
                      accept=".json,.yaml,.yml"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void ws.handleImportStructured(file);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] sm:min-h-[36px]"
                    >
                      <Upload className="h-3 w-3" aria-hidden="true" />
                      Import
                    </button>
                  </div>
                </div>

                {ws.activeTab === 'preview' && (
                  <ResumePreview
                    resume={ws.activeResume}
                    jobDescription={ws.jobDescription}
                    template={ws.template}
                    density={ws.density}
                    fontStyle={ws.fontStyle}
                    typography={ws.typography}
                    onTemplateChange={ws.setTemplate}
                    onDensityChange={ws.setDensity}
                    onFontStyleChange={ws.setFontStyle}
                    onTypographyChange={ws.setTypography}
                    onUpdateResume={ws.handleInlineUpdateResume}
                    onLoadSample={ws.handleLoadSample}
                    canUndo={ws.canUndo}
                    canRedo={ws.canRedo}
                    onUndo={ws.handleUndo}
                    onRedo={ws.handleRedo}
                    onFitToOnePage={ws.handleFitToOnePage}
                    onOpenDiffModal={() => setShowVersionDiff(true)}
                    experienceMode={experienceMode}
                    onOpenWizard={() => setShowWizard(true)}
                  />
                )}
                {ws.activeTab === 'yaml' && (
                  <YamlEditorView
                    resume={ws.activeResume}
                    onUpdateResume={ws.handleInlineUpdateResume}
                  />
                )}
                {ws.activeTab === 'diff' && <DiffView changes={ws.changes} />}
                {ws.activeTab === 'parser' && (
                  <AtsParserView
                    resume={ws.activeResume}
                    template={ws.template}
                    density={ws.density}
                    fontStyle={ws.fontStyle}
                  />
                )}
              </div>
            </div>
          </>
        )}
      </main>
      <ZeroToDraftWizard
        open={showWizard}
        onClose={() => setShowWizard(false)}
        onComplete={ws.handleWizardComplete}
      />
      <GuidedTourModal
        open={showTour}
        onClose={(dontShowAgain) => {
          setShowTour(false);
          if (dontShowAgain) {
            try {
              localStorage.setItem('foliopress_tour_seen_v1', '1');
            } catch {
              // ignore storage errors
            }
          }
        }}
      />
      {ws.activeResume && (
        <VersionDiffModal
          open={showVersionDiff}
          onClose={() => setShowVersionDiff(false)}
          currentResume={ws.activeResume}
          savedVersions={ws.savedVersions}
        />
      )}
    </div>
  );
}

export default App;
