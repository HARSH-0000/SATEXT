# Satvik Textile — Low-Latency Gemini + NeMo Guardrails RAG Backend

> **TEMPORARY KNOWLEDGE BASE NOTICE:**
> `backend/rag/data/website_kb_temporary.json` is generated from the current website data.
> Once your official company **PDF documents** are ready, place them in `backend/rag/data/pdfs/` and switch `USE_PDF_DOCS = True` in `backend/rag/config.py`. Neither NeMo Guardrails nor the React chatbot needs to be rewritten.

## Latency Architecture (Why This Is Fast)

Naive NeMo Guardrails runs **4 sequential LLM calls** per chat turn (`input check` → `intent` → `generate` → `output check`) = ~3.5–6 seconds.

This backend runs **real NVIDIA NeMo Guardrails** (`LLMRails`, `config.yml`, `rails.co`, `actions.py`) engineered for **minimum latency**:

1. **Input Rail (`< 2 ms`, zero LLM tokens):** Deterministic prompt-injection, jailbreak, secret-exfiltration, toxic-content, and off-topic guard inside NeMo Colang flow.
2. **In-Memory Hybrid RAG Retrieval (`< 3 ms`):** BM25 + TF-IDF cosine + title/keyword boost over pre-indexed chunks. Hard relevance gate blocks unrelated queries instantly without calling Gemini.
3. **Single Async Gemini Call (`gemini-3.5-flash-lite`, `max_output_tokens=260`):** Uses the official `google-genai` async SDK (`client.aio.models.generate_content`) with strict system grounding instructions.
4. **Output Rail (`< 1 ms`, zero LLM tokens):** Verifies no leaked system prompt fragments, API keys, ungrounded phone numbers/URLs, or unsafe text.

*Optional:* Set `STRICT_LLM_SELF_CHECK=true` in `.env` to add an extra Gemini verification pass inside the NeMo output rail (higher strictness, higher latency).

## Folder Map

```
backend/
├── main.py                              # FastAPI server (/api/chat, /api/health, /api/stats)
├── requirements.txt
├── .env.example
├── guardrails/
│   ├── config.yml                       # NeMo Guardrails config
│   ├── rails.co                         # Colang strict input -> RAG -> Gemini -> output flows
│   └── actions.py                       # NeMo @action hooks (fast deterministic + async Gemini)
└── rag/
    ├── config.py                        # Central tunables (USE_PDF_DOCS, top_k, min_score, Gemini)
    ├── types.py                         # Dataclasses for documents, chunks, scores, traces
    ├── knowledge_base.py                # Temporary website JSON loader + pypdf PDF loader stub
    ├── chunker.py                       # Sentence-aware overlapping sliding-window chunker
    ├── retriever.py                     # Fast in-memory BM25 + TF-IDF cosine hybrid retriever
    ├── gemini_client.py                 # Low-latency async google-genai wrapper
    ├── pipeline.py                      # Public orchestrator calling NeMo LLMRails
    └── data/
        ├── website_kb_temporary.json    # TEMPORARY website KB
        └── pdfs/                        # Drop future company PDFs here
```

## Quick Start

```powershell
# 1. Activate venv (already created if setup ran)
.\backend\.venv\Scripts\Activate.ps1

# 2. Ensure GEMINI_API_KEY is set in your shell or backend/.env
#    (Your system environment variable is read automatically.)

# 3. Start FastAPI backend on port 8000
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Frontend (`http://localhost:5173`) proxies `/api/*` directly to `http://127.0.0.1:8000`.
If the backend is stopped, the **Satvik** chatbot automatically falls back to the local browser-side temporary RAG pipeline (`src/rag/`).
