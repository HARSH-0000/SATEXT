import time
from pathlib import Path
from typing import Any
from nemoguardrails import LLMRails, RailsConfig
from nemoguardrails.actions.actions import ActionResult

from backend.guardrails.actions import (
    check_input_policy,
    check_output_policy,
    generate_grounded_reply,
    get_last_request_trace,
    reset_request_trace,
    retrieve_satvik_context,
    set_retriever,
)
from .chunker import chunk_documents
from .config import (
    BOT_NAME,
    CHUNK_OVERLAP_CHARS,
    CHUNK_SIZE_CHARS,
    GEMINI_API_KEY,
    GEMINI_MODEL,
    GEMINI_THINKING_BUDGET,
    IS_TEMPORARY_PIPELINE,
    MIN_SCORE,
    STRICT_LLM_SELF_CHECK,
    TOP_K,
    USE_PDF_DOCS,
)
from .knowledge_base import load_documents
from .retriever import HybridRetriever
from .types import RagChunk, RagDocument, RetrievedChunk

GUARDRAILS_DIR = Path(__file__).resolve().parent.parent / "guardrails"


class SatvikRagService:
    """Singleton orchestrator running NeMo Guardrails + Hybrid RAG + Gemini Flash."""

    def __init__(self) -> None:
        self.docs: list[RagDocument] = []
        self.chunks: list[RagChunk] = []
        self.retriever: HybridRetriever | None = None
        self.rails: LLMRails | None = None
        self.initialize()

    def initialize(self) -> None:
        self.docs = load_documents()
        self.chunks = chunk_documents(self.docs, CHUNK_SIZE_CHARS, CHUNK_OVERLAP_CHARS)
        self.retriever = HybridRetriever(self.chunks)
        set_retriever(self.retriever)

        config = RailsConfig.from_path(str(GUARDRAILS_DIR))
        self.rails = LLMRails(config)
        self.rails.register_action(check_input_policy, name="check_input_policy")
        self.rails.register_action(retrieve_satvik_context, name="retrieve_satvik_context")
        self.rails.register_action(generate_grounded_reply, name="generate_grounded_reply")
        self.rails.register_action(check_output_policy, name="check_output_policy")

        # Short-circuit NeMo's default multi-LLM intent/dialog loop so every allowed
        # turn makes EXACTLY ONE Gemini API call (lowest possible latency).
        async def fast_user_intent(events: list[dict] | None = None, context: dict | None = None):
            return ActionResult(events=[{"type": "UserIntent", "intent": "satvik_query"}])

        async def fast_next_step(events: list[dict] | None = None, context: dict | None = None):
            return ActionResult(events=[{"type": "BotIntent", "intent": "answer_from_satvik_rag"}])

        async def fast_bot_message(context: dict | None = None):
            ctx = context or {}
            trace_now = get_last_request_trace()
            short_msg = trace_now.get("short_circuit_message")
            if short_msg:
                return ActionResult(events=[{"type": "BotMessage", "text": str(short_msg)}])
            for key in ("blocked_msg", "greet_msg", "fallback_msg"):
                if ctx.get(key):
                    return ActionResult(events=[{"type": "BotMessage", "text": str(ctx[key])}])

            query = str(ctx.get("user_message") or ctx.get("last_user_message") or "")
            gen = await generate_grounded_reply(query=query)
            return ActionResult(events=[{"type": "BotMessage", "text": gen["answer"]}])

        self.rails.register_action(fast_user_intent, name="generate_user_intent")
        self.rails.register_action(fast_next_step, name="generate_next_steps")
        self.rails.register_action(fast_bot_message, name="generate_bot_message")

    def get_stats(self) -> dict[str, Any]:
        return {
            "botName": BOT_NAME,
            "isTemporaryPipeline": IS_TEMPORARY_PIPELINE,
            "sourceMode": "pdf-doc" if USE_PDF_DOCS else "website-temporary",
            "engine": "gemini+nemo",
            "model": GEMINI_MODEL,
            "thinkingBudget": GEMINI_THINKING_BUDGET,
            "strictLlmSelfCheck": STRICT_LLM_SELF_CHECK,
            "geminiKeyConfigured": bool(GEMINI_API_KEY),
            "documentCount": len(self.docs),
            "chunkCount": len(self.chunks),
            "chunkSizeChars": CHUNK_SIZE_CHARS,
            "chunkOverlapChars": CHUNK_OVERLAP_CHARS,
            "topK": TOP_K,
            "minScore": MIN_SCORE,
        }

    async def ask(self, query: str) -> dict[str, Any]:
        if self.rails is None:
            self.initialize()

        reset_request_trace()
        t0 = time.perf_counter()

        result = await self.rails.generate_async(
            messages=[{"role": "user", "content": query}]
        )
        total_ms = round((time.perf_counter() - t0) * 1000, 2)

        answer = result.get("content", "") if isinstance(result, dict) else str(result)
        trace_data = get_last_request_trace()
        retrieved: list[RetrievedChunk] = trace_data.get("retrieved", [])
        guard_events: list[dict[str, Any]] = trace_data.get("guard_events", [])

        blocked = any(ev.get("status") == "block" for ev in guard_events)
        block_reason = next(
            (ev.get("reason") for ev in guard_events if ev.get("status") == "block"),
            None,
        )

        citations = [
            {
                "chunkId": r.chunk.id,
                "title": r.chunk.title,
                "sourceLabel": r.chunk.source_label,
                "section": r.chunk.section,
                "score": r.scores.final_score,
            }
            for r in retrieved
        ]

        return {
            "answer": answer,
            "citations": citations,
            "followUpSuggestions": _suggest_followups(retrieved, blocked),
            "grounded": not blocked,
            "guardrailStatus": "BLOCKED" if blocked else "ALLOWED",
            "guardrailReason": block_reason,
            "engine": trace_data.get("engine", "nemo-fast-rail"),
            "model": GEMINI_MODEL,
            "isTemporaryPipeline": IS_TEMPORARY_PIPELINE,
            "debugTrace": {
                "isTemporaryPipeline": IS_TEMPORARY_PIPELINE,
                "sourceMode": "pdf-doc" if USE_PDF_DOCS else "website-temporary",
                "rawQuery": query,
                "normalizedTokens": trace_data.get("tokens", []),
                "totalIndexedDocs": len(self.docs),
                "totalIndexedChunks": len(self.chunks),
                "topKRequested": TOP_K,
                "minScoreThreshold": MIN_SCORE,
                "durationMs": total_ms,
                "retrievalMs": trace_data.get("retrieval_ms", 0),
                "llmMs": trace_data.get("llm_ms", 0),
                "guardEvents": guard_events,
                "retrieved": [
                    {
                        "chunkId": r.chunk.id,
                        "title": r.chunk.title,
                        "sourceLabel": r.chunk.source_label,
                        "section": r.chunk.section,
                        "finalScore": r.scores.final_score,
                        "bm25": r.scores.bm25,
                        "cosine": r.scores.cosine,
                        "titleBoost": r.scores.title_boost,
                        "matchedTerms": r.scores.matched_terms,
                        "preview": r.chunk.text[:140] + ("…" if len(r.chunk.text) > 140 else ""),
                    }
                    for r in retrieved
                ],
            },
        }


def _suggest_followups(retrieved: list[RetrievedChunk], blocked: bool) -> list[str]:
    if blocked or not retrieved:
        return [
            "Compare all 4 factories",
            "Which unit weaves selvedge denim?",
            "What is your address & phone?",
        ]
    section = retrieved[0].chunk.section
    if section == "Contact":
        return ["How do I request swatches?", "Compare all 4 factories"]
    if section == "Fabric Library":
        return ["What is the MOQ & lead time?", "How do you test fabric quality?"]
    if section == "Quality Lab":
        return ["Which certifications do you hold?", "Show Unit 01 Air-Jet specs"]
    return ["What is your address & phone?", "Show heavy denim specs", "Explain 4-stage QA"]


_service: SatvikRagService | None = None


def get_service() -> SatvikRagService:
    global _service
    if _service is None:
        _service = SatvikRagService()
    return _service


def reset_rag_index() -> dict[str, Any]:
    global _service
    _service = SatvikRagService()
    return _service.get_stats()
