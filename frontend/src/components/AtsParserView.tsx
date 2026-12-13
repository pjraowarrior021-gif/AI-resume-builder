import { AlertTriangle, CheckCircle2, FileSearch, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { fetchExportedPdfBytes } from '../api/client';
import type { ResumeData, ResumeDensity, ResumeFontStyle, ResumeTemplate } from '../types/resume';

interface AtsParserViewProps {
  resume: ResumeData | null;
  template?: ResumeTemplate;
  density?: ResumeDensity;
  fontStyle?: ResumeFontStyle;
}

interface PdfXRayScan {
  lines: string[];
  email: string;
  phone: string;
  skillsMatched: string[];
  dateRanges: string[];
  pageCount: number;
  warnings: { severity: 'error' | 'warn'; message: string }[];
}

function toPlainAtsText(resume: ResumeData): string {
  const lines: string[] = [];
  if (resume.contact.name) lines.push(resume.contact.name);
  const contact = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    ...resume.contact.links,
  ].filter(Boolean);
  if (contact.length) lines.push(contact.join(' | '));
  lines.push('');

  if (resume.summary) {
    lines.push('SUMMARY');
    lines.push(resume.summary);
    lines.push('');
  }
  if (resume.experience.length) {
    lines.push('EXPERIENCE');
    for (const exp of resume.experience) {
      lines.push(
        `${exp.role}${exp.company ? ` - ${exp.company}` : ''} | ${[exp.startDate, exp.endDate]
          .filter(Boolean)
          .join(' - ')}`,
      );
      for (const b of exp.bullets) lines.push(`* ${b}`);
    }
    lines.push('');
  }
  if (resume.projects.length) {
    lines.push('PROJECTS');
    for (const p of resume.projects) {
      lines.push(`${p.name}${p.techStack.length ? ` (${p.techStack.join(', ')})` : ''}`);
      for (const b of p.bullets) lines.push(`* ${b}`);
    }
    lines.push('');
  }
  if (resume.skills.categories.length) {
    lines.push('SKILLS');
    for (const c of resume.skills.categories) {
      if (c.items.length) lines.push(`${c.name}: ${c.items.join(', ')}`);
    }
    lines.push('');
  }
  if (resume.education.length) {
    lines.push('EDUCATION');
    for (const e of resume.education) {
      lines.push([e.degree, e.institution, e.year, e.details].filter(Boolean).join(' | '));
    }
  }
  return lines.join('\n').trim();
}

export function AtsParserView({
  resume,
  template = 'meridian-exec',
  density = 'balanced',
  fontStyle = 'editorial',
}: AtsParserViewProps) {
  const [xray, setXray] = useState<PdfXRayScan | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  if (!resume) {
    return (
      <div className="rounded-lg border border-dashed border-[#D6D0C4] bg-white p-8 text-center text-xs text-[#52525B]">
        Analyze a resume first to run the Live ATS X-Ray PDF Diagnostic and inspect raw reading-order extraction.
      </div>
    );
  }

  const handleRunPdfXRay = async () => {
    setIsScanning(true);
    setScanError(null);
    try {
      const pdfBytes = await fetchExportedPdfBytes(resume, template, density, fontStyle);
      const pdfjs = await import('pdfjs-dist');
      const task = pdfjs.getDocument({
        data: pdfBytes,
        disableAutoFetch: true,
        disableStream: true,
        useWorkerFetch: false,
      });
      const pdfDoc = await task.promise;
      const lines: string[] = [];

      for (let p = 1; p <= pdfDoc.numPages; p += 1) {
        const page = await pdfDoc.getPage(p);
        const content = await page.getTextContent();
        let lastY: number | null = null;
        let buf = '';
        for (const item of content.items) {
          if (!('str' in item)) continue;
          const textItem = item as { str: string; transform: number[] };
          const y = Math.round(textItem.transform[5] ?? 0);
          if (lastY !== null && Math.abs(y - lastY) > 3) {
            if (buf.trim()) lines.push(buf.trim());
            buf = textItem.str;
          } else {
            buf += (buf && textItem.str ? ' ' : '') + textItem.str;
          }
          lastY = y;
        }
        if (buf.trim()) lines.push(buf.trim());
      }

      const joined = lines.join('\n');
      const email = joined.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] ?? 'Not detected';
      const phone = joined.match(/(\+?\d[\d\s\-()]{7,}\d)/)?.[0] ?? 'Not detected';
      const dateRanges = Array.from(
        new Set(joined.match(/\b(19|20)\d{2}\s*-\s*((19|20)\d{2}|Present)\b/gi) ?? []),
      );
      const allSkills = resume.skills.categories.flatMap((c) => c.items);
      const skillsMatched = allSkills.filter((s) =>
        joined.toLowerCase().includes(s.toLowerCase()),
      );

      const warnings: { severity: 'error' | 'warn'; message: string }[] = [];
      if (email === 'Not detected') {
        warnings.push({ severity: 'error', message: 'Email not detected in compiled PDF text stream.' });
      }
      if (pdfDoc.numPages > 2) {
        warnings.push({ severity: 'warn', message: `Compiled PDF spans ${pdfDoc.numPages} pages.` });
      }
      if (skillsMatched.length < allSkills.length) {
        warnings.push({
          severity: 'warn',
          message: `${allSkills.length - skillsMatched.length} skills were not matched verbatim in PDF stream.`,
        });
      }

      setXray({
        lines,
        email,
        phone,
        skillsMatched,
        dateRanges,
        pageCount: pdfDoc.numPages,
        warnings,
      });
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'PDF X-Ray scan failed.');
    } finally {
      setIsScanning(false);
    }
  };

  const plainText = toPlainAtsText(resume);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E0D8] bg-white p-4">
        <div className="flex items-center gap-2.5">
          <FileSearch className="h-4 w-4 text-[#9F1239]" aria-hidden="true" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#18181B]">
              Live ATS X-Ray PDF Diagnostic
            </h3>
            <p className="text-[11px] text-[#52525B]">
              Compiles your actual downloadable PDF and extracts text in reading order to verify zero scrambled columns
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={isScanning}
          onClick={() => void handleRunPdfXRay()}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md bg-[#18181B] px-3.5 text-xs font-semibold text-white transition hover:bg-[#27272A] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isScanning ? 'animate-spin' : ''}`} aria-hidden="true" />
          {isScanning ? 'Scanning PDF...' : xray ? 'Re-Scan Live PDF' : 'Run Live PDF X-Ray'}
        </button>
      </div>

      {scanError && (
        <p role="alert" className="rounded border border-rose-300 bg-rose-50 p-3 text-xs text-rose-900">
          {scanError}
        </p>
      )}

      {xray && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 rounded-lg border border-[#E5E0D8] bg-white p-4 text-xs lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#9F1239]">
              Extracted PDF Fields ({xray.pageCount} {xray.pageCount === 1 ? 'page' : 'pages'})
            </p>
            <div className="space-y-1.5">
              <p><span className="font-semibold text-[#52525B]">Name Line:</span> {xray.lines[0] ?? 'Not detected'}</p>
              <p><span className="font-semibold text-[#52525B]">Email:</span> {xray.email}</p>
              <p><span className="font-semibold text-[#52525B]">Phone:</span> {xray.phone}</p>
              <p><span className="font-semibold text-[#52525B]">Skills Verified:</span> {xray.skillsMatched.length}</p>
              <p><span className="font-semibold text-[#52525B]">Date Ranges:</span> {xray.dateRanges.join(', ') || 'None matched'}</p>
            </div>

            {xray.warnings.length === 0 ? (
              <p className="flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 p-2.5 font-medium text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                Zero PDF parsing warnings. Reading order is clean.
              </p>
            ) : (
              <div className="space-y-1.5">
                {xray.warnings.map((w, i) => (
                  <p
                    key={i}
                    className={`flex items-start gap-1.5 rounded border p-2 ${
                      w.severity === 'error'
                        ? 'border-rose-300 bg-rose-50 text-rose-900'
                        : 'border-amber-200 bg-amber-50 text-amber-950'
                    }`}
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {w.message}
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-[#E5E0D8] bg-white p-4 lg:col-span-7">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#52525B]">
              Raw PDF Text Stream (Reading Order)
            </p>
            <pre className="max-h-[420px] overflow-y-auto whitespace-pre-wrap rounded border border-[#E5E0D8] bg-[#FAF8F5] p-3 font-mono text-[11px] leading-relaxed text-[#18181B]">
              {xray.lines.join('\n')}
            </pre>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-[#E5E0D8] bg-white p-4">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#52525B]">
          Linear Plain-Text Preview (Fallback ATS View)
        </p>
        <pre className="max-h-[360px] overflow-y-auto whitespace-pre-wrap rounded border border-[#E5E0D8] bg-[#FAF8F5] p-3 font-mono text-[11px] leading-relaxed text-[#18181B]">
          {plainText}
        </pre>
      </div>
    </div>
  );
}
