import { Code2, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ResumeData } from '../types/resume';
import { resumeToYaml, yamlToResume } from '../utils/yamlCodec';

interface YamlEditorViewProps {
  resume: ResumeData | null;
  onUpdateResume: (next: ResumeData) => void;
}

export function YamlEditorView({ resume, onUpdateResume }: YamlEditorViewProps) {
  const [yamlText, setYamlText] = useState(() => (resume ? resumeToYaml(resume) : ''));
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    if (resume) {
      setYamlText(resumeToYaml(resume));
      setParseError(null);
    }
  }, [resume]);

  if (!resume) {
    return (
      <div className="rounded-lg border border-dashed border-[#D6D0C4] bg-white p-8 text-center text-xs text-[#52525B]">
        Analyze a resume or click Load Sample Resume first to edit its live YAML source.
      </div>
    );
  }

  const handleChange = (nextRaw: string) => {
    setYamlText(nextRaw);
    try {
      const updated = yamlToResume(nextRaw, resume);
      setParseError(null);
      onUpdateResume(updated);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Invalid YAML syntax.');
    }
  };

  const handleDownloadYaml = () => {
    const blob = new Blob([yamlText], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resume.contact.name || 'resume').replace(/[^a-zA-Z0-9]+/g, '_')}.yaml`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Live YAML Resume Editor"
      className="rounded-lg border border-[#E5E0D8] bg-white p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0D8] pb-3">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#18181B]">
              Live YAML-as-Code Editor
            </h3>
            <p className="text-[11px] text-[#52525B]">
              Changes sync immediately with Preview, ATS X-Ray, and PDF/DOCX exports
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDownloadYaml}
          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded border border-[#D6D0C4] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#18181B] hover:bg-[#F2EDE4]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download .YAML
        </button>
      </div>

      {parseError && (
        <p role="alert" className="mb-2.5 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-900">
          {parseError}
        </p>
      )}

      <textarea
        aria-label="Resume YAML source"
        value={yamlText}
        onChange={(e) => handleChange(e.target.value)}
        spellCheck={false}
        rows={28}
        className="w-full rounded-md border border-[#D6D0C4] bg-[#18181B] p-4 font-mono text-xs leading-relaxed text-[#E4E4E7] focus:border-[#9F1239] focus:outline-none"
      />
    </section>
  );
}
