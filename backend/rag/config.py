from pathlib import Path
import os
from dotenv import load_dotenv

BACKEND_ROOT = Path(__file__).resolve().parent.parent
_env_file = BACKEND_ROOT / ".env"
_system_gemini_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or ""
load_dotenv(_env_file, override=True)

_env_gemini_key = (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or "").strip()
_PLACEHOLDER_KEYS = {"", "your_gemini_api_key_here"}
GEMINI_API_KEY: str = (
    _env_gemini_key if _env_gemini_key not in _PLACEHOLDER_KEYS else _system_gemini_key
)

BOT_NAME: str = "Satvik"
IS_TEMPORARY_PIPELINE: bool = True

# Flip to True once official company PDFs are dropped in backend/rag/data/pdfs/
USE_PDF_DOCS: bool = False

TEMP_KB_JSON_PATH: Path = Path(__file__).resolve().parent / "data" / "website_kb_temporary.json"
PDF_DIR_PATH: Path = Path(__file__).resolve().parent / "data" / "pdfs"

# Chunking parameters (tune upward for dense multi-page PDFs)
CHUNK_SIZE_CHARS: int = 560
CHUNK_OVERLAP_CHARS: int = 90

# Retrieval parameters
TOP_K: int = 4
MIN_SCORE: float = 0.22

# Gemini API low-latency settings
GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
GEMINI_MAX_OUTPUT_TOKENS: int = int(os.getenv("GEMINI_MAX_OUTPUT_TOKENS", "260"))
GEMINI_TEMPERATURE: float = float(os.getenv("GEMINI_TEMPERATURE", "0.1"))
GEMINI_THINKING_BUDGET: int = int(os.getenv("GEMINI_THINKING_BUDGET", "0"))

# Strict guardrails mode:
# False (default): <2ms deterministic NeMo input/output rails + single Gemini call (~400-900ms total)
# True: adds an extra LLM verification call inside NeMo output rail (higher latency)
STRICT_LLM_SELF_CHECK: bool = os.getenv("STRICT_LLM_SELF_CHECK", "false").lower() == "true"

# Fast guardrail safety bounds
MAX_QUERY_CHARS: int = 500
MAX_RESPONSE_CHARS: int = 1200
