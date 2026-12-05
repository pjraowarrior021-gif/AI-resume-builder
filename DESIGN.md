# DESIGN.md — FolioPress Resume Studio

## Design Read
Reading this as: Editorial Career & Resume Craft Studio for job seekers, in a warm-paper & ink typographic print-studio language, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

## Dials
- **ENERGY: 2 (Balanced)** — Confident editorial typography and warm archival paper ground without loud gradients or neon glow.
- **RHYTHM: 2 (Consistent with deliberate breaks)** — Structured 3-column workbench on desktop (`1280px+`), 2-column split on tablet (`768px-1279px`), and a tabbed single-column flow on mobile (`<768px`).
- **MOTION: 1 (Calm)** — Subtle hover and focus transitions only, respecting `prefers-reduced-motion`.

## Color Palette (3 Core + 1 Accent, WCAG AA Verified)
- **Paper Ground**: `#FAF8F5` (warm archival paper, reduces glare during long editing sessions)
- **Card Surface**: `#FFFFFF` with `#E5E0D8` stone hairline border (clean ground plane without heavy drop shadows)
- **Primary Ink**: `#18181B` (16.5:1+ contrast on `#FFFFFF` and `#FAF8F5`)
- **Secondary Ink**: `#52525B` (7.0:1+ contrast on `#FFFFFF`, passes WCAG AA 4.5:1)
- **Deliberate Accent**: `#9F1239` (deep editorial crimson, 8.2:1 contrast with `#FFFFFF` text; reserved for primary CTAs, active tab indicator, and the resume's signature top rule)

## Typography & Identity Motif
- **Display & Resume Headings**: Editorial serif (`Georgia`, `"Times New Roman"`, serif) paired with crisp system humanist sans-serif for form controls and metadata.
- **Identity Motif**: Print-press editorial rule (`2px` `#9F1239` underline) and crisp tabular alignment for dates and ATS metrics.
- **Zero Slop Constraints**: No em dashes (`—`) in UI copy, no blur/glassmorphism stacking, no pill-shaped everything, no fake stats or testimonials, minimum `44px` tap targets on mobile controls.
