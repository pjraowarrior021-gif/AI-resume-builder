# AI Resume Agent

Full-stack AI Resume Tailoring & Builder Studio with a 4-stage truthful ATS pipeline.

## Quick Start

1. Copy `.env.example` to `.env` and add your `GEMINI_API_KEY` or `OPENAI_API_KEY`:
   ```powershell
   Copy-Item .env.example .env
   ```

2. Start the FastAPI backend:
   ```powershell
   cd backend
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
   ```

3. Start the Vite frontend:
   ```powershell
   cd frontend
   npm run dev
   ```

4. Open `http://localhost:5173`.
