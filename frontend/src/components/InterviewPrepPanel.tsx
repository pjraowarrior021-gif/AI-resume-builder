import { CheckCircle2, HelpCircle, MessageSquare, Mic, MicOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { gradeInterviewAnswer } from '../api/client';
import type { InterviewPrepResponse } from '../types/resume';

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface InterviewPrepPanelProps {
  hasResume: boolean;
  prep: InterviewPrepResponse | null;
  isGenerating: boolean;
  onGenerate: () => void;
  jobDescription?: string;
}

export function InterviewPrepPanel({
  hasResume,
  prep,
  isGenerating,
  onGenerate,
  jobDescription = '',
}: InterviewPrepPanelProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [gradingIdx, setGradingIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<
    Record<number, { score: number; strengths: string[]; improvements: string[]; sampleUpgrade: string }>
  >({});
  const [recordingIdx, setRecordingIdx] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(120);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (recordingIdx === null) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recordingIdx]);

  const toggleVoicePractice = (idx: number) => {
    if (recordingIdx === idx) {
      recognitionRef.current?.stop();
      setRecordingIdx(null);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) {
      setRecordingIdx(idx);
      setSecondsLeft(120);
      return;
    }
    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';
    rec.onresult = (ev) => {
      const text = Array.from(ev.results)
        .map((r) => r[0]?.transcript ?? '')
        .join(' ')
        .trim();
      if (text) {
        setAnswers((prev) => ({ ...prev, [idx]: text }));
      }
    };
    rec.onend = () => setRecordingIdx(null);
    recognitionRef.current = rec;
    setSecondsLeft(120);
    setRecordingIdx(idx);
    rec.start();
  };

  const countFillers = (text: string) => {
    const matches = text.match(/\b(um|uh|like|basically|actually|literally)\b/gi);
    return matches ? matches.length : 0;
  };

  const handleGrade = async (idx: number, question: string) => {
    const answer = (answers[idx] || '').trim();
    if (!answer) return;
    setGradingIdx(idx);
    try {
      const res = await gradeInterviewAnswer({ question, answer, jobDescription });
      setFeedback((prev) => ({ ...prev, [idx]: res }));
    } finally {
      setGradingIdx(null);
    }
  };
  return (
    <div className="space-y-4 rounded-lg border border-[#E5E0D8] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] pb-3">
        <div>
          <h3 className="text-sm font-semibold text-[#18181B]">Role-Specific Interview Prep</h3>
          <p className="text-xs text-[#52525B]">
            Likely technical, behavioral, and gap-probe questions with real talking points
          </p>
        </div>

        <button
          type="button"
          disabled={!hasResume || isGenerating}
          onClick={onGenerate}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md bg-[#9F1239] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#881337] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[34px]"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          {isGenerating ? 'Generating Questions...' : prep ? 'Refresh Questions' : 'Generate Questions'}
        </button>
      </div>

      {!prep ? (
        <p className="rounded-md border border-dashed border-[#D6D0C4] bg-[#FAF8F5] p-6 text-center text-xs text-[#52525B]">
          {hasResume
            ? 'Click "Generate Questions" to prepare for interviews based on your resume and missing keywords.'
            : 'Analyze a resume first to generate tailored interview prep.'}
        </p>
      ) : (
        <div className="space-y-3">
          {prep.questions.map((item, idx) => (
            <div key={idx} className="rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="rounded border border-[#D6D0C4] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9F1239]">
                  {item.category}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveIdx((cur) => (cur === idx ? null : idx))}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#D6D0C4] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#18181B] hover:border-[#9F1239] hover:text-[#9F1239]"
                >
                  <MessageSquare className="h-3 w-3" aria-hidden="true" />
                  {activeIdx === idx ? 'Hide Practice' : 'Practice Answer'}
                </button>
              </div>
              <p className="text-xs font-bold text-[#18181B]">{item.question}</p>
              <p className="mt-1 text-[11px] text-[#52525B]">
                <span className="font-semibold text-[#18181B]">Why asked:</span> {item.whyAsked}
              </p>
              <p className="mt-1.5 rounded border border-emerald-200 bg-emerald-50/70 p-2 text-xs text-emerald-950">
                <span className="font-semibold">Talking Point:</span> {item.talkingPoint}
              </p>
              {activeIdx === idx && (
                <div className="mt-3 space-y-2 rounded-md border border-[#D6D0C4] bg-white p-3">
                  <textarea
                    rows={3}
                    placeholder="Draft your STAR response (Situation, Task, Action, Result with metrics)..."
                    value={answers[idx] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [idx]: e.target.value }))}
                    className="w-full rounded border border-[#D6D0C4] p-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] text-[#52525B]">
                      <button
                        type="button"
                        onClick={() => toggleVoicePractice(idx)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-semibold ${
                          recordingIdx === idx
                            ? 'border-[#9F1239] bg-[#9F1239] text-white'
                            : 'border-[#D6D0C4] bg-[#FAF8F5] text-[#18181B]'
                        }`}
                      >
                        {recordingIdx === idx ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                        {recordingIdx === idx ? `Stop (${secondsLeft}s)` : 'Voice Mic'}
                      </button>
                      <span>
                        Words: {(answers[idx] || '').trim().split(/\s+/).filter(Boolean).length} · Fillers: {countFillers(answers[idx] || '')}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={gradingIdx === idx || !(answers[idx] || '').trim()}
                      onClick={() => void handleGrade(idx, item.question)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#18181B] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#27272A] disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {gradingIdx === idx ? 'Evaluating...' : 'Evaluate STAR Answer'}
                    </button>
                  </div>
                  {feedback[idx] && (
                    <div className="space-y-1.5 rounded border border-[#E5E0D8] bg-[#FAF8F5] p-2.5 text-[11px]">
                      <p className="font-bold text-[#9F1239]">STAR Score: {feedback[idx].score}/100</p>
                      <p className="text-emerald-900">
                        <span className="font-semibold">Strengths:</span> {feedback[idx].strengths.join(' · ')}
                      </p>
                      <p className="text-amber-900">
                        <span className="font-semibold">Next polish:</span> {feedback[idx].improvements.join(' · ')}
                      </p>
                      <p className="text-[#18181B]">
                        <span className="font-semibold">Upgraded framing:</span> {feedback[idx].sampleUpgrade}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
