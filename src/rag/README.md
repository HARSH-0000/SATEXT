# Satvik RAG Pipeline (`src/rag/`)

> **TEMPORARY PIPELINE NOTICE:**
> This folder implements a **temporary, local, zero-API-key RAG pipeline** indexed directly from the current website data (`siteConfig.ts` and `millData.ts`).
> When the official company **PDF documents** are ready, you only need to swap **the data loader (`knowledgeBase.ts`)** and optionally upgrade **the vectorizer (`vectorizer.ts`)** and **the generator (`generator.ts`)** — the chatbot UI (`src/components/SatvikChatbot.tsx`) does **not** need to change.

## File-by-File Architecture

| File | Responsibility | Change when moving to PDF? |
| --- | --- | --- |
| `config.ts` | Bot name, chunk size, overlap, Top-K, minimum score threshold, debug flag | Tune values if needed |
| `types.ts` | TypeScript contracts for documents, chunks, scores, traces, and responses | No |
| `knowledgeBase.ts` | **TEMPORARY** source documents built from website content | **YES — replace with PDF extractor output** |
| `chunker.ts` | Cleans text and splits documents into overlapping chunks with metadata | Optional (tune size/overlap for PDF pages) |
| `vectorizer.ts` | Tokenizer, stopword filter, light stemmer, and term-frequency statistics | Optional (swap for OpenAI / Gemini / local embeddings) |
| `retriever.ts` | Hybrid BM25 + cosine + title/entity-boost scorer returning Top-K chunks | Optional (swap for vector DB search) |
| `generator.ts` | Strictly grounded answer builder with citations (no hallucination fallback) | Optional (swap for an LLM API prompt over retrieved chunks) |
| `pipeline.ts` | Public entry point: `askSatvik()`, `getPipelineStats()`, `getIndexedChunks()` | Usually no |

## How to Swap In PDF Documents Later

1. **Extract PDF text** (either offline in Node using `pdf-parse` / Python `pypdf` into a JSON file, or in the browser using `pdfjs-dist`).
2. **Convert each PDF page/section into a `RagDocument`**:
   ```ts
   {
     id: 'company-brochure-p1',
     title: 'Company Brochure — Page 1',
     section: 'Factory Overview',
     sourceType: 'pdf-doc',
     sourceLabel: 'satvik-brochure.pdf (p. 1)',
     content: extractedPageText,
     keywords: ['satvik', 'ichalkaranji'],
   }
   ```
3. **Update `loadDocuments()` in `knowledgeBase.ts`** to return those PDF documents instead of `loadTemporaryWebsiteDocuments()`.
4. *(Optional)* Replace `retriever.ts` with vector embeddings + a backend endpoint and replace `generator.ts` with your preferred LLM call using the exact `RetrievedChunk[]` array passed into it.

## Debugging

- Click the **Inspect RAG Trace** toggle under any Satvik reply in the chat UI to view:
  - Normalized query tokens
  - Exact retrieved chunks & source labels
  - Score breakdown (`bm25`, `cosine`, `titleBoost`, `finalScore`)
  - Pipeline latency in milliseconds
- Set `debugMode: true` in `config.ts` to also print structured retrieval logs in browser DevTools.
