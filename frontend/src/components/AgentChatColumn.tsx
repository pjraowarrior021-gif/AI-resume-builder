import { MessageSquare, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { ChatMessage } from '../types/resume';

interface AgentChatColumnProps {
  messages: ChatMessage[];
  hasResume: boolean;
  isSending: boolean;
  onSendInstruction: (instruction: string) => void;
}

const QUICK_PROMPTS = [
  'Add a new project: Real-time Chat App using React, FastAPI, and WebSockets',
  'Make my summary sharper and highlight measurable backend impact',
  'Move my uploaded image to the header profile photo',
  'Tighten bullet points so everything fits cleanly on 1 page',
];

export function AgentChatColumn({
  messages,
  hasResume,
  isSending,
  onSendInstruction,
}: AgentChatColumnProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSending) return;
    onSendInstruction(trimmed);
    setDraft('');
  };

  return (
    <section
      aria-label="Ask Editor to Add or Revise Resume Content"
      className="flex flex-col rounded-lg border border-[#E5E0D8] bg-white md:sticky md:top-20 md:max-h-[calc(100vh-6rem)]"
    >
      <div className="border-b border-[#E5E0D8] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#FAF8F5] text-[#9F1239] ring-1 ring-[#E5E0D8]">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#18181B]">Ask Editor</h2>
            <p className="text-xs text-[#52525B]">
              Describe in plain words what to add, rewrite, or move
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 ? (
          <div className="space-y-3">
            <p className="rounded-md border border-[#E5E0D8] bg-[#FAF8F5] p-3 text-xs leading-relaxed text-[#52525B]">
              {hasResume
                ? 'Your resume is ready. Ask to add a project, weave in a skill, polish a section, or adjust image placement.'
                : 'Analyze a resume first (or click Load Sample, then Analyze) to unlock conversational editing.'}
            </p>
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#52525B]">
                Example Instructions
              </p>
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={!hasResume || isSending}
                  onClick={() => onSendInstruction(prompt)}
                  className="block min-h-[44px] w-full cursor-pointer rounded-md border border-[#E5E0D8] bg-white px-3 py-2 text-left text-xs text-[#18181B] transition hover:border-[#9F1239]/50 hover:bg-[#FAF8F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <span className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#52525B]">
                {msg.role === 'user' ? 'You' : 'Editor'}
              </span>
              <div
                className={`max-w-[90%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#18181B] text-white'
                    : 'border border-[#E5E0D8] bg-[#FAF8F5] text-[#18181B]'
                }`}
              >
                <p>{msg.text}</p>
                {typeof msg.editCount === 'number' && msg.editCount > 0 && (
                  <p className="mt-1 text-[11px] font-semibold text-[#047857]">
                    Applied {msg.editCount} {msg.editCount === 1 ? 'change' : 'changes'} to preview
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-[#E5E0D8] p-3">
        <label htmlFor="agent-chat-input" className="mb-1 block text-xs font-medium text-[#52525B]">
          Edit Instruction
        </label>
        <div className="flex flex-col gap-2">
          <textarea
            id="agent-chat-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            disabled={!hasResume || isSending}
            placeholder={
              hasResume
                ? 'e.g. Add my AWS Solutions Architect cert and highlight Python leadership...'
                : 'Analyze a resume first to enable editing...'
            }
            className="w-full resize-none rounded-md border border-[#D6D0C4] bg-white p-2.5 text-sm text-[#18181B] placeholder-[#71717A] transition focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20 disabled:bg-[#FAF8F5]"
          />
          <button
            type="submit"
            disabled={!hasResume || isSending || !draft.trim()}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-md bg-[#18181B] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#27272A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            {isSending ? 'Applying to Resume...' : 'Apply Instruction'}
          </button>
        </div>
      </form>
    </section>
  );
}
