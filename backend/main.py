import os
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.rag.pipeline import get_service, reset_rag_index

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = (PROJECT_ROOT / "dist").resolve()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Warm up NeMo Guardrails + RAG index once at startup for zero cold-start latency
    get_service()
    yield


app = FastAPI(
    title="Satvik Textile — Gemini + NeMo Guardrails RAG API",
    version="1.0.0",
    lifespan=lifespan,
)

# Configurable origins for dev; same-origin production needs no cross-origin calls
_default_origins = "http://localhost:5173,http://127.0.0.1:5173"
_allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", _default_origins).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ChatRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=600)


@app.get("/api/health")
async def health():
    stats = get_service().get_stats()
    return {"status": "ok", **stats}


@app.get("/api/stats")
async def stats():
    return get_service().get_stats()


@app.post("/api/reindex")
async def reindex():
    return {"status": "reindexed", **reset_rag_index()}


@app.post("/api/chat")
async def chat(req: ChatRequest):
    return await get_service().ask(req.query)


# Serve compiled React SPA (dist/) in single-container production deployments
if DIST_DIR.is_dir():
    assets_dir = DIST_DIR / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    images_dir = DIST_DIR / "images"
    if images_dir.is_dir():
        app.mount("/images", StaticFiles(directory=str(images_dir)), name="images")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found")

        if full_path:
            candidate = (DIST_DIR / full_path).resolve()
            if str(candidate).startswith(str(DIST_DIR)) and candidate.is_file():
                return FileResponse(str(candidate))

        index_file = DIST_DIR / "index.html"
        if index_file.is_file():
            return FileResponse(str(index_file))
        raise HTTPException(status_code=404, detail="Frontend build not found")
