import { Trash2, X } from 'lucide-react';
import type { SavedVersion } from '../types/resume';

interface SavedVersionsDrawerProps {
  versions: SavedVersion[];
  onLoad: (ver: SavedVersion) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function SavedVersionsDrawer({
  versions,
  onLoad,
  onDelete,
  onClose,
}: SavedVersionsDrawerProps) {
  return (
    <div
      role="region"
      aria-label="Saved resume versions"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
      className="border-t border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3 sm:px-6"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#18181B]">
            Saved Resume Versions (Browser Local)
          </p>
          <button
            type="button"
            aria-label="Close saved versions"
            onClick={onClose}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded px-2 text-xs font-medium text-[#52525B] hover:text-[#18181B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Close
          </button>
        </div>
        {versions.length === 0 ? (
          <p className="text-xs text-[#52525B]">
            No saved versions yet. Analyze or tailor a resume, then click Save Version.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {versions.map((ver) => (
              <div
                key={ver.id}
                className="inline-flex items-center gap-2 rounded-md border border-[#D6D0C4] bg-white px-2.5 py-1.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => onLoad(ver)}
                  className="cursor-pointer font-semibold text-[#18181B] hover:text-[#9F1239] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
                >
                  {ver.label} | {ver.savedAt}
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${ver.label}`}
                  onClick={() => onDelete(ver.id)}
                  className="cursor-pointer text-[#52525B] hover:text-[#9F1239] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9F1239]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
