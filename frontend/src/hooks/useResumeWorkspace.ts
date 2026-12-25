import { useState } from 'react';
import {
  analyzeResume,
  chatEditResume,
  downloadExportedResume,
  parseResumeFile,
  tailorResume,
} from '../api/client';
import {
  DEFAULT_PREFERENCES,
  SAMPLE_ADDITIONS,
  SAMPLE_JD,
  SAMPLE_PARSED_RESUME,
  SAMPLE_RESUME,
} from '../constants/sampleData';
import type {
  ATSReport,
  BulletTarget,
  ChatMessage,
  DiffEntry,
  GapAnalysisResult,
  ResumeData,
  ResumeDensity,
  ResumeFontStyle,
  ResumeImage,
  ResumeTemplate,
  SavedVersion,
  TailoringPreferences,
  TypographySettings,
} from '../types/resume';
import { useLocalStorageState } from './useLocalStorageState';
import {
  jsonToResume,
  markdownToResume,
  resumeToJsonResume,
  resumeToMarkdown,
  resumeToYaml,
  yamlToResume,
} from '../utils/yamlCodec';

export function useResumeWorkspace() {
  const [resumeText, setResumeText] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [preferences, setPreferences] = useState<TailoringPreferences>(DEFAULT_PREFERENCES);
  const [images, setImages] = useState<ResumeImage[]>([]);

  const [llmProvider, setLlmProvider] = useState('');
  const [llmModel, setLlmModel] = useState('');
  const [llmApiKey, setLlmApiKey] = useState('');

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

  const [activeTab, setActiveTab] = useState<'preview' | 'yaml' | 'diff' | 'parser'>('preview');
  const [mobilePane, setMobilePane] = useState<'source' | 'editor' | 'preview'>('source');
  const [template, setTemplate] = useState<ResumeTemplate>('meridian-exec');
  const [density, setDensity] = useState<ResumeDensity>('balanced');
  const [fontStyle, setFontStyle] = useState<ResumeFontStyle>('editorial');
  const [typography, setTypography] = useState<TypographySettings>({
    paperSize: 'letter',
    fontSizePt: 9.5,
    lineHeight: 1.38,
    marginPt: 40,
    showQrCode: false,
  });
  const [undoStack, setUndoStack] = useState<ResumeData[]>([]);
  const [redoStack, setRedoStack] = useState<ResumeData[]>([]);

  const [savedVersions, setSavedVersions] = useLocalStorageState<SavedVersion[]>(
    'foliopress_saved_versions_v1',
    [],
  );

  const baseResume = tailoredResume ?? parsedResume;
  const activeResume: ResumeData | null = baseResume ? { ...baseResume, images } : null;

  const providerOverride = llmProvider.trim() || undefined;
  const modelOverride = llmModel.trim() || undefined;

  const handleLoadSample = () => {
    setResumeText(SAMPLE_RESUME);
    setAdditionalInfo(SAMPLE_ADDITIONS);
    setJobDescription(SAMPLE_JD);
    setPreferences({
      targetRole: 'Senior Backend Engineer',
      tone: 'impact-driven',
      pageLimit: 1,
      focusAreas: 'Python, FastAPI, Redis caching, AWS',
    });
    setParsedResume(SAMPLE_PARSED_RESUME);
    setTailoredResume(null);
    setGapAnalysis(null);
    setChanges([]);
    setAtsReport(null);
    setUploadedFilename(null);
    setError(null);
    setActiveTab('preview');
    setMobilePane('preview');
    setStatusNote('Loaded sample resume and preview sheet.');
  };

  const handleFileUpload = async (file: File) => {
    setError(null);
    setIsUploading(true);
    setStatusNote(`Extracting text from ${file.name}...`);
    try {
      const parsed = await parseResumeFile(file);
      setResumeText(parsed.text);
      setUploadedFilename(parsed.filename);
      setStatusNote(`Loaded ${parsed.filename}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not parse uploaded file.');
      setStatusNote(null);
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
        llmProvider: providerOverride,
        llmModel: modelOverride,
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
        llmProvider: providerOverride,
        llmModel: modelOverride,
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
        llmProvider: providerOverride,
        llmModel: modelOverride,
      });
      if (tailoredResume) {
        setTailoredResume(result.updatedResume);
      } else {
        setParsedResume(result.updatedResume);
      }
      if (result.updatedResume.images) {
        setImages(result.updatedResume.images);
      }
      if (result.changes.length > 0) {
        setChanges((prev) => [...prev, ...result.changes]);
      }
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: result.assistantMessage,
          editCount: result.changes.length,
        },
      ]);
      setMobilePane('preview');
      setStatusNote(result.assistantMessage);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Edit instruction failed.';
      setError(msg);
      setChatMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: 'assistant', text: `Could not apply edit: ${msg}` },
      ]);
    } finally {
      setIsChatting(false);
    }
  };

  const handleInlineUpdateResume = (next: ResumeData) => {
    if (activeResume) {
      setUndoStack((prev) => [activeResume, ...prev].slice(0, 30));
      setRedoStack([]);
    }
    if (next.images) {
      setImages(next.images);
    }
    if (tailoredResume) {
      setTailoredResume(next);
    } else {
      setParsedResume(next);
    }
  };

  const handleUndo = () => {
    const prev = undoStack[0];
    if (!prev || !activeResume) return;
    setRedoStack((r) => [activeResume, ...r].slice(0, 30));
    setUndoStack((u) => u.slice(1));
    if (prev.images) setImages(prev.images);
    if (tailoredResume) setTailoredResume(prev);
    else setParsedResume(prev);
    setStatusNote('Reverted last edit.');
  };

  const handleRedo = () => {
    const next = redoStack[0];
    if (!next || !activeResume) return;
    setUndoStack((u) => [activeResume, ...u].slice(0, 30));
    setRedoStack((r) => r.slice(1));
    if (next.images) setImages(next.images);
    if (tailoredResume) setTailoredResume(next);
    else setParsedResume(next);
    setStatusNote('Reapplied edit.');
  };

  const handleFitToOnePage = () => {
    setDensity('compact');
    setTypography((t) => ({ ...t, fontSizePt: 8.8, lineHeight: 1.26, marginPt: 30 }));
    setStatusNote('Applied 1-page compact fit.');
  };

  const handleWizardComplete = (draft: ResumeData) => {
    setTailoredResume(null);
    setParsedResume(draft);
    setImages(draft.images);
    setActiveTab('preview');
    setMobilePane('preview');
    setStatusNote('Created resume draft from Zero-to-Draft Wizard.');
  };

  const handleApplyBulletRewrite = (target: BulletTarget, newBullet: string) => {
    if (!activeResume) return;
    if (target.section === 'experience') {
      const nextExp = activeResume.experience.map((exp, idx) =>
        idx === target.itemIndex
          ? {
              ...exp,
              bullets: exp.bullets.map((b, bIdx) => (bIdx === target.bulletIndex ? newBullet : b)),
            }
          : exp,
      );
      handleInlineUpdateResume({ ...activeResume, experience: nextExp });
    } else {
      const nextProj = activeResume.projects.map((proj, idx) =>
        idx === target.itemIndex
          ? {
              ...proj,
              bullets: proj.bullets.map((b, bIdx) => (bIdx === target.bulletIndex ? newBullet : b)),
            }
          : proj,
      );
      handleInlineUpdateResume({ ...activeResume, projects: nextProj });
    }
    setStatusNote(`Updated bullet in ${target.role || 'resume'}.`);
  };

  const handleWeaveKeyword = (keyword: string) => {
    if (!activeResume) return;
    void handleChatEdit(
      `Naturally weave the keyword "${keyword}" into my skills or a relevant experience bullet where truthful.`,
    );
  };

  const handleSaveVersion = () => {
    if (!activeResume) return;
    const roleLabel =
      preferences.targetRole.trim() ||
      activeResume.contact.name.trim() ||
      'Resume Snapshot';
    const next: SavedVersion = {
      id: `ver-${Date.now()}`,
      label: `${roleLabel} (${template})`,
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      resume: activeResume,
      template,
      jobDescription,
    };
    setSavedVersions((prev) => [next, ...prev].slice(0, 10));
    setStatusNote(`Saved version "${next.label}".`);
  };

  const handleLoadVersion = (ver: SavedVersion) => {
    setTailoredResume(ver.resume);
    setTemplate(ver.template);
    if (ver.jobDescription) setJobDescription(ver.jobDescription);
    if (ver.resume.images) setImages(ver.resume.images);
    setActiveTab('preview');
    setMobilePane('preview');
    setStatusNote(`Loaded saved version "${ver.label}".`);
  };

  const handleDeleteVersion = (id: string) => {
    setSavedVersions((prev) => prev.filter((v) => v.id !== id));
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    if (!activeResume) return;
    setError(null);
    setIsExporting(format);
    try {
      await downloadExportedResume(format, activeResume, template, density, fontStyle, typography);
      setStatusNote(`Downloaded ${format.toUpperCase()} resume.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to export ${format.toUpperCase()}.`);
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportStructured = (format: 'json' | 'yaml' | 'md') => {
    if (!activeResume) return;
    const content =
      format === 'json'
        ? resumeToJsonResume(activeResume)
        : format === 'yaml'
          ? resumeToYaml(activeResume)
          : resumeToMarkdown(activeResume);
    const mime =
      format === 'json'
        ? 'application/json'
        : format === 'yaml'
          ? 'text/yaml'
          : 'text/markdown';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (activeResume.contact.name || 'resume').replace(/[^a-zA-Z0-9]+/g, '_');
    a.href = url;
    a.download = `${safeName}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatusNote(`Exported ${format.toUpperCase()} resume.`);
  };

  const handleImportStructured = async (file: File) => {
    setError(null);
    try {
      const text = await file.text();
      const base = activeResume ?? SAMPLE_PARSED_RESUME;
      let next: ResumeData;
      if (file.name.endsWith('.yaml') || file.name.endsWith('.yml')) {
        next = yamlToResume(text, base);
      } else if (file.name.endsWith('.md') || file.name.endsWith('.markdown')) {
        next = markdownToResume(text, base);
      } else {
        next = jsonToResume(text, base);
      }
      handleInlineUpdateResume(next);
      setActiveTab('preview');
      setMobilePane('preview');
      setStatusNote(`Imported ${file.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import structured file.');
    }
  };

  return {
    resumeText,
    setResumeText,
    additionalInfo,
    setAdditionalInfo,
    jobDescription,
    setJobDescription,
    preferences,
    setPreferences,
    images,
    llmProvider,
    setLlmProvider,
    llmModel,
    setLlmModel,
    llmApiKey,
    setLlmApiKey,
    uploadedFilename,
    isUploading,
    isAnalyzing,
    isTailoring,
    isChatting,
    isExporting,
    error,
    setError,
    statusNote,
    setStatusNote,
    parsedResume,
    gapAnalysis,
    answers,
    setAnswers,
    tailoredResume,
    changes,
    atsReport,
    chatMessages,
    activeTab,
    setActiveTab,
    mobilePane,
    setMobilePane,
    template,
    setTemplate,
    density,
    setDensity,
    fontStyle,
    setFontStyle,
    typography,
    setTypography,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    handleUndo,
    handleRedo,
    handleFitToOnePage,
    handleWizardComplete,
    savedVersions,
    activeResume,
    handleLoadSample,
    handleFileUpload,
    handleAddImage,
    handleUpdateImage,
    handleRemoveImage,
    handleAnalyze,
    handleTailor,
    handleChatEdit,
    handleInlineUpdateResume,
    handleApplyBulletRewrite,
    handleWeaveKeyword,
    handleSaveVersion,
    handleLoadVersion,
    handleDeleteVersion,
    handleExport,
    handleExportStructured,
    handleImportStructured,
  };
}
