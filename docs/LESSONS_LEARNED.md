# Engineering Lessons Learned & Verification Checklist

This document records concrete mistakes discovered during development and the mandatory checks required to prevent repeating them.

## 1. Never Duplicate or Guess Template IDs / Schemas
- **Mistake**: `netlify/functions/pdfBuilder.mjs` initially used guessed template IDs instead of the exact 30 IDs from `frontend/src/constants/templateRegistry.ts` and `python-worker/app/services/template_registry.py`, causing selected templates (such as `teal-sidebar-pro`) to fall back to a generic single-column layout.
- **Rule**: Export `netlify/functions/templates.json` directly from `TEMPLATE_SPECS` whenever templates change, and run an automated test asserting 100% of template IDs match and render their expected layout and accent/sidebar colors.

## 2. Always Verify Exact Runtime Data Shapes Across Frontend & Serverless Functions
- **Mistake**: `pdfBuilder.mjs` initially checked `Array.isArray(resume.skills)` while the frontend `ResumeData` type stores `skills` as `{ categories: [{ name, items }] }`, and `education` uses `year` rather than `graduationDate`.
- **Rule**: Test serverless PDF and DOCX builders against the exact `ResumeData` payload shape used by the live React frontend (`contact`, `summary`, `experience`, `projects`, `skills.categories`, `education.year`, `certifications`, `achievements`).

## 3. Always Test Export + Import Round-Trips for Every Format
- **Mistake**: `resumeToJsonResume` exported JSON Resume v1.0.0 (`basics`, `work`), while `handleImportStructured` only accepted `ResumeData` (`contact.name`). Serverless `/export/docx` was also missing.
- **Rule**: Before shipping any export/import change, run automated round-trip verification for **PDF**, **DOCX**, **JSON**, **YAML**, and **Markdown**.

## 4. Verify Live Deployments & Account Quotas Explicitly
- **Mistake**: Assuming a deploy succeeded or that a remote URL updated without inspecting the deploy state (`Skipped due to account credit usage exceeded` on Netlify).
- **Rule**: Always inspect the final deploy response and run live `GET /`, `GET /api/health`, `POST /api/export/pdf`, and `POST /api/export/docx` checks against the active production URL (`https://foliopress-studio.vercel.app`) after every deploy.

## 5. Keep Preview Editing & Profile Photo Upload 1-Click Discoverable
- **Mistake**: Requiring users to toggle a hidden toolbar button for limited inline editing, and making the profile initials badge non-interactive.
- **Rule**: Allow clicking any text or photo slot directly on the resume sheet to edit or upload a profile photo, and embed uploaded JPEG avatars into both the preview and exported PDFs.

## 6. Always Audit Every Layout Mode & Generate `templates.json` from the Frontend TS Registry
- **Mistake**: `dark-noir`, `swiss-grid`, `diagonal-split`, `banner-two-col` tinted aside, and `pills`/`grid-2`/`grid-3` skill styles were not all individually asserted against `ResumePreview.tsx` in the PDF parity test.
- **Rule**: Generate `netlify/functions/templates.json` directly from `frontend/src/constants/templateRegistry.ts` via `esbuild`, and run a 30-template assertion loop verifying each template's `layoutMode`, `sidebarHex`/`secondaryHex`, `photoStyle`, and persona text in the exported PDF.
