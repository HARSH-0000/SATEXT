# Deploying Satvik Textile (Single Docker Full-Stack)

This project ships as a **single Docker image** that builds the React + Vite frontend (`dist/`) and serves both the website and the **FastAPI + NVIDIA NeMo Guardrails + Gemini API** backend (`/api/*`) from one port — zero CORS configuration required.

> **Security:** `backend/.env` is excluded from both **Git** (`.gitignore`) and **Docker** (`.dockerignore`). Always set `GEMINI_API_KEY` as a secret environment variable in your host dashboard.

---

## Option A: Deploy on Render (Blueprint — Easiest)

1. Push this repository to **GitHub**.
2. Open [Render Dashboard](https://dashboard.render.com) → **New** → **Blueprint**.
3. Select your GitHub repository. Render detects `render.yaml` automatically.
4. When prompted, paste your **`GEMINI_API_KEY`**.
5. Click **Apply**. Render builds the Docker image, checks `/api/health`, and gives you a live HTTPS URL.

---

## Option B: Deploy on Railway

1. Push this repository to **GitHub**.
2. Open [Railway](https://railway.com) → **New Project** → **Deploy from GitHub repo**.
3. Railway detects `Dockerfile` + `railway.json` automatically.
4. Under **Variables**, add:
   - `GEMINI_API_KEY` = your key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `STRICT_LLM_SELF_CHECK` = `false`
5. Generate a public domain under **Settings → Networking**.

---

## Run Locally With Docker

```powershell
docker build -t satvik-textile .
docker run --rm -p 8000:8000 -e GEMINI_API_KEY="YOUR_KEY" satvik-textile
```

Open **http://localhost:8000** — serves both the full website and the **Satvik** chatbot.

---

## Switching to Company PDF Docs Later

1. Drop your PDFs into `backend/rag/data/pdfs/`.
2. Set `USE_PDF_DOCS = True` in `backend/rag/config.py`.
3. Commit and push — Render/Railway will automatically rebuild and index the PDFs.
