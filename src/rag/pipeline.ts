import { RAG_CONFIG } from './config';
import { loadDocuments } from './knowledgeBase';
import { chunkDocuments } from './chunker';
import { buildCorpusStats, CorpusStats, tokenizeText } from './vectorizer';
import { retrieveChunks } from './retriever';
import { generateGroundedAnswer } from './generator';
import { RagChunk, RagDebugTrace, RagDocument, RagResponse } from './types';

/**
 * PUBLIC RAG PIPELINE ORCHESTRATOR — SATVIK
 * -----------------------------------------
 * TEMPORARY pipeline indexed from website data (`knowledgeBase.ts`).
 * Call `askSatvik(query)` from any UI component.
 * Call `resetRagIndex()` if documents change dynamically (e.g. after uploading a PDF).
 */

interface IndexCache {
  docs: RagDocument[];
  chunks: RagChunk[];
  stats: CorpusStats;
}

let cachedIndex: IndexCache | null = null;

function ensureIndex(): IndexCache {
  if (cachedIndex) return cachedIndex;

  const docs = loadDocuments();
  const chunks = chunkDocuments(docs, RAG_CONFIG.chunkSizeChars, RAG_CONFIG.chunkOverlapChars);
  const stats = buildCorpusStats(chunks.map((c) => c.tokens));

  cachedIndex = { docs, chunks, stats };
  return cachedIndex;
}

export function resetRagIndex(): void {
  cachedIndex = null;
}

export function getPipelineStats() {
  const index = ensureIndex();
  return {
    botName: RAG_CONFIG.botName,
    isTemporaryPipeline: RAG_CONFIG.isTemporaryPipeline,
    pipelineLabel: RAG_CONFIG.pipelineLabel,
    documentCount: index.docs.length,
    chunkCount: index.chunks.length,
    chunkSizeChars: RAG_CONFIG.chunkSizeChars,
    chunkOverlapChars: RAG_CONFIG.chunkOverlapChars,
    topK: RAG_CONFIG.topK,
    minScore: RAG_CONFIG.minScore,
  };
}

export function getIndexedChunks(): RagChunk[] {
  return ensureIndex().chunks;
}

export function askSatvik(
  rawQuery: string,
  options?: { topK?: number; minScore?: number }
): RagResponse {
  const start = performance.now();
  const index = ensureIndex();
  const query = rawQuery.trim();
  const topK = options?.topK ?? RAG_CONFIG.topK;
  const minScore = options?.minScore ?? RAG_CONFIG.minScore;

  // Handle pure greetings before thresholding
  if (/^(hi|hello|hey|namaste|good morning|good afternoon|good evening)\b[!.\s]*$/i.test(query)) {
    const durationMs = Number((performance.now() - start).toFixed(2));
    return {
      answer: `Hello! I'm ${RAG_CONFIG.botName}, the assistant for Satvik Textile. Ask me about our 4 weaving factories, loom specs, fabrics, quality control, or contact details.`,
      citations: [],
      followUpSuggestions: [
        'Compare all 4 factories',
        'Which unit weaves selvedge denim?',
        'What is your address & mobile number?',
      ],
      grounded: true,
      isTemporaryPipeline: true,
      debugTrace: {
        isTemporaryPipeline: true,
        sourceMode: 'website-temporary',
        rawQuery: query,
        normalizedTokens: tokenizeText(query),
        totalIndexedDocs: index.docs.length,
        totalIndexedChunks: index.chunks.length,
        topKRequested: topK,
        minScoreThreshold: minScore,
        durationMs,
        retrieved: [],
      },
    };
  }

  const { normalizedTokens, results } = retrieveChunks(
    query,
    index.chunks,
    index.stats,
    topK,
    minScore
  );

  const { answer, grounded, followUpSuggestions } = generateGroundedAnswer(
    query,
    normalizedTokens,
    results
  );

  const durationMs = Number((performance.now() - start).toFixed(2));

  const debugTrace: RagDebugTrace = {
    isTemporaryPipeline: true,
    sourceMode: 'website-temporary',
    rawQuery: query,
    normalizedTokens,
    totalIndexedDocs: index.docs.length,
    totalIndexedChunks: index.chunks.length,
    topKRequested: topK,
    minScoreThreshold: minScore,
    durationMs,
    retrieved: results.map((r) => ({
      chunkId: r.chunk.id,
      title: r.chunk.title,
      sourceLabel: r.chunk.sourceLabel,
      section: r.chunk.section,
      finalScore: r.scores.finalScore,
      bm25: r.scores.bm25,
      cosine: r.scores.cosine,
      titleBoost: r.scores.titleBoost,
      matchedTerms: r.scores.matchedTerms,
      preview: r.chunk.text.slice(0, 140) + (r.chunk.text.length > 140 ? '…' : ''),
    })),
  };

  if (RAG_CONFIG.debugMode) {
    console.groupCollapsed(`[Satvik TEMP RAG] "${query}" (${durationMs}ms)`);
    console.log(debugTrace);
    console.groupEnd();
  }

  return {
    answer,
    citations: results.map((r) => ({
      chunkId: r.chunk.id,
      title: r.chunk.title,
      sourceLabel: r.chunk.sourceLabel,
      section: r.chunk.section,
      score: r.scores.finalScore,
    })),
    followUpSuggestions,
    grounded,
    isTemporaryPipeline: true,
    debugTrace,
  };
}
