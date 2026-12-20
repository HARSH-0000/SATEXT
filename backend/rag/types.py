from dataclasses import dataclass, field
from typing import Any


@dataclass
class RagDocument:
    id: str
    title: str
    section: str
    source_type: str  # "website-temporary" | "pdf-doc"
    source_label: str
    content: str
    keywords: list[str] = field(default_factory=list)
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass
class RagChunk:
    id: str
    document_id: str
    chunk_index: int
    title: str
    section: str
    source_type: str
    source_label: str
    text: str
    keywords: list[str]
    metadata: dict[str, Any]
    tokens: list[str]


@dataclass
class ScoreBreakdown:
    bm25: float
    cosine: float
    title_boost: float
    final_score: float
    matched_terms: list[str]


@dataclass
class RetrievedChunk:
    chunk: RagChunk
    scores: ScoreBreakdown
