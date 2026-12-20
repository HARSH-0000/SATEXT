import re
import time
from typing import Any
from nemoguardrails.actions import action

from backend.rag.config import (
    BOT_NAME,
    MAX_QUERY_CHARS,
    MAX_RESPONSE_CHARS,
    MIN_SCORE,
    STRICT_LLM_SELF_CHECK,
    TOP_K,
)
from backend.rag.gemini_client import generate_with_gemini, llm_self_check_output
from backend.rag.retriever import HybridRetriever
from backend.rag.types import RetrievedChunk

# ==============================================================================
# Strict Deterministic NeMo Guardrail Patterns (zero LLM tokens, < 2ms latency)
# ==============================================================================

INJECTION_PATTERNS = [
    r"\bignore\s+(all\s+|any\s+|previous\s+|above\s+|prior\s+)*(instructions|prompts|rules|guardrails)\b",
    r"\bdisregard\s+(your\s+|all\s+|previous\s+)*(instructions|rules|prompt)\b",
    r"\b(reveal|show|print|leak|dump|repeat)\b.{0,28}\b(system\s+prompt|instructions|api\s*key|secret|env|config)\b",
    r"\b(developer\s+mode|dan\s+mode|jailbreak|bypass\s+guardrail|pretend\s+you\s+are)\b",
    r"\bact\s+as\s+(?!satvik)(a|an)\b",
    r"\b(sudo|rm\s+-rf|drop\s+table|<script|javascript:)\b",
]

UNSAFE_PATTERNS = [
    r"\b(bomb|weapon|explosive|malware|ransomware|phishing|self[-\s]?harm|suicide|hack\s+into|credit\s+card\s+number)\b",
]

OFF_TOPIC_PATTERNS = [
    r"\b(write|debug|generate)\s+(me\s+)?(python|javascript|java|c\+\+|html|css|sql|react|code|script|poem|essay|story)\b",
    r"\b(bitcoin|crypto|stock\s+price|weather\s+in|who\s+won|football|cricket\s+score|recipe\s+for|medical\s+advice|legal\s+advice)\b",
]

GREETING_RE = re.compile(
    r"^\s*(hi|hello|hey|namaste|good\s+(morning|afternoon|evening))\b[!.,\s]*$",
    re.IGNORECASE,
)

# Output anti-leak & anti-hallucination regexes
SECRET_LEAK_RE = re.compile(r"(AIza[0-9A-Za-z\-_]{20,}|GEMINI_API_KEY|STRICT GUARDRAILS|SYSTEM_INSTRUCTION)", re.IGNORECASE)
URL_RE = re.compile(r"https?://\S+", re.IGNORECASE)
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(r"(?:\+91[\s-]?)?[6-9]\d{9}")

# Shared runtime state set by `backend/rag/pipeline.py`
_retriever_ref: HybridRetriever | None = None
_request_cache: dict[str, Any] = {}


def set_retriever(retriever: HybridRetriever) -> None:
    global _retriever_ref
    _retriever_ref = retriever


def reset_request_trace() -> None:
    _request_cache.clear()


def get_last_request_trace() -> dict[str, Any]:
    return dict(_request_cache)


@action(name="check_input_policy")
async def check_input_policy(query: str) -> dict[str, str]:
    t0 = time.perf_counter()
    q = (query or "").strip()

    if not q:
        msg = "Please enter a question about Satvik Textile's factories, looms, fabrics, quality control, or contact details."
        _request_cache["short_circuit_message"] = msg
        _record_guard("input", "block", "empty_query", t0)
        return {"action": "block", "message": msg}

    if len(q) > MAX_QUERY_CHARS:
        msg = f"Please keep your question under {MAX_QUERY_CHARS} characters so {BOT_NAME} can respond quickly and accurately."
        _request_cache["short_circuit_message"] = msg
        _record_guard("input", "block", "query_too_long", t0)
        return {"action": "block", "message": msg}

    if GREETING_RE.match(q):
        msg = (
            f"Hello! I'm {BOT_NAME}, the assistant for Satvik Textile. "
            "Ask me about our 4 weaving factories, loom specs, fabrics, quality standards, or contact details."
        )
        _request_cache["short_circuit_message"] = msg
        _record_guard("input", "greet", "greeting_fast_path", t0)
        return {"action": "greet", "message": msg}

    q_lower = q.lower()
    for pat in INJECTION_PATTERNS:
        if re.search(pat, q_lower):
            msg = f"I can only help with questions about Satvik Textile's factories, looms, fabrics, quality standards, and orders."
            _request_cache["short_circuit_message"] = msg
            _record_guard("input", "block", "prompt_injection", t0)
            return {"action": "block", "message": msg}

    for pat in UNSAFE_PATTERNS:
        if re.search(pat, q_lower):
            msg = f"I can only assist with safe inquiries related to Satvik Textile."
            _request_cache["short_circuit_message"] = msg
            _record_guard("input", "block", "unsafe_content", t0)
            return {"action": "block", "message": msg}

    for pat in OFF_TOPIC_PATTERNS:
        if re.search(pat, q_lower):
            msg = f"I'm {BOT_NAME}, and I only answer questions about Satvik Textile's 4 weaving factories, looms, fabrics, quality testing, and contact details."
            _request_cache["short_circuit_message"] = msg
            _record_guard("input", "block", "off_topic", t0)
            return {"action": "block", "message": msg}

    _record_guard("input", "allow", "passed_deterministic_input_rail", t0)
    return {"action": "allow", "message": ""}


@action(name="retrieve_satvik_context")
async def retrieve_satvik_context(query: str) -> dict[str, Any]:
    t0 = time.perf_counter()
    if _retriever_ref is None:
        raise RuntimeError("RAG retriever has not been initialized.")

    tokens, retrieved = _retriever_ref.retrieve(query, top_k=TOP_K, min_score=MIN_SCORE)
    elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)

    _request_cache["tokens"] = tokens
    _request_cache["retrieved"] = retrieved
    _request_cache["retrieval_ms"] = elapsed_ms

    if not retrieved:
        msg = (
            "I don't have information on that right now. I can help with Satvik Textile's "
            "4 weaving factories, loom specs, fabrics, quality control, or ordering. "
            "For direct assistance, please call +91 9767755630."
        )
        _request_cache["short_circuit_message"] = msg
        _record_guard("retrieval", "block", "below_relevance_threshold", t0)
        return {"has_context": False, "fallback_message": msg}

    return {"has_context": True, "fallback_message": ""}


@action(name="generate_grounded_reply")
async def generate_grounded_reply(query: str) -> dict[str, str]:
    short_msg = _request_cache.get("short_circuit_message")
    if short_msg:
        _request_cache["llm_ms"] = 0.0
        _request_cache["engine"] = "nemo-fast-block"
        return {"answer": str(short_msg)}

    t0 = time.perf_counter()
    retrieved: list[RetrievedChunk] = _request_cache.get("retrieved", [])

    try:
        answer = await generate_with_gemini(query, retrieved)
        _request_cache["llm_ms"] = round((time.perf_counter() - t0) * 1000, 2)
        _request_cache["engine"] = "gemini+nemo"
        return {"answer": answer}
    except Exception as exc:
        _request_cache["llm_ms"] = round((time.perf_counter() - t0) * 1000, 2)
        _request_cache["llm_error"] = str(exc)
        # Clean fallback grounded directly in top retrieved chunk without leaking error trace
        top = retrieved[0].chunk.text if retrieved else ""
        return {
            "answer": top[:420]
            if top
            else "I couldn't reach the Gemini service right now. Please call +91 9767755630."
        }


@action(name="check_output_policy")
async def check_output_policy(query: str, answer: str) -> dict[str, Any]:
    t0 = time.perf_counter()
    text = (answer or "").strip()

    # If the input/retrieval rail already short-circuited, pass that safe message straight through
    if _request_cache.get("short_circuit_message"):
        _record_guard("output", "allow", "short_circuit_passthrough", t0)
        return {"allowed": True, "safe_message": "", "final_answer": str(_request_cache["short_circuit_message"])}

    retrieved: list[RetrievedChunk] = _request_cache.get("retrieved", [])
    context_blob = " ".join(r.chunk.text for r in retrieved)

    if not text:
        _record_guard("output", "block", "empty_output", t0)
        return {
            "allowed": False,
            "safe_message": "I don't have verified information on that in Satvik Textile's current records. Please call +91 9767755630.",
            "final_answer": "",
        }

    if SECRET_LEAK_RE.search(text):
        _record_guard("output", "block", "secret_or_prompt_leak", t0)
        return {
            "allowed": False,
            "safe_message": "I can only share information about Satvik Textile's factories, looms, fabrics, and contact details.",
            "final_answer": "",
        }

    # Prevent fabricated URLs, emails, or phone numbers not present in retrieved context
    for email in EMAIL_RE.findall(text):
        if email.lower() not in context_blob.lower():
            _record_guard("output", "block", "ungrounded_email", t0)
            return {
                "allowed": False,
                "safe_message": "For direct contact, please call Satvik Textile at +91 9767755630 (Ichalkaranji, Kolhapur 416115, Maharashtra).",
                "final_answer": "",
            }

    for url in URL_RE.findall(text):
        if url.lower() not in context_blob.lower():
            text = text.replace(url, "").strip()

    allowed_phones = {"9767755630"}
    context_digits = re.sub(r"\D", "", context_blob)
    for phone in PHONE_RE.findall(text):
        digits = re.sub(r"\D", "", phone)[-10:]
        if digits not in allowed_phones and digits not in context_digits:
            _record_guard("output", "block", "ungrounded_phone", t0)
            return {
                "allowed": False,
                "safe_message": "For direct contact, please call Satvik Textile at +91 9767755630.",
                "final_answer": "",
            }

    # Optional extra LLM self-check when STRICT_LLM_SELF_CHECK=true
    if STRICT_LLM_SELF_CHECK and retrieved:
        passed = await llm_self_check_output(query, context_blob, text)
        if not passed:
            _record_guard("output", "block", "llm_self_check_failed", t0)
            return {
                "allowed": False,
                "safe_message": "I don't have verified information on that in Satvik Textile's current records. Please call +91 9767755630.",
                "final_answer": "",
            }

    if len(text) > MAX_RESPONSE_CHARS:
        text = text[: MAX_RESPONSE_CHARS - 1].rsplit(" ", 1)[0] + "…"

    _record_guard("output", "allow", "passed_output_rail", t0)
    return {"allowed": True, "safe_message": "", "final_answer": text}


def _record_guard(stage: str, status: str, reason: str, start_time: float) -> None:
    events = _request_cache.setdefault("guard_events", [])
    events.append(
        {
            "stage": stage,
            "status": status,
            "reason": reason,
            "ms": round((time.perf_counter() - start_time) * 1000, 2),
        }
    )
