<div align="center">

<img src="docs/images/banner.png" alt="FolioPress — AI Resume Tailoring & Print Studio" width="100%" />

# FolioPress

**Local-first AI Resume Tailoring & Print Studio.** Paste your resume and a target job description, then tailor, audit, rewrite, and export an ATS-safe resume — with cover letters, interview prep, and a job tracker in one workspace.

[![Live App](https://img.shields.io/badge/Live_App-resumeforge--ai--studio.netlify.app-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://resumeforge-ai-studio.netlify.app/)
[![Failover Origin](https://img.shields.io/badge/Failover_Origin-foliopress--backup--origin.netlify.app-0E1B2C?style=for-the-badge&logo=netlify&logoColor=white)](https://foliopress-backup-origin.netlify.app/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Worker-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Rust](https://img.shields.io/badge/Rust-axum_Gateway-000000?style=for-the-badge&logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[**Live App**](https://resumeforge-ai-studio.netlify.app/) · [Screenshots](#screenshots) · [Features](#features) · [Architecture](#architecture) · [Local Development](#local-development) · [Testing](#testing)

</div>

---

**FolioPress** is built with React 19, TypeScript, Tailwind CSS v4, a Rust (`axum`) edge gateway and failover router, a Python (`FastAPI` + `ReportLab` + `python-docx`) worker, and serverless Netlify Functions with automatic backup failover.

## Screenshots

### Resume Studio

<a href="docs/images/desktop-analyzed.png"><img src="docs/images/desktop-analyzed.png" alt="FolioPress Resume Studio: Ask Editor, target job description, and live resume preview with Initial Match & Impact Audit" width="100%" /></a>

<p align="center"><sub><b>Ask Editor + live preview</b> — natural-language rewrites, matched vs. missing keywords, and an instant Match &amp; Impact Audit on the paper canvas</sub></p>

<table>
  <tr>
    <td width="33.3%" valign="top">
      <a href="docs/images/desktop.png"><img src="docs/images/desktop.png" alt="FolioPress landing screen: upload resume, add new details and skills, paste target job description" width="100%" /></a>
      <p align="center"><sub><b>Start here</b> — upload your resume, paste the target job description, pick role, tone and page limit</sub></p>
    </td>
    <td width="33.3%" valign="top">
      <a href="docs/images/desktop-sample.png"><img src="docs/images/desktop-sample.png" alt="FolioPress with the sample resume loaded" width="100%" /></a>
      <p align="center"><sub><b>Load Sample Resume</b> — explore the full workflow with realistic data</sub></p>
    </td>
    <td width="33.3%" valign="top">
      <a href="docs/images/desktop-career.png"><img src="docs/images/desktop-career.png" alt="FolioPress Career Suite showing a generated tailored cover letter" width="100%" /></a>
      <p align="center"><sub><b>Career Suite</b> — cover letters, interview prep, LinkedIn optimizer and executive brief</sub></p>
    </td>
  </tr>
</table>

<details>
<summary><b>Mobile view</b></summary>
<br />
<p align="center"><img src="docs/images/mobile.png" alt="FolioPress responsive mobile layout" width="300" /></p>
</details>

## Features

### Resume Studio

- **32 ATS-Safe Templates across 6 Categories**: Executive & Finance, Tech & Engineering, Academic & Research, Editorial & Creative, Strategy & Consulting, and Compact & High-Density (`frontend/src/constants/templateRegistry.ts` and `python-worker/app/services/template_registry.py`), with 1:1 parity across browser preview, Web Folio HTML, PDF, and DOCX.
- **Inline Sheet Editing & Section Reordering**: Edit candidate name, summary, experience bullets, and project bullets directly on the US-Letter paper canvas, switch font pairings (`Editorial Serif`, `Modern Sans`, `Classic All-Serif`), and adjust spacing (`Airy`, `Balanced`, `Compact`).
- **Live YAML-as-Code Editor**: Edit your structured resume as YAML in the `YAML` tab with instant sync to the preview and exports.
- **Conversational Ask Editor & Gap Tailoring**: Upload PDF/DOCX/TXT resumes, compare against a target job description, answer clarifying prompts, and apply natural-language edits (add projects, certifications, skills, or move attached images).
- **4-Pillar Live Resume Audit**: Deterministic real-time scoring for Keyword Match, Quantified Impact, Action Verbs, and ATS Structure, plus cliché buzzword detection, readability metrics, clickable missing-keyword weaving, and 1-click AI bullet/summary rewrites.
- **6-Second Recruiter Scan**: Highlights above-the-fold priority zones (Header, Summary, Recent Role, Core Skills) directly on the paper sheet.
- **Live ATS X-Ray PDF Diagnostic**: Compiles the downloadable PDF and parses it in reading order with `pdfjs-dist` to verify extracted fields and catch layout or font issues.
- **Multi-Format Export & Import**: Download `.pdf`, `.docx`, self-contained `.html` Web Folio, JSON Resume (`.json`), `.yaml`, and `.md`, or import `.json` / `.yaml` backups.

### Career Suite

- **Cover Letter Generator**: Tailored cover letters grounded in your parsed resume and target job description.
- **Interview Prep**: Technical, behavioral, and gap-probe questions with talking points.
- **LinkedIn Optimizer**: Headlines, About section, top skills, and experience highlights.
- **Executive Brief**: Seniority calibration, positioning statement, negotiation anchors, and a 45-second recruiter screen hook.
- **Kanban Job Tracker**: 4-stage pipeline (`Saved` -> `Applied` -> `Interview` -> `Offer`) with linked resume snapshots and an Offer & Compensation Comparison table persisted in IndexedDB + `localStorage`.

## Architecture

```text
AI Resume Agent/
├── frontend/                  # React 19, Vite, TypeScript, Tailwind CSS v4
├── python-worker/             # FastAPI AI pipeline + ReportLab PDF & python-docx exporters
├── backend-rs/                # Rust (axum) API gateway & health-checked failover router
├── netlify/functions/api.mjs  # Serverless API adapter with deterministic offline fallback
├── public/                    # Built static bundle + Service Worker failover (sw.js)
└── .github/workflows/ci.yml   # GitHub Actions CI (pytest, tsc/vite build, cargo test)
```

## Local Development

### 1. Environment Configuration

Copy `.env.example` to `.env` in `python-worker/` (or set environment variables in Netlify) and add your key:

```powershell
Copy-Item .env.example .env
```

<details>
<summary><b>Supported variables</b></summary>
<br />

- `LLM_PROVIDER`: `gemini` (default), `openai`, or `openai_compatible`
- `LLM_MODEL`: e.g. `gemini-2.5-flash` or `gpt-4o-mini`
- `GEMINI_API_KEY` or `OPENAI_API_KEY`

</details>

### 2. Run Python Worker

```powershell
cd python-worker
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt pytest
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8005
```

### 3. Run Frontend

```powershell
cd frontend
npm install
npm run dev
```

### 4. Run Rust Gateway (Optional)

```powershell
cd backend-rs
cargo run --bin gateway
```

## Testing

```powershell
# Python Worker & 32-Template PDF/DOCX Tests
cd python-worker
.\.venv\Scripts\python.exe -m pytest -v

# Frontend TypeScript & Production Build
cd frontend
npm run build

# Rust Gateway & Failover Router Tests
cd backend-rs
cargo test
```

## PR Artifacts

The Assessment recipe requires Node.js 22+ and an authenticated GitHub CLI. Edit `pr-notes.md` with the change summary and specific review checks. Omit `--publish` for the local preview at `out/assessment.md`; append it to attach the Assessment to the pull request:

```bash
node recipes/assessment.mjs OWNER/REPO PR_NUMBER pr-notes.md
node recipes/assessment.mjs OWNER/REPO PR_NUMBER pr-notes.md --publish
```

Visual Diff compares built base and head commits in Chromium. Install Playwright once, then omit `--publish` for `out/visual-diff.html` or append it to publish:

```bash
npm install --prefix . --no-save --package-lock=false playwright@1.60.0
npx playwright install chromium
node recipes/visual-diff.mjs OWNER/REPO PR_NUMBER
node recipes/visual-diff.mjs OWNER/REPO PR_NUMBER --publish
```
