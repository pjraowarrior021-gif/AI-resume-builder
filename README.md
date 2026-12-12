# FolioPress

**FolioPress** is a local-first AI Resume Tailoring & Print Studio built with React 19, TypeScript, Tailwind CSS v4, a Rust (`axum`) edge gateway and failover router, a Python (`FastAPI` + `ReportLab` + `python-docx`) worker, and serverless Netlify Functions with automatic backup failover.

- **Live App**: https://resumeforge-ai-studio.netlify.app/
- **Backup Failover Origin**: https://foliopress-backup-origin.netlify.app/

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
Supported variables:
- `LLM_PROVIDER`: `gemini` (default), `openai`, or `openai_compatible`
- `LLM_MODEL`: e.g. `gemini-2.5-flash` or `gpt-4o-mini`
- `GEMINI_API_KEY` or `OPENAI_API_KEY`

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
