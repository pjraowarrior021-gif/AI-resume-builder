import {
  Download,
  FileDiff,
  FileText,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  analyzeResume,
  chatEditResume,
  downloadExportedResume,
  parseResumeFile,
  tailorResume,
} from './api/client';
import { AgentChatColumn } from './components/AgentChatColumn';
import { AtsScoreCard } from './components/AtsScoreCard';
import { ClarifyingQuestions } from './components/ClarifyingQuestions';
import { DiffView } from './components/DiffView';
import { InputPanel } from './components/InputPanel';
import { ResumePreview } from './components/ResumePreview';
import type {
  ATSReport,
  ChatMessage,
  DiffEntry,
  GapAnalysisResult,
  ResumeData,
  ResumeImage,
  TailoringPreferences,
} from './types/resume';

const SAMPLE_RESUME = `Alex Rivera
alex.rivera@example.com | +1-555-0142 | Austin, TX | github.com/arivera

SUMMARY
Software Engineer with 3+ years of experience building Python and React web applications.

EXPERIENCE
Software Engineer | Northstar Cloud | 2023 - Present | Remote
- Built REST APIs in FastAPI for customer billing and onboarding.
- Collaborated with frontend engineers on React dashboards.

PROJECTS
TaskFlow | Python, React, PostgreSQL
- Built a Kanban task tracker with JWT authentication.

SKILLS
Languages: Python, TypeScript, SQL
Frameworks: FastAPI, React, Tailwind CSS

EDUCATION
B.S. Computer Science | UT Austin | 2022`;

const SAMPLE_ADDITIONS = `- Added Redis caching to FastAPI billing endpoints, cutting p95 latency from 420ms to 140ms.
- Earned AWS Certified Developer - Associate (2025).`;

const SAMPLE_JD = `Senior Backend Engineer (Python / FastAPI)
We are looking for a Backend Engineer experienced with Python, FastAPI, PostgreSQL, Redis caching, Docker, and cloud deployments (AWS). Experience optimizing API latency and mentoring junior engineers is a plus.`;

export function App() {
  const [resumeText, setResumeText] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [preferences, setPreferences] = useState<TailoringPreferences>({
    targetRole: '',
    tone: 'impact-driven',
    pageLimit: 1,
    focusAreas: '',
  });
  const [images, setImages] = useState<ResumeImage[]>([]);

  const [llmProvider, setLlmProvider] = useState('');
  const [llmModel, setLlmModel] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTailoring, setIsTailoring] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [isExporting, setIsExporting] = useState<'pdf' | 'docx' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const [parsedResume, setParsedResume] = useState<ResumeData | null>(null);
  const [gapAnalysis, setGapAnalysis] = useState<GapAnalysisResult | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [tailoredResume, setTailoredResume] = useState<ResumeData | null>(null);
  const [changes, setChanges] = useState<DiffEntry[]>([]);
  const [atsReport, setAtsReport] = useState<ATSReport | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [activeTab, setActiveTab] = useState<'preview' | 'diff'>('preview');
  const [mobilePane, setMobilePane] = useState<'source' | 'editor' | 'preview'>('source');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showSettings) {
        setShowSettings(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSettings]);

  const baseResume = tailoredResume ?? parsedResume;
  const activeResume: ResumeData | null = baseResume ? { ...baseResume, images } : null;

  const handleLoadSample = () => {
    setResumeText(SAMPLE_RESUME);
    setAdditionalInfo(SAMPLE_ADDITIONS);
    setJobDescription(SAMPLE_JD);
    setPreferences({
      targetRole: 'Senior Backend Engineer',
      tone: 'impact-driven',
      pageLimit: 1,
      focusAreas: 'FastAPI, Redis, AWS',
    });
    setError(null);
    setStatusNote('Sample resume and job description loaded.');
  };

  const handleFileUpload = async (file: File) => {
    setError(null);
    setIsUploading(true);
    try {
      const result = await parseResumeFile(file);
      setResumeText(result.text);
      setUploadedFilename(result.filename);
      setStatusNote(`Extracted text from ${result.filename}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse uploaded file.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddImage = (img: ResumeImage) => {
    setImages((prev) => [...prev, img]);
    setStatusNote(`Added image "${img.label}".`);
  };

  const handleUpdateImage = (id: string, patch: Partial<ResumeImage>) => {
    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, ...patch } : img)));
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleAnalyze = async () => {
    setError(null);
    setIsAnalyzing(true);
    setStatusNote('Analyzing resume and job description...');
    try {
      const result = await analyzeResume({
        resumeText,
        additionalInfo,
        jobDescription,
        preferences,
        images,
        llmProvider: llmProvider.trim() || undefined,
        llmModel: llmModel.trim() || undefined,
      });
      setParsedResume(result.parsedResume);
      setGapAnalysis(result.gapAnalysis);
      setTailoredResume(null);
      setChanges([]);
      setAtsReport(null);
      setAnswers({});
      setActiveTab('preview');
      setMobilePane('preview');
      setStatusNote(`Analysis complete: initial JD match is ${result.gapAnalysis.matchScore}%.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.');
      setStatusNote(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTailor = async () => {
    if (!parsedResume) return;
    setError(null);
    setIsTailoring(true);
    setStatusNote('Generating tailored resume and ATS review...');
    try {
      const answerList = Object.entries(answers)
        .filter(([, val]) => val.trim().length > 0)
        .map(([questionId, answer]) => ({ questionId, answer }));

      const result = await tailorResume({
        parsedResume: { ...parsedResume, images },
        additionalInfo,
        jobDescription,
        preferences,
        answers: answerList,
        llmProvider: llmProvider.trim() || undefined,
        llmModel: llmModel.trim() || undefined,
      });
      setTailoredResume(result.tailoredResume);
      setChanges(result.changes);
      setAtsReport(result.atsReport);
      setMobilePane('preview');
      setStatusNote(`Tailored resume ready: ATS score ${result.atsReport.overallScore}%.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tailoring failed.');
      setStatusNote(null);
    } finally {
      setIsTailoring(false);
    }
  };

  const handleChatEdit = async (instruction: string) => {
    if (!activeResume) return;
    setError(null);
    setIsChatting(true);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: instruction,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setStatusNote('Applying your instruction to the resume...');

    try {
      const result = await chatEditResume({
        currentResume: activeResume,
        instruction,
        jobDescription,
        preferences,
        llmProvider: llmProvider.trim() || undefined,
        llmModel: llmModel.trim() || undefined,
      });
      if (tailoredResume) {
        setTailoredResume(result.updatedResume);
      } else {
        setParsedResume(result.updatedResume);
      }
      if (result.updatedResume.images?.length) {
        setImages(result.updatedResume.images);
      }
      setChanges((prev) => [...result.changes, ...prev]);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: result.assistantMessage,
          editCount: result.changes.length,
        },
      ]);
      setStatusNote('Resume updated from your instruction.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to apply edit.';
      setError(msg);
      setChatMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: `Error: ${msg}` },
      ]);
      setStatusNote(null);
    } finally {
      setIsChatting(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    if (!activeResume) return;
    setError(null);
    setIsExporting(format);
    try {
      await downloadExportedResume(format, activeResume);
      setStatusNote(`Downloaded tailored-resume.${format}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to export ${format.toUpperCase()}.`);
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#18181B]">
      <a
        href="#workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#9F1239] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to workspace
      </a>

      <header className="sticky top-0 z-20 border-b border-[#E5E0D8] bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#9F1239]/25 bg-[#9F1239] font-editorial text-lg font-bold text-white">
              F
            </div>
            <div>
              <h1 className="font-editorial text-lg font-bold tracking-tight text-[#18181B]">
                FolioPress
              </h1>
              <p className="text-xs text-[#52525B]">
                Resume Tailoring, Image Embedding &amp; Print Studio
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#18181B] transition hover:bg-[#F2EDE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[36px]"
            >
              Load Sample Resume
            </button>
            <button
              type="button"
              aria-expanded={showSettings}
              onClick={() => setShowSettings((s) => !s)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[36px]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
              Model Settings
            </button>
          </div>
        </div>

        {showSettings && (
          <div className="border-t border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3 sm:px-6">
            <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="llm-provider-select"
                  className="mb-1 block text-xs font-medium text-[#52525B]"
                >
                  LLM Provider Override (optional, defaults to .env)
                </label>
                <select
                  id="llm-provider-select"
                  value={llmProvider}
                  onChange={(e) => setLlmProvider(e.target.value)}
                  className="w-full rounded-md border border-[#D6D0C4] bg-white px-3 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
                >
                  <option value="">Use .env default</option>
                  <option value="gemini">Gemini</option>
                  <option value="openai">OpenAI</option>
                  <option value="openai_compatible">OpenAI-Compatible Gateway</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="llm-model-input"
                  className="mb-1 block text-xs font-medium text-[#52525B]"
                >
                  Model Override (optional, e.g. gemini-3.5-flash-lite, gpt-4o)
                </label>
                <input
                  id="llm-model-input"
                  type="text"
                  value={llmModel}
                  onChange={(e) => setLlmModel(e.target.value)}
                  placeholder="Leave blank to use .env LLM_MODEL"
                  className="w-full rounded-md border border-[#D6D0C4] bg-white px-3 py-2 text-xs text-[#18181B] placeholder-[#71717A] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
                />
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="workspace" className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
        <div aria-live="polite" className="sr-only">
          {statusNote}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-950"
          >
            <span className="font-bold">Error:</span> {error}
          </div>
        )}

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
              aria-selected={mobilePane === pane.id}
              onClick={() => setMobilePane(pane.id)}
              className={`min-h-[44px] cursor-pointer rounded-md px-2 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] ${
                mobilePane === pane.id
                  ? 'bg-[#9F1239] text-white'
                  : 'text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              {pane.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          <div
            className={`space-y-4 md:col-span-6 xl:col-span-4 ${
              mobilePane === 'source' ? 'block' : 'hidden md:block'
            }`}
          >
            <InputPanel
              resumeText={resumeText}
              onResumeTextChange={setResumeText}
              additionalInfo={additionalInfo}
              onAdditionalInfoChange={setAdditionalInfo}
              jobDescription={jobDescription}
              onJobDescriptionChange={setJobDescription}
              preferences={preferences}
              onPreferencesChange={setPreferences}
              images={images}
              onAddImage={handleAddImage}
              onUpdateImage={handleUpdateImage}
              onRemoveImage={handleRemoveImage}
              onFileUpload={handleFileUpload}
              onAnalyze={handleAnalyze}
              isUploading={isUploading}
              isAnalyzing={isAnalyzing}
              uploadedFilename={uploadedFilename}
            />

            {gapAnalysis && (
              <ClarifyingQuestions
                questions={gapAnalysis.clarifyingQuestions}
                answers={answers}
                onAnswerChange={(id, val) => setAnswers((prev) => ({ ...prev, [id]: val }))}
                onTailor={handleTailor}
                isTailoring={isTailoring}
              />
            )}
          </div>

          <div
            className={`md:col-span-6 xl:col-span-3 ${
              mobilePane === 'editor' ? 'block' : 'hidden md:block'
            }`}
          >
            <AgentChatColumn
              messages={chatMessages}
              hasResume={Boolean(activeResume)}
              isSending={isChatting}
              onSendInstruction={handleChatEdit}
            />
          </div>

          <div
            className={`space-y-4 md:col-span-12 xl:col-span-5 ${
              mobilePane === 'preview' ? 'block' : 'hidden md:block'
            }`}
          >
            <AtsScoreCard gapAnalysis={gapAnalysis} atsReport={atsReport} />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Resume output views"
                className="inline-flex rounded-lg border border-[#E5E0D8] bg-white p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'preview'}
                  onClick={() => setActiveTab('preview')}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[34px] ${
                    activeTab === 'preview'
                      ? 'bg-[#9F1239] text-white'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Resume Preview
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'diff'}
                  onClick={() => setActiveTab('diff')}
                  className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[34px] ${
                    activeTab === 'diff'
                      ? 'bg-[#9F1239] text-white'
                      : 'text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  <FileDiff className="h-3.5 w-3.5" aria-hidden="true" />
                  Before / After Diff ({changes.length})
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExport('pdf')}
                  disabled={!activeResume || isExporting !== null}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[36px]"
                >
                  <Download className="h-3.5 w-3.5 text-[#9F1239]" aria-hidden="true" />
                  {isExporting === 'pdf' ? 'Exporting...' : 'Export PDF'}
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('docx')}
                  disabled={!activeResume || isExporting !== null}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[36px]"
                >
                  <Download className="h-3.5 w-3.5 text-[#18181B]" aria-hidden="true" />
                  {isExporting === 'docx' ? 'Exporting...' : 'Export DOCX'}
                </button>
              </div>
            </div>

            {activeTab === 'preview' ? (
              <ResumePreview resume={activeResume} />
            ) : (
              <DiffView changes={changes} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
