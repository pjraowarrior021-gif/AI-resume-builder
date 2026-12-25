<div align="center">

<img src="docs/images/hero-banner.jpg" alt="FolioPress: AI Resume Tailoring and Print Studio" width="100%" />

# FolioPress

**Local-first AI Resume Tailoring & Print Studio.** Paste your resume and a job description to tailor, audit, rewrite, and export an ATS-safe resume alongside cover letters, interview prep, and a job tracker.

[![Live App](https://img.shields.io/badge/Live_App-Open_FolioPress-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://resumeforge-ai-studio.netlify.app/)
[![Backup Origin](https://img.shields.io/badge/Failover-Backup_Origin-0E1B2C?style=for-the-badge&logo=netlify&logoColor=white)](https://foliopress-backup-origin.netlify.app/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Worker-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Rust](https://img.shields.io/badge/Rust-axum-000000?style=for-the-badge&logo=rust&logoColor=white)](https://www.rust-lang.org/)

[**Live App**](https://resumeforge-ai-studio.netlify.app/) · [Screenshots](#screenshots) · [Features](#features) · [Architecture](#architecture) · [Local Setup](#local-setup)

</div>

---

## Screenshots

<a href="docs/images/desktop-analyzed.png"><img src="docs/images/desktop-analyzed.png" alt="FolioPress Resume Studio showing Ask Editor, job description input, and live Match and Impact Audit" width="100%" /></a>

<table>
  <tr>
    <td width="33.3%"><a href="docs/images/desktop.png"><img src="docs/images/desktop.png" alt="Landing view" width="100%" /></a><br /><p align="center"><sub><b>Start</b>: upload resume &amp; target JD</sub></p></td>
    <td width="33.3%"><a href="docs/images/desktop-sample.png"><img src="docs/images/desktop-sample.png" alt="Sample resume" width="100%" /></a><br /><p align="center"><sub><b>Sample</b>: instant guided preview</sub></p></td>
    <td width="33.3%"><a href="docs/images/desktop-career.png"><img src="docs/images/desktop-career.png" alt="Career Suite" width="100%" /></a><br /><p align="center"><sub><b>Career Suite</b>: cover letters &amp; prep</sub></p></td>
  </tr>
</table>

<details>
<summary><b>Mobile layout</b></summary>
<br />
<p align="center"><img src="docs/images/mobile.png" alt="FolioPress mobile layout" width="280" /></p>
</details>

## Features

- **30 ATS-safe templates** across 6 categories with parity across live preview, Web Folio HTML, PDF, and DOCX.
- **Inline & YAML editing:** Edit directly on the US-Letter canvas or in YAML with font pairings, spacing presets, dark mode, and mobile header polish.
- **Ask Editor & live audit:** Conversational rewrites, 4-pillar scoring (Keywords, Impact, Action Verbs, ATS Structure), 6-second scan zones, and `pdfjs-dist` ATS X-Ray verification.
- **Zero-to-Draft & onboarding:** Guided first-run tour, Zero-to-Draft wizard, model settings drawer, and a helper browser extension (`extension/`).
- **Career Suite & tracker:** Tailored cover letters, interview prep, LinkedIn optimizer, executive brief, and a 4-stage Kanban job tracker persisted in IndexedDB/`localStorage`.
- **Exports:** `.pdf`, `.docx`, self-contained `.html`, JSON Resume `.json`, `.yaml`, and `.md`.

## Architecture

```text
frontend/                  React 19, Vite, TypeScript, Tailwind CSS v4
python-worker/             FastAPI AI pipeline, ReportLab PDF & python-docx exporters
backend-rs/                Rust (axum) API gateway and failover router
netlify/functions/         Serverless API adapter with offline fallback (30 templates)
extension/                 Browser helper content script
public/                    Prebuilt static bundle + Service Worker failover
```

## Local Setup

Copy `.env.example` to `.env` in `python-worker/` and set `LLM_PROVIDER` (`gemini` default, `openai`, or `openai_compatible`), `LLM_MODEL`, and your API key (`GEMINI_API_KEY` or `OPENAI_API_KEY`).

```powershell
# Python worker (port 8005)
cd python-worker && python -m venv .venv && .\.venv\Scripts\pip install -r requirements.txt pytest
.\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8005

# Frontend
cd frontend && npm install && npm run dev

# Optional Rust gateway
cd backend-rs && cargo run --bin gateway
```

**Tests:** Run `pytest -v` in `python-worker/`, `npm run build` in `frontend/`, and `cargo test` in `backend-rs/`. See [docs/API_PARITY.md](docs/API_PARITY.md) for API parity notes.
