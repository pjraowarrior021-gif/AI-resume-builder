import { KeyRound, X } from 'lucide-react';
import { useId } from 'react';

interface ModelSettingsDrawerProps {
  llmProvider: string;
  llmModel: string;
  llmApiKey: string;
  onProviderChange: (value: string) => void;
  onModelChange: (value: string) => void;
  onApiKeyChange: (value: string) => void;
  onClose: () => void;
}

export function ModelSettingsDrawer({
  llmProvider,
  llmModel,
  llmApiKey,
  onProviderChange,
  onModelChange,
  onApiKeyChange,
  onClose,
}: ModelSettingsDrawerProps) {
  const providerId = useId();
  const modelId = useId();
  const keyId = useId();

  return (
    <div
      role="region"
      aria-label="Model settings"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
      className="border-t border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3 sm:px-6"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#18181B]">
            Model Provider Override &amp; BYOK Key
          </p>
          <button
            type="button"
            aria-label="Close model settings"
            onClick={onClose}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded px-2 text-xs font-medium text-[#52525B] hover:text-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Close
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor={providerId} className="mb-1 block text-xs font-medium text-[#52525B]">
              Provider Override (optional, defaults to .env)
            </label>
            <select
              id={providerId}
              value={llmProvider}
              onChange={(e) => onProviderChange(e.target.value)}
              className="w-full rounded-md border border-[#D6D0C4] bg-white px-3 py-2 text-xs text-[#18181B] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
            >
              <option value="">Use .env default</option>
              <option value="gemini">Google GenAI</option>
              <option value="openai">OpenAI</option>
              <option value="openai_compatible">OpenAI-Compatible Gateway</option>
            </select>
          </div>

          <div>
            <label htmlFor={modelId} className="mb-1 block text-xs font-medium text-[#52525B]">
              Model Name Override (optional)
            </label>
            <input
              id={modelId}
              type="text"
              value={llmModel}
              onChange={(e) => onModelChange(e.target.value)}
              placeholder="Leave blank to use .env LLM_MODEL"
              className="w-full rounded-md border border-[#D6D0C4] bg-white px-3 py-2 text-xs text-[#18181B] placeholder-[#71717A] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
            />
          </div>

          <div>
            <label htmlFor={keyId} className="mb-1 flex items-center gap-1 text-xs font-medium text-[#52525B]">
              <KeyRound className="h-3 w-3 text-[#9F1239]" aria-hidden="true" />
              Your API Key (session only)
            </label>
            <input
              id={keyId}
              type="password"
              autoComplete="off"
              value={llmApiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder="Stored in memory only, never persisted"
              className="w-full rounded-md border border-[#D6D0C4] bg-white px-3 py-2 text-xs text-[#18181B] placeholder-[#71717A] focus:border-[#9F1239] focus:outline-none focus:ring-2 focus:ring-[#9F1239]/20"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
