import math
from collections import Counter
from .chunker import expand_query_tokens, tokenize_text
from .types import RagChunk, RetrievedChunk, ScoreBreakdown


class HybridRetriever:
    """In-memory BM25 + TF-IDF cosine + title/keyword boost retriever (< 3 ms per query)."""

    def __init__(self, chunks: list[RagChunk]) -> None:
        self.chunks = chunks
        self.doc_count = max(1, len(chunks))
        self.chunk_tfs: list[Counter[str]] = [Counter(c.tokens) for c in chunks]
        self.avg_len = sum(len(c.tokens) for c in chunks) / self.doc_count or 1.0

        df: Counter[str] = Counter()
        for tf in self.chunk_tfs:
            for term in tf.keys():
                df[term] += 1

        self.idf: dict[str, float] = {
            term: math.log(1.0 + (self.doc_count - freq + 0.5) / (freq + 0.5))
            for term, freq in df.items()
        }

    def retrieve(
        self, raw_query: str, top_k: int, min_score: float
    ) -> tuple[list[str], list[RetrievedChunk]]:
        base_tokens = tokenize_text(raw_query)
        expanded = expand_query_tokens(base_tokens)
        q_tf = Counter(expanded)
        unique_q = list(dict.fromkeys(expanded))

        scored: list[RetrievedChunk] = []
        for chunk, doc_tf in zip(self.chunks, self.chunk_tfs):
            bm25_raw = self._bm25(unique_q, doc_tf, len(chunk.tokens))
            cosine = self._cosine(q_tf, doc_tf)
            title_boost = self._title_boost(base_tokens, expanded, chunk)

            bm25 = min(1.0, bm25_raw / 8.0)
            final = round(bm25 * 0.45 + cosine * 0.35 + title_boost * 0.20, 3)

            if final < min_score:
                continue

            matched = [t for t in unique_q if t in doc_tf]
            scored.append(
                RetrievedChunk(
                    chunk=chunk,
                    scores=ScoreBreakdown(
                        bm25=round(bm25, 3),
                        cosine=round(cosine, 3),
                        title_boost=round(title_boost, 3),
                        final_score=final,
                        matched_terms=matched,
                    ),
                )
            )

        scored.sort(key=lambda r: r.scores.final_score, reverse=True)
        return expanded, scored[:top_k]

    def _bm25(self, terms: list[str], doc_tf: Counter[str], doc_len: int) -> float:
        k1 = 1.4
        b = 0.72
        score = 0.0
        for term in terms:
            tf = doc_tf.get(term, 0)
            if tf == 0:
                continue
            idf = self.idf.get(term, 0.5)
            denom = tf + k1 * (1.0 - b + b * (doc_len / self.avg_len))
            score += idf * ((tf * (k1 + 1.0)) / denom)
        return score

    def _cosine(self, q_tf: Counter[str], d_tf: Counter[str]) -> float:
        dot = 0.0
        q_norm = 0.0
        d_norm = 0.0

        for term, qf in q_tf.items():
            w = qf * self.idf.get(term, 0.4)
            q_norm += w * w
            df = d_tf.get(term, 0)
            if df > 0:
                dot += w * (df * self.idf.get(term, 0.4))

        for term, df in d_tf.items():
            w = df * self.idf.get(term, 0.4)
            d_norm += w * w

        if q_norm == 0.0 or d_norm == 0.0:
            return 0.0
        return dot / (math.sqrt(q_norm) * math.sqrt(d_norm))

    def _title_boost(self, base: list[str], expanded: list[str], chunk: RagChunk) -> float:
        if not base:
            return 0.0
        title_lower = chunk.title.lower()
        kw_set = set(chunk.keywords)
        hits = 0.0
        base_set = set(base)

        for term in base:
            if term in title_lower:
                hits += 1.0
            elif term in kw_set:
                hits += 0.65

        for term in expanded:
            if term not in base_set and (term in title_lower or term in kw_set):
                hits += 0.25

        return min(1.0, hits / max(2, len(base)))
