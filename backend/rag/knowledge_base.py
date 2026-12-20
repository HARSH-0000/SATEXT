import json
from pypdf import PdfReader
from .config import PDF_DIR_PATH, TEMP_KB_JSON_PATH, USE_PDF_DOCS
from .types import RagDocument

"""
TEMPORARY KNOWLEDGE BASE LOADER
--------------------------------
By default (`USE_PDF_DOCS = False`), loads `data/website_kb_temporary.json`
generated from the website's current data (`src/data/siteConfig.ts` & `millData.ts`).

When official company PDFs are ready:
  1. Place PDF files into `backend/rag/data/pdfs/`.
  2. Set `USE_PDF_DOCS = True` in `backend/rag/config.py`.
  3. Restart the backend (or call `reset_rag_index()`).
"""


def load_documents() -> list[RagDocument]:
    if USE_PDF_DOCS:
        pdf_docs = load_pdf_documents()
        if pdf_docs:
            return pdf_docs
    return load_temporary_website_documents()


def load_temporary_website_documents() -> list[RagDocument]:
    if not TEMP_KB_JSON_PATH.exists():
        raise FileNotFoundError(
            f"Temporary KB not found at {TEMP_KB_JSON_PATH}. Run `node backend/export_temp_kb.mjs`."
        )
    raw = json.loads(TEMP_KB_JSON_PATH.read_text(encoding="utf-8"))
    return [
        RagDocument(
            id=item["id"],
            title=item["title"],
            section=item["section"],
            source_type=item.get("sourceType", "website-temporary"),
            source_label=item["sourceLabel"],
            content=item["content"],
            keywords=item.get("keywords", []),
            metadata=item.get("metadata", {}),
        )
        for item in raw
    ]


def load_pdf_documents() -> list[RagDocument]:
    """Reads every PDF in `backend/rag/data/pdfs/`, one RagDocument per page."""
    PDF_DIR_PATH.mkdir(parents=True, exist_ok=True)
    docs: list[RagDocument] = []

    for pdf_path in sorted(PDF_DIR_PATH.glob("*.pdf")):
        reader = PdfReader(str(pdf_path))
        for page_num, page in enumerate(reader.pages, start=1):
            text = (page.extract_text() or "").strip()
            if not text:
                continue
            docs.append(
                RagDocument(
                    id=f"{pdf_path.stem}-p{page_num}",
                    title=f"{pdf_path.stem} — Page {page_num}",
                    section="Company PDF",
                    source_type="pdf-doc",
                    source_label=f"{pdf_path.name} (p. {page_num})",
                    content=text,
                    keywords=[pdf_path.stem.lower().replace("-", " ").replace("_", " ")],
                    metadata={"file": pdf_path.name, "page": page_num},
                )
            )
    return docs
