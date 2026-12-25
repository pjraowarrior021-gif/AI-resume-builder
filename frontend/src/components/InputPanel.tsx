import { FileUp, Image as ImageIcon, Link2, PenLine, Plus, Target, Trash2 } from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import { fetchJobFromUrl } from '../api/client';
import type { ImagePlacement, ResumeImage, TailoringPreferences } from '../types/resume';

interface InputPanelProps {
  resumeText: string;
  onResumeTextChange: (value: string) => void;
  additionalInfo: string;
  onAdditionalInfoChange: (value: string) => void;
  jobDescription: string;
  onJobDescriptionChange: (value: string) => void;
  preferences: TailoringPreferences;
  onPreferencesChange: (next: TailoringPreferences) => void;
  images: ResumeImage[];
  onAddImage: (image: ResumeImage) => void;
  onUpdateImage: (id: string, patch: Partial<ResumeImage>) => void;
  onRemoveImage: (id: string) => void;
  onFileUpload: (file: File) => void;
  onAnalyze: () => void;
  isUploading: boolean;
  isAnalyzing: boolean;
  uploadedFilename: string | null;
  onOpenWizard?: () => void;
}

const PLACEMENT_OPTIONS: { value: ImagePlacement; label: string }[] = [
  { value: 'header_avatar', label: 'Header Profile Photo' },
  { value: 'projects', label: 'Projects Section' },
  { value: 'certifications', label: 'Certifications Section' },
  { value: 'achievements', label: 'Achievements Section' },
  { value: 'footer', label: 'Bottom Footer' },
];

export function InputPanel({
  resumeText,
  onResumeTextChange,
  additionalInfo,
  onAdditionalInfoChange,
  jobDescription,
  onJobDescriptionChange,
  preferences,
  onPreferencesChange,
  images,
  onAddImage,
  onUpdateImage,
  onRemoveImage,
  onFileUpload,
  onAnalyze,
  isUploading,
  isAnalyzing,
  uploadedFilename,
  onOpenWizard,
}: InputPanelProps) {
  const [jdUrl, setJdUrl] = useState('');
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  const handleFetchJdUrl = async () => {
    if (!jdUrl.trim()) return;
    setIsFetchingUrl(true);
    setUrlError(null);
    try {
      const res = await fetchJobFromUrl(jdUrl.trim());
      onJobDescriptionChange(res.description);
      if (res.title && !preferences.targetRole.trim()) {
        onPreferencesChange({ ...preferences, targetRole: res.title.slice(0, 80) });
      }
      setJdUrl('');
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : 'Failed to fetch job URL.');
    } finally {
      setIsFetchingUrl(false);
    }
  };
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileUpload(file);
    e.target.value = '';
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onAddImage({
            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            label: file.name.replace(/\.[^/.]+$/, ''),
            placement: images.some((i) => i.placement === 'header_avatar')
              ? 'projects'
              : 'header_avatar',
            dataUrl: reader.result,
          });
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-[#E5E0D8] bg-white p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="resume-text-input" className="text-sm font-semibold text-[#18181B]">
            1. Existing Resume
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {onOpenWizard && (
              <button
                type="button"
                onClick={onOpenWizard}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs font-semibold text-[#9F1239] transition hover:bg-[#FFF1F2]"
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                Start from Scratch
              </button>
            )}
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#18181B] transition hover:bg-[#F2EDE4] focus-within:ring-2 focus-within:ring-[#9F1239] sm:min-h-[34px]">
            <FileUp className="h-3.5 w-3.5 text-[#9F1239]" aria-hidden="true" />
            {isUploading ? 'Extracting...' : 'Upload PDF / DOCX / TXT'}
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md"
              onChange={handleFileChange}
              className="sr-only"
              disabled={isUploading}
            />
          </label>
          </div>
        </div>
        {uploadedFilename && (
          <p className="mb-2 text-xs font-medium text-[#047857]">Loaded: {uploadedFilename}</p>
        )}
        <textarea
          id="resume-text-input"
          value={resumeText}
          onChange={(e) => onResumeTextChange(e.target.value)}
          rows={6}
          placeholder="Paste your current resume text here, or upload a PDF/DOCX above..."
          className="w-full rounded-md border border-[#D6D0C4] bg-white p-3 text-sm leading-relaxed text-[#18181B] placeholder-[#71717A] transition focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
        />
      </section>

      <section className="rounded-lg border border-[#E5E0D8] bg-white p-4">
        <div className="mb-2 flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
          <label htmlFor="additional-info-input" className="text-sm font-semibold text-[#18181B]">
            2. New Details &amp; Skills to Add
          </label>
        </div>
        <textarea
          id="additional-info-input"
          value={additionalInfo}
          onChange={(e) => onAdditionalInfoChange(e.target.value)}
          rows={3}
          placeholder="Projects, metrics, certifications, or skills to weave in..."
          className="w-full rounded-md border border-[#D6D0C4] bg-white p-3 text-sm leading-relaxed text-[#18181B] placeholder-[#71717A] transition focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
        />

        <div className="mt-3 border-t border-[#F0ECE4] pt-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#52525B]">
              Resume Images (Headshot, Badges, Project Shots)
            </span>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D6D0C4] bg-[#FAF8F5] px-2.5 py-1 text-xs font-semibold text-[#18181B] transition hover:bg-[#F2EDE4] focus-within:ring-2 focus-within:ring-[#9F1239] sm:min-h-[32px]">
              <ImageIcon className="h-3.5 w-3.5 text-[#9F1239]" aria-hidden="true" />
              Add Images
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
          </div>

          {images.length > 0 && (
            <ul className="space-y-2" aria-label="Uploaded resume images">
              {images.map((img) => (
                <li
                  key={img.id}
                  className="flex items-center gap-2.5 rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-2"
                >
                  <img
                    src={img.dataUrl}
                    alt={img.label || 'Uploaded resume image'}
                    width={40}
                    height={40}
                    className="h-10 w-10 shrink-0 rounded border border-[#D6D0C4] object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <input
                      type="text"
                      value={img.label}
                      aria-label="Image caption"
                      onChange={(e) => onUpdateImage(img.id, { label: e.target.value })}
                      placeholder="Caption or label"
                      className="w-full rounded border border-[#D6D0C4] bg-white px-2 py-1 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
                    />
                    <select
                      value={img.placement}
                      aria-label="Image placement"
                      onChange={(e) =>
                        onUpdateImage(img.id, { placement: e.target.value as ImagePlacement })
                      }
                      className="w-full rounded border border-[#D6D0C4] bg-white px-2 py-1 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
                    >
                      {PLACEMENT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveImage(img.id)}
                    aria-label={`Remove image ${img.label || img.id}`}
                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded text-[#52525B] transition hover:bg-rose-50 hover:text-[#9F1239] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] sm:min-h-[32px] sm:min-w-[32px]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-lg border border-[#E5E0D8] bg-white p-4">
        <div className="mb-2.5 flex items-center gap-2">
          <Target className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
          <label htmlFor="jd-input" className="text-sm font-semibold text-[#18181B]">
            3. Target Job Description &amp; Preferences
          </label>
        </div>
        <div className="mb-2.5 flex gap-1.5">
          <input
            type="url"
            aria-label="Job posting URL"
            value={jdUrl}
            onChange={(e) => setJdUrl(e.target.value)}
            placeholder="Paste Greenhouse / Lever / job URL to import..."
            className="flex-1 rounded-md border border-[#D6D0C4] bg-[#FAF8F5] px-2.5 py-1.5 text-xs text-[#18181B] placeholder-[#71717A] focus:border-[#9F1239] focus:outline-none"
          />
          <button
            type="button"
            disabled={isFetchingUrl || !jdUrl.trim()}
            onClick={() => void handleFetchJdUrl()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#D6D0C4] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#18181B] transition hover:bg-[#FAF8F5] disabled:opacity-50"
          >
            <Link2 className="h-3.5 w-3.5 text-[#9F1239]" aria-hidden="true" />
            {isFetchingUrl ? 'Fetching...' : 'Fetch URL'}
          </button>
        </div>
        {urlError && <p className="mb-2 text-[11px] text-[#9F1239]">{urlError}</p>}
        <textarea
          id="jd-input"
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          rows={4}
          placeholder="Paste the target Job Description here..."
          className="mb-3 w-full rounded-md border border-[#D6D0C4] bg-white p-3 text-sm leading-relaxed text-[#18181B] placeholder-[#71717A] transition focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
          <div>
            <label htmlFor="target-role" className="mb-1 block text-xs font-medium text-[#52525B]">
              Target Role
            </label>
            <input
              id="target-role"
              type="text"
              value={preferences.targetRole}
              onChange={(e) =>
                onPreferencesChange({ ...preferences, targetRole: e.target.value })
              }
              placeholder="e.g. Senior Backend Engineer"
              className="w-full rounded-md border border-[#D6D0C4] bg-white px-3 py-2 text-xs text-[#18181B] placeholder-[#71717A] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
            />
          </div>

          <div>
            <label htmlFor="writing-tone" className="mb-1 block text-xs font-medium text-[#52525B]">
              Writing Tone
            </label>
            <select
              id="writing-tone"
              value={preferences.tone}
              onChange={(e) =>
                onPreferencesChange({
                  ...preferences,
                  tone: e.target.value as TailoringPreferences['tone'],
                })
              }
              className="w-full rounded-md border border-[#D6D0C4] bg-white px-3 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
            >
              <option value="impact-driven">Impact-Driven (XYZ / Metrics)</option>
              <option value="concise">Concise &amp; Direct</option>
              <option value="technical">Deeply Technical</option>
              <option value="executive">Executive / Leadership</option>
            </select>
          </div>

          <div>
            <label htmlFor="page-limit" className="mb-1 block text-xs font-medium text-[#52525B]">
              Page Limit
            </label>
            <select
              id="page-limit"
              value={preferences.pageLimit}
              onChange={(e) =>
                onPreferencesChange({
                  ...preferences,
                  pageLimit: Number(e.target.value) as 1 | 2,
                })
              }
              className="w-full rounded-md border border-[#D6D0C4] bg-white px-3 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
            >
              <option value={1}>1 Page (Recommended)</option>
              <option value={2}>2 Pages</option>
            </select>
          </div>

          <div>
            <label htmlFor="focus-areas" className="mb-1 block text-xs font-medium text-[#52525B]">
              Focus Areas (Optional)
            </label>
            <input
              id="focus-areas"
              type="text"
              value={preferences.focusAreas}
              onChange={(e) =>
                onPreferencesChange({ ...preferences, focusAreas: e.target.value })
              }
              placeholder="e.g. distributed systems, Python"
              className="w-full rounded-md border border-[#D6D0C4] bg-white px-3 py-2 text-xs text-[#18181B] placeholder-[#71717A] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing || !resumeText.trim() || !jobDescription.trim()}
          className="mt-4 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#9F1239] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#881337] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isAnalyzing ? 'Analyzing Resume & Gaps...' : 'Analyze Resume & Find Gaps'}
        </button>
      </section>
    </div>
  );
}
