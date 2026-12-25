# FolioPress API Parity Matrix

Reference matrix comparing all HTTP endpoints across the three runtimes.

| Endpoint | Netlify (`api.mjs`) | Python (`main.py`) | Rust (`server_app.rs`) | Status |
| :--- | :---: | :---: | :---: | :--- |
| `GET /api/health` | Yes | Yes | Yes | Parity |
| `GET /api/failover-status` | Yes | No | Gateway only | Netlify + Gateway |
| `POST /api/parse-file` | Yes | Yes | Yes | Parity |
| `POST /api/analyze` | Yes | Yes | Yes | Parity |
| `POST /api/tailor` | Yes | Yes | Yes | Parity |
| `POST /api/chat-edit` | Yes | Yes | Yes | Parity |
| `POST /api/export/pdf` | Yes | Yes | Yes | Parity |
| `POST /api/export/docx` | Yes | Yes | Yes | Parity |
| `POST /api/cover-letter` | Yes | Yes | No | Missing in Rust server |
| `POST /api/interview-prep` | Yes | Yes | No | Missing in Rust server |
| `POST /api/linkedin-optimize` | Yes | Yes | No | Missing in Rust server |
| `POST /api/rewrite-bullet` | Yes | Yes | No | Missing in Rust server |
| `POST /api/rewrite-summary` | Yes | Yes | No | Missing in Rust server |
| `POST /api/executive-brief` | Yes | Yes | No | Missing in Rust server |
| `POST /api/fetch-job-url` | Yes | No | No | Netlify only |
| `POST /api/translate-resume` | Yes | No | No | Netlify only |
| `POST /api/interview-feedback` | Yes | No | No | Netlify only |
| `POST /api/outreach-email` | Yes | No | No | Netlify only |
| `POST /api/skill-gap-projects` | Yes | No | No | Netlify only |
