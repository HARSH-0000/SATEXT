/**
 * Shared TypeScript contracts for the Satvik TEMPORARY RAG pipeline.
 * Keep these interfaces stable when migrating from website content to PDF documents
 * so `SatvikChatbot.tsx` continues working without UI changes.
 */

export type RagSourceType = 'website-temporary' | 'pdf-doc';

export interface RagDocument {
  id: string;
  title: string;
  section: string;
  sourceType: RagSourceType;
  /** Human-readable label shown in chat citations (e.g. "Unit 01 · Air-Jet Mill" or "brochure.pdf p.3") */
  sourceLabel: string;
  content: string;
  keywords?: string[];
  /** Optional structured metadata for filtering/debugging later (e.g. pageNumber for PDFs) */
  metadata?: Record<string, string | number>;
}

export interface RagChunk {
  id: string;
  documentId: string;
  chunkIndex: number;
  title: string;
  section: string;
  sourceType: RagSourceType;
  sourceLabel: string;
  text: string;
  keywords: string[];
  metadata?: Record<string, string | number>;
  /** Precomputed lowercase token list used by the temporary local retriever */
  tokens: string[];
}

export interface ScoreBreakdown {
  bm25: number;
  cosine: number;
  titleBoost: number;
  finalScore: number;
  matchedTerms: string[];
}

export interface RetrievedChunk {
  chunk: RagChunk;
  scores: ScoreBreakdown;
}

export interface RagDebugTrace {
  isTemporaryPipeline: true;
  sourceMode: 'website-temporary' | 'pdf-doc';
  rawQuery: string;
  normalizedTokens: string[];
  totalIndexedDocs: number;
  totalIndexedChunks: number;
  topKRequested: number;
  minScoreThreshold: number;
  durationMs: number;
  retrievalMs?: number;
  llmMs?: number;
  guardEvents?: Array<{
    stage: string;
    status: string;
    reason: string;
    ms: number;
  }>;
  retrieved: Array<{
    chunkId: string;
    title: string;
    sourceLabel: string;
    section: string;
    finalScore: number;
    bm25: number;
    cosine: number;
    titleBoost: number;
    matchedTerms: string[];
    preview: string;
  }>;
}

export interface RagResponse {
  answer: string;
  citations: Array<{
    chunkId: string;
    title: string;
    sourceLabel: string;
    section: string;
    score: number;
  }>;
  followUpSuggestions: string[];
  grounded: boolean;
  isTemporaryPipeline: true;
  debugTrace: RagDebugTrace;
}

export interface RagPipelineConfig {
  botName: string;
  isTemporaryPipeline: true;
  pipelineLabel: string;
  chunkSizeChars: number;
  chunkOverlapChars: number;
  topK: number;
  minScore: number;
  debugMode: boolean;
}
