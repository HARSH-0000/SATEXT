# =============================================================================
# Satvik Textile — Full-Stack Production Dockerfile
# Stage 1 builds the React + Vite frontend (`dist/`)
# Stage 2 runs FastAPI + NVIDIA NeMo Guardrails + Gemini API serving both
# `/api/*` and the compiled SPA from a single container (zero CORS needed).
# =============================================================================

# --- Stage 1: Build Frontend ---
FROM node:22-slim AS frontend-builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html tsconfig.json vite.config.ts tailwind.config.js postcss.config.js ./
COPY public ./public
COPY src ./src

RUN npm run build

# --- Stage 2: Production Backend + Static SPA ---
FROM python:3.12-slim AS runtime
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PORT=8000

COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --upgrade pip && pip install -r backend/requirements.txt

# Copy backend code explicitly (never copy .env or .venv)
COPY backend/__init__.py ./backend/__init__.py
COPY backend/main.py ./backend/main.py
COPY backend/guardrails ./backend/guardrails
COPY backend/rag ./backend/rag

# Copy compiled frontend from Stage 1
COPY --from=frontend-builder /app/dist ./dist

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD python -c "import os, urllib.request; port=os.getenv('PORT','8000'); urllib.request.urlopen(f'http://127.0.0.1:{port}/api/health', timeout=4)" || exit 1

CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
