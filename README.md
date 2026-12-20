# Satvik Textile

Dynamic full-stack B2B website for **Satvik Textile** (Ichalkaranji, Kolhapur 416115, Maharashtra) showcasing four specialized weaving factories, interactive loom engineering, a searchable fabric swatch catalog, live theme switching, and **Satvik** — a strictly guarded AI assistant powered by **Google Gemini (`gemini-3.5-flash-lite`)** and **NVIDIA NeMo Guardrails**.

---

## Features

- **4-Factory & Loom Showcase** — Interactive switching across **Unit 01 · Air-Jet** (cotton & shirting), **Unit 02 · Rapier** (twill, jacquard & suiting), **Unit 03 · Water-Jet** (polyester & technical synthetics), and **Unit 04 · Projectile & Shuttle** (heavy selvedge denim & canvas).
- **Dynamic UI & Animations** — Full-bleed parallax hero, real-time interactive HTML5 Canvas warp-and-weft thread simulation (`WeaveCanvas.tsx`), 3D spring-tilt cards with cursor spotlights (`TiltCard.tsx`), and kinetic marquee ticker.
- **4 Live Switchable Themes** — Floating **Theme Studio** (`Obsidian Molten`, `Arctic Cobalt`, `Emerald Titanium`, `Raw Chrome Acid`) persisted in `localStorage`.
- **Mill Operations & Loom Physics** — Interactive efficiency waveform, shift toggles, clickable floor bay map, and a speed-adjustable (`0.5x / 1x / 2x`) animated weft-insertion simulator (Shedding → Picking → Beat-Up).
- **Fabric Swatch Library & RFQ Drawer** — Filter by unit, weave, or Max GSM; inspect technical spec sheets; add specimens to a slide-over RFQ/swatch bag with live roll & lead-time estimates.
- **Satvik AI Assistant (Low-Latency RAG + Guardrails)**
  - Real **NVIDIA NeMo Guardrails** (`Colang 1.0`) input/output rails blocking prompt injection, unsafe content, off-topic queries, secret leaks, and ungrounded contacts in milliseconds with zero wasted LLM tokens.
  - Hybrid in-memory retrieval (**BM25 + TF-IDF cosine + title/keyword boost**) feeding a single async **Google Gemini (`gemini-3.5-flash-lite`)** call.
  - Clean user-facing chat UI with zero debug clutter and automatic local fallback (`src/rag/`) if the backend is offline.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 3, Framer Motion, Lucide Icons |
| Backend | Python 3.12, FastAPI, Uvicorn |
| AI / Guardrails | Google Gemini (`google-genai`), NVIDIA NeMo Guardrails (`nemoguardrails 0.25`) |
| RAG Storage | Temporary JSON exported from website data (PDF-ready via `pypdf`) |
| Deployment | Multi-stage Docker (`Dockerfile`), Render (`render.yaml`), Railway (`railway.json`) |

---

## Project Structure

```text
.
├── src/
│   ├── components/         # Hero, FactoryExplorer, Telemetry, LoomMechanics, Catalog, QA, RFQ, ThemeSwitcher, SatvikChatbot
│   ├── data/               # siteConfig.ts (brand/contact), millData.ts (factories/swatches), themes.ts
│   └── rag/                # Modular temporary browser-side fallback RAG pipeline (README inside)
├── public/images/          # Bespoke mill and macro fabric swatch photography
├── backend/
│   ├── main.py             # FastAPI server (/api/* + production SPA static serving)
│   ├── .env.example        # Environment variable template (copy to backend/.env)
│   ├── guardrails/         # NeMo Guardrails (config.yml, rails.co, actions.py)
│   └── rag/                # Modular Python RAG pipeline (PDF-ready via backend/rag/data/pdfs/)
├── Dockerfile              # Full-stack single-container build
├── render.yaml             # Render Blueprint config
├── railway.json            # Railway deploy config
└── DEPLOYMENT.md           # Step-by-step cloud & local Docker deployment guide
```

---

## Local Development

### 1. Frontend (Vite)

```powershell
npm install
npm run dev
```

Open **http://localhost:5173** (Vite proxies `/api/*` to `http://127.0.0.1:8000`).

### 2. Backend (FastAPI + Gemini + NeMo Guardrails)

```powershell
python -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
copy backend\.env.example backend\.env
```

Edit `backend/.env` and add your Gemini API key:

```env
GEMINI_API_KEY=your_real_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
STRICT_LLM_SELF_CHECK=false
```

Start the backend server:

```powershell
backend\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

> **Security:** Keep `GEMINI_API_KEY` only in `backend/.env` or your host's secret environment variables. Never commit `.env` or place the key in a `VITE_*` variable.

---

## Customization & Switching to Company PDFs

- **Brand & contact details:** [src/data/siteConfig.ts](src/data/siteConfig.ts)
- **Factories, looms & fabric specs:** [src/data/millData.ts](src/data/millData.ts)
- **Replace temporary website KB with official PDFs:**
  1. Place PDF files inside `backend/rag/data/pdfs/`.
  2. Set `USE_PDF_DOCS = True` in `backend/rag/config.py`.
  3. Restart the backend (or send `POST /api/reindex`).

If you change website data while still using the temporary KB, regenerate it with:

```powershell
node backend/export_temp_kb.mjs
```

---

## Deployment

This repo ships ready for **single-container Docker deployment** on **Render** or **Railway** (zero CORS, one URL, one secret env var). See [DEPLOYMENT.md](DEPLOYMENT.md) for full instructions.

```powershell
# Local Docker test
docker build -t satvik-textile .
docker run --rm -p 8000:8000 -e GEMINI_API_KEY="YOUR_KEY" satvik-textile
```

---

## Contact

**Satvik Textile**  
Ichalkaranji, Kolhapur 416115, Maharashtra  
Phone: **+91 9767755630**
