import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  Eye,
  GitCompare,
  Globe,
  GripVertical,
  Languages,
  Lock,
  Maximize2,
  Pencil,
  Plus,
  QrCode,
  Redo2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { rewriteBullet, rewriteSummary, translateResume } from '../api/client';
import { getTemplateConfig, getTemplateSampleResume } from '../constants/templateRegistry';
import {
  buildAutofillProfile,
  decryptResumeBackup,
  detectRepeatedVerbs,
  encodeSharePayload,
  encryptResumeBackup,
  syncToGitHubGist,
} from '../utils/resumeDiagnostics';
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
  TypographySettings,
} from '../types/resume';

interface ResumePreviewProps {
  resume: ResumeData | null;
  jobDescription?: string;
  template: ResumeTemplate;
  density: ResumeDensity;
  fontStyle: ResumeFontStyle;
  typography?: TypographySettings;
  onTemplateChange: (next: ResumeTemplate) => void;
  onDensityChange: (next: ResumeDensity) => void;
  onFontStyleChange: (next: ResumeFontStyle) => void;
  onTypographyChange?: (next: TypographySettings) => void;
  onUpdateResume?: (next: ResumeData) => void;
  onLoadSample?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onFitToOnePage?: () => void;
  onOpenDiffModal?: () => void;
  experienceMode?: 'guided' | 'pro';
  onOpenWizard?: () => void;
}

type SectionKey =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'certifications'
  | 'achievements';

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
  typography,
  onTemplateChange,
  onDensityChange,
  onFontStyleChange,
  onTypographyChange,
  onUpdateResume,
  onLoadSample,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onFitToOnePage,
  onOpenDiffModal,
  experienceMode = 'guided',
  onOpenWizard,
}: ResumePreviewProps) {
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(
    () => getTemplateConfig(template).defaultSectionOrder,
  );
  const [lastTemplateId, setLastTemplateId] = useState<ResumeTemplate>(template);
  if (template !== lastTemplateId) {
    setLastTemplateId(template);
    setSectionOrder(getTemplateConfig(template).defaultSectionOrder);
  }
  const [zoom, setZoom] = useState<'fit' | 'full'>('full');
  const [inlineEdit, setInlineEdit] = useState(false);
  const [recruiterScan, setRecruiterScan] = useState(false);
  const [summaryToneLoading, setSummaryToneLoading] = useState<SummaryTone | null>(null);
  const [activeBulletAi, setActiveBulletAi] = useState<string | null>(null);
  const [bulletAiLoading, setBulletAiLoading] = useState(false);
  const [bulletAiData, setBulletAiData] = useState<BulletRewriteResponse | null>(null);
  const [showTypoMenu, setShowTypoMenu] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [draggedSection, setDraggedSection] = useState<SectionKey | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const encInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && canUndo && onUndo) {
        e.preventDefault();
        onUndo();
      } else if (
        ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        if (canRedo && onRedo) {
          e.preventDefault();
          onRedo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canUndo, canRedo, onUndo, onRedo]);

  const repeatedVerbs = useMemo(() => (resume ? detectRepeatedVerbs(resume) : []), [resume]);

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

  const updateContactField = (field: 'email' | 'phone' | 'location', value: string) => {
    if (!resume || !onUpdateResume) return;
    onUpdateResume({ ...resume, contact: { ...resume.contact, [field]: value } });
  };

  const updateExpField = (
    expIdx: number,
    field: 'role' | 'company' | 'startDate' | 'endDate' | 'location',
    value: string,
  ) => {
    if (!resume || !onUpdateResume) return;
    const nextExp = resume.experience.map((exp, i) => (i === expIdx ? { ...exp, [field]: value } : exp));
    onUpdateResume({ ...resume, experience: nextExp });
  };

  const addExpBullet = (expIdx: number) => {
    if (!resume || !onUpdateResume) return;
    const nextExp = resume.experience.map((exp, i) =>
      i === expIdx ? { ...exp, bullets: [...exp.bullets, 'Delivered measurable impact...'] } : exp,
    );
    onUpdateResume({ ...resume, experience: nextExp });
  };

  const removeExpBullet = (expIdx: number, bulletIdx: number) => {
    if (!resume || !onUpdateResume) return;
    const nextExp = resume.experience.map((exp, i) =>
      i === expIdx ? { ...exp, bullets: exp.bullets.filter((_, bi) => bi !== bulletIdx) } : exp,
    );
    onUpdateResume({ ...resume, experience: nextExp });
  };

  const processAvatarFile = (file: File) => {
    if (!resume || !onUpdateResume) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        const others = (resume.images ?? []).filter((i) => i.placement !== 'header_avatar');
        onUpdateResume({
          ...resume,
          images: [
            { id: 'header-avatar', label: file.name, placement: 'header_avatar', dataUrl },
            ...others,
          ],
        });
      };
      if (typeof reader.result === 'string') img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    if (!resume || !onUpdateResume) return;
    onUpdateResume({
      ...resume,
      images: (resume.images ?? []).filter((i) => i.placement !== 'header_avatar'),
    });
  };

  const addExperienceEntry = () => {
    if (!resume || !onUpdateResume) return;
    onUpdateResume({
      ...resume,
      experience: [
        ...resume.experience,
        {
          id: `exp-${Date.now()}`,
          company: 'New Organization',
          role: 'Role Title',
          startDate: '2024',
          endDate: 'Present',
          location: 'Remote',
          bullets: ['Delivered measurable project outcome with 25% efficiency gain.'],
        },
      ],
    });
  };

  const removeExperienceEntry = (expIdx: number) => {
    if (!resume || !onUpdateResume) return;
    onUpdateResume({
      ...resume,
      experience: resume.experience.filter((_, i) => i !== expIdx),
    });
  };

  const addCustomSection = () => {
    if (!resume || !onUpdateResume) return;
    const title = window.prompt('Custom section title (e.g. Publications, Volunteering, Languages):');
    if (!title?.trim()) return;
    onUpdateResume({
      ...resume,
      customSections: [
        ...(resume.customSections ?? []),
        { id: `cs-${Date.now()}`, title: title.trim(), items: ['Add details here...'] },
      ],
    });
    setInlineEdit(true);
  };

  const handleTranslate = async (lang: string) => {
    if (!resume || !onUpdateResume || !lang) return;
    setIsTranslating(true);
    try {
      const res = await translateResume({ resume, targetLanguage: lang });
      onUpdateResume(res.translatedResume);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleDownloadAutofill = () => {
    if (!resume) return;
    const profile = buildAutofillProfile(resume);
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'foliopress-autofill.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportEncrypted = async () => {
    if (!resume) return;
    const pass = window.prompt('Enter a passphrase to encrypt your cross-device backup:');
    if (!pass) return;
    const enc = await encryptResumeBackup(resume, pass);
    const blob = new Blob([enc], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'resume-backup.foliopress.enc';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportEncrypted = async (file: File) => {
    if (!onUpdateResume) return;
    const pass = window.prompt('Enter the passphrase to unlock this backup:');
    if (!pass) return;
    try {
      const decrypted = await decryptResumeBackup(await file.text(), pass);
      onUpdateResume(decrypted);
    } catch {
      window.alert('Could not decrypt backup. Check your passphrase.');
    }
  };

  const handlePublishShareLink = async () => {
    if (!resume) return;
    const token = encodeSharePayload(resume, template);
    const shareUrl = `${window.location.origin}/?share=${token}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareNote('Share link copied! Recruiter views & PDF downloads are tracked.');
    } catch {
      setShareNote(`Share URL ready: ${shareUrl}`);
    }
    setTimeout(() => setShareNote(null), 5000);
  };

  const handleGistSync = async () => {
    if (!resume) return;
    const token = window.prompt('Enter your GitHub Personal Access Token (gist scope) to sync:');
    if (!token) return;
    const existing = localStorage.getItem('foliopress_gist_id') || undefined;
    try {
      const res = await syncToGitHubGist(resume, token, existing);
      localStorage.setItem('foliopress_gist_id', res.gistId);
      setShareNote(`Synced to private GitHub Gist (${res.gistId.slice(0, 8)}).`);
      setTimeout(() => setShareNote(null), 5000);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'GitHub Gist sync failed.');
    }
  };

  const handleDropSection = (targetKey: SectionKey) => {
    if (!draggedSection || draggedSection === targetKey) return;
    setSectionOrder((prev) => {
      const fromIdx = prev.indexOf(draggedSection);
      const toIdx = prev.indexOf(targetKey);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      if (!moved) return prev;
      copy.splice(toIdx, 0, moved);
      return copy;
    });
    setDraggedSection(null);
  };

  return (
    <div className="min-w-0 rounded-xl border border-[#DFDBD2] bg-[#EAE6DF] p-2.5 sm:p-5">
      {/* Paper Style Toolbar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E0D8] bg-white px-2.5 py-2 sm:px-3">
        <TemplateGalleryPicker
          selectedId={template}
          onSelect={onTemplateChange}
          onLoadTemplateSample={
            onUpdateResume ? (id) => onUpdateResume(getTemplateSampleResume(id)) : undefined
          }
        />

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
            <>
              <button
                type="button"
                disabled={!canUndo}
                onClick={onUndo}
                title="Undo (Ctrl+Z)"
                aria-label="Undo edit"
                className="inline-flex min-h-[32px] cursor-pointer items-center rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#FAF8F5] disabled:opacity-40"
              >
                <Undo2 className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!canRedo}
                onClick={onRedo}
                title="Redo (Ctrl+Y)"
                aria-label="Redo edit"
                className="inline-flex min-h-[32px] cursor-pointer items-center rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#FAF8F5] disabled:opacity-40"
              >
                <Redo2 className="h-3 w-3" aria-hidden="true" />
              </button>
              {experienceMode === 'pro' && onFitToOnePage && (
                <button
                  type="button"
                  onClick={onFitToOnePage}
                  title="Auto-fit resume to 1 page"
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
                >
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  Fit 1P
                </button>
              )}
              {experienceMode === 'pro' && typography && onTypographyChange && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowTypoMenu((v) => !v)}
                    className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
                    title="Paper size, font size, margins, and QR"
                  >
                    <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                    {typography.paperSize.toUpperCase()}
                  </button>
                  {showTypoMenu && (
                    <div className="absolute right-0 z-30 mt-1 w-56 space-y-2.5 rounded-lg border border-[#D6D0C4] bg-white p-3 text-[11px] shadow-xl">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#18181B]">Paper Size</span>
                        <div className="inline-flex rounded border border-[#E5E0D8] p-0.5">
                          {(['letter', 'a4'] as const).map((ps) => (
                            <button
                              key={ps}
                              type="button"
                              onClick={() => onTypographyChange({ ...typography, paperSize: ps })}
                              className={`cursor-pointer rounded px-2 py-0.5 font-semibold uppercase ${
                                typography.paperSize === ps ? 'bg-[#18181B] text-white' : 'text-[#52525B]'
                              }`}
                            >
                              {ps}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="block">
                        <span className="flex justify-between font-semibold text-[#52525B]">
                          Font Size <span>{typography.fontSizePt}pt</span>
                        </span>
                        <input
                          type="range"
                          min={8.2}
                          max={12}
                          step={0.2}
                          value={typography.fontSizePt}
                          onChange={(e) => onTypographyChange({ ...typography, fontSizePt: Number(e.target.value) })}
                          className="w-full accent-[#9F1239]"
                        />
                      </label>
                      <label className="block">
                        <span className="flex justify-between font-semibold text-[#52525B]">
                          Line Height <span>{typography.lineHeight}</span>
                        </span>
                        <input
                          type="range"
                          min={1.2}
                          max={1.65}
                          step={0.05}
                          value={typography.lineHeight}
                          onChange={(e) => onTypographyChange({ ...typography, lineHeight: Number(e.target.value) })}
                          className="w-full accent-[#9F1239]"
                        />
                      </label>
                      <label className="block">
                        <span className="flex justify-between font-semibold text-[#52525B]">
                          Margins <span>{typography.marginPt}pt</span>
                        </span>
                        <input
                          type="range"
                          min={26}
                          max={56}
                          step={2}
                          value={typography.marginPt}
                          onChange={(e) => onTypographyChange({ ...typography, marginPt: Number(e.target.value) })}
                          className="w-full accent-[#9F1239]"
                        />
                      </label>
                      <label className="flex cursor-pointer items-center justify-between pt-1">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#18181B]">
                          <QrCode className="h-3 w-3" /> QR Portfolio Badge
                        </span>
                        <input
                          type="checkbox"
                          checked={typography.showQrCode}
                          onChange={(e) => onTypographyChange({ ...typography, showQrCode: e.target.checked })}
                          className="accent-[#9F1239]"
                        />
                      </label>
                    </div>
                  )}
                </div>
              )}
              {experienceMode === 'pro' && (
              <div className="inline-flex items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2 py-1">
                <Languages className="h-3 w-3 text-[#52525B]" aria-hidden="true" />
                <select
                  aria-label="Translate resume"
                  disabled={isTranslating}
                  value=""
                  onChange={(e) => void handleTranslate(e.target.value)}
                  className="cursor-pointer bg-transparent text-[11px] font-semibold text-[#18181B] focus:outline-none"
                >
                  <option value="" disabled>{isTranslating ? 'Translating...' : 'Translate'}</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Japanese">Japanese</option>
                </select>
              </div>
              )}
              {experienceMode === 'pro' && onOpenDiffModal && (
                <button
                  type="button"
                  onClick={onOpenDiffModal}
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
                  title="Compare current draft with saved snapshot"
                >
                  <GitCompare className="h-3 w-3" aria-hidden="true" />
                  Diff
                </button>
              )}
              {experienceMode === 'pro' && (
                <>
                  <button
                    type="button"
                    onClick={() => void handlePublishShareLink()}
                    title="Publish shareable read-only recruiter link"
                    className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#9F1239] hover:bg-[#FFF1F2]"
                  >
                    Share Link
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleGistSync()}
                    title="Sync resume JSON to private GitHub Gist"
                    className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
                  >
                    Gist Sync
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadAutofill}
                    title="Download structured Autofill JSON for Workday/Greenhouse"
                    className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
                  >
                    Autofill
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleExportEncrypted()}
                    title="Export AES-GCM encrypted backup"
                    className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
                  >
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Sync
                  </button>
                  <input
                    ref={encInputRef}
                    type="file"
                    accept=".enc,.json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleImportEncrypted(f);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => encInputRef.current?.click()}
                    title="Restore encrypted .foliopress.enc backup"
                    className="inline-flex min-h-[32px] cursor-pointer items-center rounded-md border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#52525B] hover:bg-[#FAF8F5]"
                  >
                    Unlock
                  </button>
                </>
              )}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) processAvatarFile(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#18181B] transition hover:bg-[#FAF8F5]"
                title="Upload profile photo"
              >
                <Camera className="h-3 w-3" aria-hidden="true" />
                {(resume.images ?? []).some((i) => i.placement === 'header_avatar' && i.dataUrl)
                  ? 'Change Photo'
                  : 'Add Photo'}
              </button>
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
            </>
          )}

          {shareNote && (
        <div className="mb-3 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-950">
          {shareNote}
        </div>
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

      {resume && onUpdateResume && repeatedVerbs.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-950">
          <span className="font-semibold">Repeated starting verbs:</span>
          {repeatedVerbs.slice(0, 3).map((rv) => {
            const second = rv.locations[1];
            const replacement = rv.suggestions[0] ?? 'Engineered';
            return (
              <button
                key={rv.verb}
                type="button"
                onClick={() => {
                  if (!second) return;
                  const newBullet = second.text.replace(/^[A-Za-z]+/, replacement);
                  if (second.section === 'experience') {
                    updateExpBullet(second.itemIdx, second.bulletIdx, newBullet);
                  } else {
                    updateProjBullet(second.itemIdx, second.bulletIdx, newBullet);
                  }
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-amber-400 bg-white px-2 py-0.5 font-semibold text-amber-900 hover:bg-amber-100"
              >
                &ldquo;{rv.verb}&rdquo; ({rv.count}x) &rarr; Swap to &ldquo;{replacement}&rdquo;
              </button>
            );
          })}
        </div>
      )}

      {shareNote && (
        <div className="mb-3 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-950">
          {shareNote}
        </div>
      )}

      {resume && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E0D8] bg-white px-3 py-2 text-[11px]">
          <span className="font-semibold text-[#52525B]">Readiness:</span>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: 'Name & Contact', ok: Boolean(resume.contact.name.trim() && resume.contact.email.trim()) },
              { label: 'Summary', ok: resume.summary.trim().length >= 25 },
              {
                label: 'Quantified Impact',
                ok: resume.experience.some((e) => e.bullets.some((b) => /\d+%|\$\d+|\d+x|\d+ms|\d+/.test(b))),
              },
              { label: 'Ready to Download', ok: resume.experience.length > 0 && resume.skills.categories.length > 0 },
            ].map((item) => (
              <span
                key={item.label}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                  item.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-[#FAF8F5] text-[#71717A]'
                }`}
              >
                <span>{item.ok ? '✓' : '○'}</span>
                {item.label}
              </span>
            ))}
          </div>
          {onUpdateResume && (
            <span className="hidden text-[10px] text-[#71717A] lg:inline">
              Click any text on the sheet to edit
            </span>
          )}
        </div>
      )}

      {!resume ? (
        <div className="mx-auto flex min-h-[600px] max-w-[760px] flex-col items-center justify-center rounded-lg border border-[#DFDBD2] bg-white p-6 text-center shadow-[0_14px_38px_-12px_rgba(24,24,27,0.14)] sm:p-10">
          <div className="w-full max-w-xl space-y-5">
            <div className="space-y-2">
              <p className="font-editorial text-2xl font-bold text-[#18181B]">
                Welcome to FolioPress
              </p>
              <p className="text-xs leading-relaxed text-[#52525B]">
                Choose how you want to start. You can switch templates, click any text to edit, and export to PDF in under 2 minutes.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
              <div className="rounded-lg border border-[#E5E0D8] bg-[#FAF8F5] p-4">
                <p className="text-xs font-bold text-[#18181B]">1. Have a Resume?</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#52525B]">
                  Upload PDF/DOCX or paste your text in the left panel, then click Analyze.
                </p>
              </div>
              {onOpenWizard && (
                <button
                  type="button"
                  onClick={onOpenWizard}
                  className="cursor-pointer rounded-lg border border-[#9F1239]/30 bg-[#FFF1F2]/50 p-4 text-left transition hover:border-[#9F1239] hover:bg-[#FFF1F2]"
                >
                  <p className="text-xs font-bold text-[#9F1239]">2. Start from Zero</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#52525B]">
                    Answer 4 quick guided steps to build a complete resume draft.
                  </p>
                </button>
              )}
              {onLoadSample && (
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="cursor-pointer rounded-lg border border-[#18181B]/20 bg-white p-4 text-left transition hover:border-[#18181B] hover:bg-[#FAF8F5]"
                >
                  <p className="text-xs font-bold text-[#18181B]">3. Try a Sample</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#52525B]">
                    Load an example resume right now and explore all 30 templates.
                  </p>
                </button>
              )}
            </div>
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
            const isDarkSidebar = layoutMode === 'dark-sidebar' || layoutMode === 'diagonal-split';
            const isLeftSidebar = layoutMode === 'left-sidebar';
            const isRightSidebar = layoutMode === 'right-sidebar';
            const isSidebarLayout = isDarkSidebar || isLeftSidebar || isRightSidebar;
            const isBannerLayout = layoutMode === 'banner-two-col';
            const isSwissLayout = layoutMode === 'swiss-grid';
            const isDiagonal = layoutMode === 'diagonal-split';

            const contactItems = [
              resume.contact.email,
              resume.contact.phone,
              resume.contact.location,
              ...resume.contact.links,
            ].filter(Boolean);
            const avatar = (resume.images ?? []).find(
              (i) => i.placement === 'header_avatar' && i.dataUrl,
            );
            const initials = (resume.contact.name || 'Candidate Name')
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase() ?? '')
              .join('') || 'CV';

            const renderPhotoSlot = (sizeClass: string, onDark = false) => {
              if (templateSpec.photoStyle === 'none' && !avatar) return null;
              const shapeClass =
                templateSpec.photoStyle === 'circle'
                  ? 'rounded-full'
                  : templateSpec.photoStyle === 'rounded-square'
                    ? 'rounded-xl'
                    : 'rounded-md';
              if (avatar) {
                return (
                  <div className={`group relative shrink-0 ${sizeClass}`}>
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      title="Click to change profile photo"
                      className={`h-full w-full cursor-pointer overflow-hidden border-2 shadow-xs ${shapeClass}`}
                      style={{ borderColor: onDark ? 'rgba(255,255,255,0.75)' : accentColor }}
                    >
                      <img
                        src={avatar.dataUrl}
                        alt={avatar.label || `${resume.contact.name || 'Candidate'} profile photo`}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                        <Camera className="h-4 w-4 text-white" aria-hidden="true" />
                      </span>
                    </button>
                    {onUpdateResume && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeAvatar();
                        }}
                        title="Remove photo"
                        aria-label="Remove profile photo"
                        className="absolute -top-1 -right-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-[#18181B] text-white opacity-0 shadow transition group-hover:opacity-100 hover:bg-[#9F1239]"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              }
              return (
                <button
                  type="button"
                  onClick={() => onUpdateResume && avatarInputRef.current?.click()}
                  title={onUpdateResume ? 'Click to upload profile photo' : 'Profile initials badge'}
                  aria-label="Upload profile photo"
                  className={`group relative ${sizeClass} flex shrink-0 cursor-pointer flex-col items-center justify-center border-2 text-lg font-bold tracking-wider shadow-xs transition hover:scale-[1.03] ${shapeClass}`}
                  style={{
                    backgroundColor: onDark ? 'rgba(255,255,255,0.14)' : templateSpec.secondaryHex,
                    borderColor: onDark ? 'rgba(255,255,255,0.65)' : accentColor,
                    color: onDark ? '#FFFFFF' : accentColor,
                  }}
                >
                  <span>{initials}</span>
                  {onUpdateResume && (
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 rounded-[inherit] bg-black/55 text-[9px] font-semibold uppercase tracking-wide text-white opacity-0 transition group-hover:opacity-100">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      Photo
                    </span>
                  )}
                </button>
              );
            };

            const isCenteredHeader = templateSpec.headerStyle === 'centered-serif';
            const isLeftSpineHeader = templateSpec.headerStyle === 'left-spine';
            const isTintedHeader =
              templateSpec.headerStyle === 'boxed-top' ||
              templateSpec.headerStyle === 'split-band';

            const sidebarKeys: SectionKey[] =
              templateSpec.sidebarSections ?? ['skills', 'education', 'certifications', 'achievements'];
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
                    onClick={() => onUpdateResume && setInlineEdit(true)}
                    title={onUpdateResume ? 'Click to edit name' : undefined}
                    className={`${compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[26px]'} ${onUpdateResume ? 'cursor-text rounded px-1 -mx-1 transition hover:bg-black/5' : ''} font-bold tracking-tight ${headingFontClass}`}
                    style={{
                      color: onBanner ? '#FFFFFF' : isDarkNoir ? accentColor : '#18181B',
                    }}
                  >
                    {resume.contact.name || 'Candidate Name'}
                  </h2>
                )}
                {inlineEdit ? (
                  <div className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-3">
                    <input
                      type="text"
                      aria-label="Edit email"
                      placeholder="Email"
                      value={resume.contact.email}
                      onChange={(e) => updateContactField('email', e.target.value)}
                      className="rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-[11px] text-[#18181B] focus:outline-none"
                    />
                    <input
                      type="text"
                      aria-label="Edit phone"
                      placeholder="Phone"
                      value={resume.contact.phone}
                      onChange={(e) => updateContactField('phone', e.target.value)}
                      className="rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-[11px] text-[#18181B] focus:outline-none"
                    />
                    <input
                      type="text"
                      aria-label="Edit location"
                      placeholder="Location"
                      value={resume.contact.location}
                      onChange={(e) => updateContactField('location', e.target.value)}
                      className="rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-[11px] text-[#18181B] focus:outline-none"
                    />
                  </div>
                ) : contactItems.length > 0 && (
                  <p
                    onClick={() => onUpdateResume && setInlineEdit(true)}
                    title={onUpdateResume ? 'Click to edit contact details' : undefined}
                    className={`mt-1 text-xs ${onUpdateResume ? 'cursor-text rounded px-1 -mx-1 transition hover:bg-black/5' : ''} ${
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

            const renderImpactStrip = () => {
              if (!templateSpec.showKpiStrip) return null;
              const allBullets = [
                ...resume.experience.flatMap((e) => e.bullets),
                ...resume.projects.flatMap((p) => p.bullets),
                ...resume.achievements,
              ];
              const metrics: { value: string; label: string }[] = [];
              const metricRegex = /(\$?\d+(?:[.,]\d+)?(?:\+|%|x|ms|s|k|M|B)?)/;
              for (const b of allBullets) {
                if (metrics.length >= 3) break;
                const match = b.match(metricRegex);
                if (!match?.[1]) continue;
                const val = match[1];
                if (val.length < 2 && !/%|\+|x|\$/.test(b)) continue;
                const words = b
                  .replace(val, '')
                  .replace(/[^a-zA-Z\s]/g, ' ')
                  .trim()
                  .split(/\s+/)
                  .filter((w) => w.length > 2)
                  .slice(0, 3)
                  .join(' ');
                metrics.push({ value: val, label: words || 'Measured Impact' });
              }
              if (metrics.length === 0) return null;
              return (
                <div className="mt-3 mb-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {metrics.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded border px-2.5 py-1.5"
                      style={{
                        borderColor: isDarkNoir ? 'rgba(255,255,255,0.16)' : '#E5E0D8',
                        backgroundColor: isDarkNoir ? 'rgba(255,255,255,0.04)' : templateSpec.secondaryHex,
                      }}
                    >
                      <p
                        className="text-sm font-bold tabular-nums leading-tight"
                        style={{ color: accentColor }}
                      >
                        {m.value}
                      </p>
                      <p
                        className={`truncate text-[10px] font-medium uppercase tracking-wide ${
                          isDarkNoir ? 'text-[#D4D4D8]' : 'text-[#52525B]'
                        }`}
                      >
                        {m.label}
                      </p>
                    </div>
                  ))}
                </div>
              );
            };

            const renderPatternOverlay = () => {
              const pat = templateSpec.accentPattern;
              if (!pat || pat === 'none') return null;
              if (pat === 'corner-brackets') {
                return (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2 rounded border border-dashed opacity-25"
                    style={{ borderColor: accentColor }}
                  />
                );
              }
              if (pat === 'double-border') {
                return (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-1.5 rounded border opacity-20"
                    style={{ borderColor: accentColor }}
                  />
                );
              }
              if (pat === 'dot-matrix') {
                return (
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2 right-2 h-14 w-14 opacity-20"
                    viewBox="0 0 40 40"
                  >
                    {[0, 10, 20, 30].flatMap((x) =>
                      [0, 10, 20, 30].map((y) => (
                        <circle key={`${x}-${y}`} cx={x + 5} cy={y + 5} r="1.4" fill={accentColor} />
                      )),
                    )}
                  </svg>
                );
              }
              return null;
            };

            const renderSection = (key: SectionKey) => {
              const SectionHeader = ({ title }: { title: string }) => {
                const isSolidRule = templateSpec.sectionDivider === 'solid-accent';
                const isPill = templateSpec.sectionDivider === 'pill-label';
                const isMinimal = templateSpec.sectionDivider === 'minimal-space';
                const isRibbonBar = templateSpec.sectionDivider === 'ribbon-bar';

                if (isRibbonBar) {
                  return (
                    <div
                      className="group flex items-center justify-between rounded-[2px] px-2.5 py-1"
                      style={{ backgroundColor: accentColor }}
                    >
                      <h3 className="text-[11px] font-bold uppercase tracking-wider text-white">
                        {title}
                      </h3>
                      <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        <button
                          type="button"
                          onClick={() => moveSection(key, -1)}
                          aria-label={`Move ${title} up`}
                          className="cursor-pointer rounded p-0.5 text-white/80 hover:bg-white/20 hover:text-white"
                        >
                          <ArrowUp className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(key, 1)}
                          aria-label={`Move ${title} down`}
                          className="cursor-pointer rounded p-0.5 text-white/80 hover:bg-white/20 hover:text-white"
                        >
                          <ArrowDown className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    draggable
                    onDragStart={() => setDraggedSection(key)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropSection(key)}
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
                      className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider ${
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
                      <GripVertical className="h-3 w-3 cursor-grab opacity-0 transition group-hover:opacity-60" aria-hidden="true" />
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
                      <p
                        onClick={() => onUpdateResume && setInlineEdit(true)}
                        title={onUpdateResume ? 'Click to edit summary' : undefined}
                        className={`mt-1.5 text-xs leading-relaxed text-[#18181B] ${onUpdateResume ? 'cursor-text rounded p-1 -m-1 transition hover:bg-black/5' : ''}`}
                      >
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
                        <div
                          key={exp.id || idx}
                          className={
                            templateSpec.timelineStyle === 'dots'
                              ? 'relative border-l-2 pl-3'
                              : undefined
                          }
                          style={
                            templateSpec.timelineStyle === 'dots'
                              ? { borderColor: accentColor }
                              : undefined
                          }
                        >
                          {templateSpec.timelineStyle === 'dots' && (
                            <span
                              aria-hidden="true"
                              className="absolute top-1 -left-[5px] h-2 w-2 rounded-full"
                              style={{ backgroundColor: accentColor }}
                            />
                          )}
                          {inlineEdit ? (
                            <div className="mb-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
                              <input
                                type="text"
                                aria-label="Edit role"
                                placeholder="Role"
                                value={exp.role}
                                onChange={(e) => updateExpField(idx, 'role', e.target.value)}
                                className="rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-xs font-bold text-[#18181B] focus:outline-none"
                              />
                              <input
                                type="text"
                                aria-label="Edit company"
                                placeholder="Company"
                                value={exp.company}
                                onChange={(e) => updateExpField(idx, 'company', e.target.value)}
                                className="rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-xs font-semibold text-[#18181B] focus:outline-none"
                              />
                              <div className="flex gap-1">
                                <input
                                  type="text"
                                  aria-label="Edit start date"
                                  placeholder="Start"
                                  value={exp.startDate}
                                  onChange={(e) => updateExpField(idx, 'startDate', e.target.value)}
                                  className="w-1/2 rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-[11px] text-[#18181B] focus:outline-none"
                                />
                                <input
                                  type="text"
                                  aria-label="Edit end date"
                                  placeholder="End"
                                  value={exp.endDate}
                                  onChange={(e) => updateExpField(idx, 'endDate', e.target.value)}
                                  className="w-1/2 rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-[11px] text-[#18181B] focus:outline-none"
                                />
                              </div>
                              <input
                                type="text"
                                aria-label="Edit location"
                                placeholder="Location"
                                value={exp.location}
                                onChange={(e) => updateExpField(idx, 'location', e.target.value)}
                                className="rounded border border-dashed border-[#9F1239]/50 bg-[#FAF8F5] px-1.5 py-0.5 text-[11px] text-[#18181B] focus:outline-none"
                              />
                            </div>
                          ) : (
                            <div
                              onClick={() => onUpdateResume && setInlineEdit(true)}
                              title={onUpdateResume ? 'Click to edit role & dates' : undefined}
                              className={`flex flex-wrap items-baseline justify-between gap-2 ${onUpdateResume ? 'cursor-text rounded px-1 -mx-1 transition hover:bg-black/5' : ''}`}
                            >
                              <p className="text-xs font-bold text-[#18181B]">
                                {exp.role}
                                {exp.company ? `, ${exp.company}` : ''}
                              </p>
                              <p className="text-[11px] tabular-nums text-[#52525B]">
                                {[exp.startDate, exp.endDate].filter(Boolean).join(' - ')}
                                {exp.location ? ` | ${exp.location}` : ''}
                              </p>
                            </div>
                          )}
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
                                        <button
                                          type="button"
                                          title="Remove bullet"
                                          onClick={() => removeExpBullet(idx, bIdx)}
                                          className="inline-flex shrink-0 cursor-pointer items-center rounded border border-[#E5E0D8] bg-white p-0.5 text-[#71717A] hover:text-[#9F1239]"
                                        >
                                          <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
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
                                    <span
                                      onClick={() => onUpdateResume && setInlineEdit(true)}
                                      className={onUpdateResume ? 'cursor-text rounded px-0.5 transition hover:bg-black/5' : undefined}
                                    >
                                      {b}
                                    </span>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                          {inlineEdit && (
                            <div className="mt-1 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => addExpBullet(idx)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded border border-dashed border-[#9F1239]/50 px-2 py-0.5 text-[10px] font-semibold text-[#9F1239] hover:bg-[#FAF8F5]"
                              >
                                <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                                Add Bullet
                              </button>
                              <button
                                type="button"
                                onClick={() => removeExperienceEntry(idx)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E5E0D8] px-2 py-0.5 text-[10px] font-semibold text-[#71717A] hover:text-[#9F1239]"
                              >
                                <Trash2 className="h-2.5 w-2.5" aria-hidden="true" />
                                Delete Role
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                      {inlineEdit && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={addExperienceEntry}
                            className="inline-flex cursor-pointer items-center gap-1 rounded border border-dashed border-[#9F1239]/50 px-2.5 py-1 text-[10px] font-semibold text-[#9F1239] hover:bg-[#FAF8F5]"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            Add Experience Role
                          </button>
                          <button
                            type="button"
                            onClick={addCustomSection}
                            className="inline-flex cursor-pointer items-center gap-1 rounded border border-dashed border-[#D6D0C4] px-2.5 py-1 text-[10px] font-semibold text-[#18181B] hover:bg-[#FAF8F5]"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            Add Custom Section
                          </button>
                        </div>
                      )}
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
                const skillStyle = templateSpec.skillStyle;
                const flatItems = resume.skills.categories.flatMap((c) => c.items);
                return (
                  <section key={key} className={gapClass}>
                    <SectionHeader title="Skills" />
                    {skillStyle === 'pills' ? (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {flatItems.map((item, idx) => (
                          <span
                            key={idx}
                            className="rounded-full border px-2 py-0.5 text-[11px] font-medium"
                            style={{
                              borderColor: accentColor,
                              backgroundColor: isDarkNoir ? 'rgba(255,255,255,0.08)' : templateSpec.secondaryHex,
                              color: isDarkNoir ? '#FAFAFA' : '#18181B',
                            }}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : skillStyle === 'bars' ? (
                      <div className="mt-1.5 space-y-1.5">
                        {flatItems.slice(0, 8).map((item, idx) => {
                          const pct = Math.max(68, 94 - idx * 4);
                          return (
                            <div key={idx} className="space-y-0.5">
                              <div className="flex justify-between text-[11px] font-medium text-[#18181B]">
                                <span>{item}</span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E0D8]">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${pct}%`, backgroundColor: accentColor }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : skillStyle === 'grid-2' || skillStyle === 'grid-3' ? (
                      <div
                        className={`mt-1.5 grid gap-2 ${
                          skillStyle === 'grid-3' ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
                        }`}
                      >
                        {resume.skills.categories.map((cat, idx) => (
                          <div key={idx} className="text-xs text-[#18181B]">
                            <p className="font-semibold" style={{ color: accentColor }}>
                              {cat.name}
                            </p>
                            <ul className="mt-0.5 list-disc pl-3.5 text-[11px] text-[#3F3F46]">
                              {cat.items.map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : skillStyle === 'dots' ? (
                      <div className="mt-1.5 space-y-1">
                        {flatItems.slice(0, 8).map((item, idx) => {
                          const filled = idx < 4 ? 5 : 4;
                          return (
                            <div key={idx} className="flex items-center justify-between text-xs text-[#18181B]">
                              <span>{item}</span>
                              <span className="flex gap-0.5" aria-hidden="true">
                                {[1, 2, 3, 4, 5].map((d) => (
                                  <span
                                    key={d}
                                    className="h-1.5 w-1.5 rounded-full"
                                    style={{
                                      backgroundColor: d <= filled ? accentColor : '#D4D4D8',
                                    }}
                                  />
                                ))}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="mt-1.5 space-y-1">
                        {resume.skills.categories.map((cat, idx) => (
                          <p key={idx} className="text-xs text-[#18181B]">
                            <span className="font-semibold">{cat.name}:</span> {cat.items.join(', ')}
                          </p>
                        ))}
                      </div>
                    )}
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
                className={`relative mx-auto min-h-[780px] max-w-[760px] overflow-hidden rounded border shadow-[0_14px_38px_-12px_rgba(24,24,27,0.16)] ${
                  isDarkNoir
                    ? 'fp-dark-surface border-[#27272A] bg-[#0D1117] text-[#FAFAFA]'
                    : 'border-[#DFDBD2] bg-white text-[#18181B]'
                } ${isSidebarLayout || isBannerLayout ? '' : padClass} ${bodyFontClass}`}
                style={
                  !isDarkNoir && templateSpec.paperTint
                    ? { backgroundColor: templateSpec.paperTint }
                    : undefined
                }
              >
                {renderPatternOverlay()}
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
                  <div
                    className={`relative grid min-h-[780px] grid-cols-1 ${
                      isRightSidebar ? 'md:grid-cols-[1fr_235px]' : 'md:grid-cols-[235px_1fr]'
                    }`}
                  >
                    {isDiagonal && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 z-10 h-20 w-20"
                        style={{
                          backgroundColor: accentColor,
                          clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                        }}
                      />
                    )}
                    <aside
                      className={`relative p-5 ${isRightSidebar ? 'md:order-2' : ''} ${
                        isDarkSidebar ? 'fp-dark-surface fp-dark-sidebar' : ''
                      }`}
                      style={{
                        backgroundColor:
                          templateSpec.sidebarHex ||
                          (isDarkSidebar ? accentColor : templateSpec.secondaryHex),
                      }}
                    >
                      {(avatar || templateSpec.photoStyle !== 'none') && (
                        <div className="mb-4 flex justify-center">
                          {renderPhotoSlot('h-22 w-22', isDarkSidebar)}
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

                    <div className={`${padClass} ${isRightSidebar ? 'md:order-1' : ''}`}>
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
                            onClick={() => onUpdateResume && setInlineEdit(true)}
                            title={onUpdateResume ? 'Click to edit name' : undefined}
                            className={`text-2xl font-bold tracking-tight text-[#18181B] sm:text-[26px] ${onUpdateResume ? 'cursor-text rounded px-1 -mx-1 transition hover:bg-black/5' : ''} ${headingFontClass}`}
                            style={{ color: accentColor }}
                          >
                            {resume.contact.name || 'Candidate Name'}
                          </h2>
                        )}
                      </header>
                      {renderImpactStrip()}
                      {mainOrder.map((k) => renderSection(k))}
                      <SectionImages resume={resume} placement="footer" />
                    </div>
                  </div>
                ) : isBannerLayout ? (
                  <div>
                    <header
                      className="relative flex flex-wrap items-center gap-4 overflow-hidden px-6 py-5 text-white"
                      style={{
                        backgroundColor: templateSpec.sidebarHex || accentColor,
                        backgroundImage: 'linear-gradient(120deg, rgba(255,255,255,0.08), rgba(0,0,0,0.14)), url(/templates/banner-geo-light.jpg)',
                        backgroundBlendMode: 'overlay',
                        backgroundSize: 'cover',
                      }}
                    >
                      {renderPhotoSlot('h-19 w-19', true)}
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
                        {renderImpactStrip()}
                        {mainOrder
                          .filter((k) => k !== 'summary')
                          .map((k) => renderSection(k))}
                        <SectionImages resume={resume} placement="footer" />
                      </div>
                    </div>
                  </div>
                ) : isSwissLayout ? (
                  <div className={padClass}>
                    <header
                      className="mb-3 rounded-md border-b-2 px-3 py-3"
                      style={{
                        borderColor: accentColor,
                        backgroundColor: templateSpec.secondaryHex,
                      }}
                    >
                      {renderNameHeader(false, false)}
                    </header>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div>{sidebarOrder.map((k) => renderSection(k))}</div>
                      <div>{mainOrder.map((k) => renderSection(k))}</div>
                    </div>
                    <SectionImages resume={resume} placement="footer" />
                  </div>
                ) : isDarkNoir ? (
                  <div
                    className={padClass}
                    style={{
                      backgroundColor: templateSpec.sidebarHex || '#0D1117',
                      backgroundImage: 'linear-gradient(to bottom, rgba(13,17,23,0.88), rgba(13,17,23,0.97)), url(/templates/noir-mesh-dark.jpg)',
                      backgroundSize: 'cover',
                      backgroundPosition: 'top center',
                    }}
                  >
                    <header
                      className="flex items-center justify-between gap-4 border-b-2 pb-3"
                      style={{ borderColor: accentColor }}
                    >
                      {renderNameHeader(false, false)}
                      {renderPhotoSlot('h-17 w-17', true)}
                    </header>
                    {renderImpactStrip()}
                    <div className="mt-2 grid grid-cols-1 gap-5 md:grid-cols-[225px_1fr]">
                      <aside className="rounded border border-white/15 bg-white/[0.03] p-3.5">
                        {sidebarOrder.map((k) => renderSection(k))}
                      </aside>
                      <div>{mainOrder.map((k) => renderSection(k))}</div>
                    </div>
                    <SectionImages resume={resume} placement="footer" />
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
                      {renderPhotoSlot('h-17 w-17', false)}
                    </header>

                    {renderImpactStrip()}
                    {sectionOrder.map((k) => renderSection(k))}

                    <SectionImages resume={resume} placement="footer" />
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
