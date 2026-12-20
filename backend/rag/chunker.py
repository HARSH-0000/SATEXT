import re
from .types import RagChunk, RagDocument

STOP_WORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
    "in", "on", "at", "to", "for", "of", "by", "with", "from", "about",
    "into", "over", "after", "and", "or", "but", "if", "then", "than",
    "do", "does", "did", "can", "could", "will", "would", "should", "may",
    "have", "has", "had", "this", "that", "these", "those", "it", "its",
    "me", "my", "we", "our", "you", "your", "they", "their", "what", "which",
    "who", "whom", "how", "when", "where", "why", "please", "tell", "give",
    "show", "list", "need", "want", "know", "any", "all", "also", "very",
}

SYNONYM_MAP: dict[str, list[str]] = {
    "mobile": ["phone", "number", "contact", "call"],
    "phone": ["mobile", "number", "contact", "call"],
    "contact": ["phone", "mobile", "address", "ichalkaranji"],
    "address": ["location", "ichalkaranji", "kolhapur", "maharashtra"],
    "location": ["address", "ichalkaranji", "kolhapur", "maharashtra"],
    "where": ["address", "location", "ichalkaranji"],
    "denim": ["selvedge", "projectile", "indigo", "canvas"],
    "cotton": ["poplin", "oxford", "voile", "percale", "air-jet"],
    "synthetic": ["polyester", "nylon", "ripstop", "taffeta", "water-jet"],
    "polyester": ["synthetic", "water-jet", "taffeta", "ripstop"],
    "suiting": ["rapier", "twill", "herringbone", "jacquard", "wool"],
    "speed": ["rpm", "fastest", "output"],
    "fast": ["rpm", "fastest", "water-jet"],
    "price": ["quote", "rfq", "moq"],
    "buy": ["quote", "rfq", "order", "sample"],
    "order": ["rfq", "moq", "sample", "swatch", "lead"],
    "minimum": ["moq"],
    "certifications": ["iso", "oeko-tex", "gots", "grs", "zdhc"],
    "certificate": ["iso", "oeko-tex", "gots", "grs", "zdhc"],
    "factories": ["factory", "unit", "mill"],
    "qa": ["quality", "testing", "defect", "inspection"],
    "qc": ["quality", "testing", "defect", "inspection"],
}


def normalize_token(raw: str) -> str:
    t = raw.lower().strip()
    if len(t) > 5 and t.endswith("ing"):
        return t[:-3]
    if len(t) > 4 and t.endswith("ies"):
        return t[:-3] + "y"
    if len(t) > 4 and t.endswith("es"):
        return t[:-2]
    if len(t) > 3 and t.endswith("s") and not t.endswith("ss"):
        return t[:-1]
    return t


def tokenize_text(text: str) -> list[str]:
    expanded = re.sub(r"([a-zA-Z]+)-([a-zA-Z]+)", r"\1-\2 \1 \2", text.lower())
    raw_tokens = re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", expanded)
    out: list[str] = []
    for raw in raw_tokens:
        if raw in STOP_WORDS:
            continue
        norm = normalize_token(raw)
        if len(norm) > 1 or norm.isdigit():
            out.append(norm)
    return out


def expand_query_tokens(tokens: list[str]) -> list[str]:
    seen = set(tokens)
    for t in tokens:
        for syn in SYNONYM_MAP.get(t, []):
            seen.add(normalize_token(syn))
    return list(seen)


def _slice_with_overlap(text: str, max_len: int, overlap: int) -> list[str]:
    if len(text) <= max_len:
        return [text]
    chunks: list[str] = []
    start = 0
    while start < len(text):
        end = min(start + max_len, len(text))
        if end < len(text):
            sent = text.rfind(". ", start, end)
            if sent > start + int(max_len * 0.55):
                end = sent + 1
            else:
                space = text.rfind(" ", start, end)
                if space > start + int(max_len * 0.6):
                    end = space
        piece = text[start:end].strip()
        if piece:
            chunks.append(piece)
        if end >= len(text):
            break
        start = max(start + 1, end - overlap)
    return chunks


def chunk_documents(docs: list[RagDocument], chunk_size: int, overlap: int) -> list[RagChunk]:
    result: list[RagChunk] = []
    for doc in docs:
        cleaned = re.sub(r"\s+", " ", doc.content).strip()
        pieces = _slice_with_overlap(cleaned, chunk_size, overlap)
        keywords = [k.lower() for k in doc.keywords]
        for idx, piece in enumerate(pieces):
            full_for_index = f"{doc.title} {doc.section} {' '.join(keywords)} {piece}"
            result.append(
                RagChunk(
                    id=f"{doc.id}#c{idx}",
                    document_id=doc.id,
                    chunk_index=idx,
                    title=doc.title,
                    section=doc.section,
                    source_type=doc.source_type,
                    source_label=doc.source_label,
                    text=piece,
                    keywords=keywords,
                    metadata=doc.metadata,
                    tokens=tokenize_text(full_for_index),
                )
            )
    return result
