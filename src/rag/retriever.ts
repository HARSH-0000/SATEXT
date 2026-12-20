import { RagChunk, RetrievedChunk } from './types';
import { CorpusStats, expandQueryTokens, termFrequencyMap, tokenizeText } from './vectorizer';

/**
 * Hybrid local retriever combining:
 *   1. BM25 lexical relevance score
 *   2. Weighted TF-IDF cosine similarity
 *   3. Title / section / keyword boost for sharp entity matching
 *
 * Swap this module for vector DB similarity search (Pinecone / pgvector / Qdrant)
 * when moving to embedded PDF company documents.
 */
export function retrieveChunks(
  rawQuery: string,
  chunks: RagChunk[],
  stats: CorpusStats,
  topK: number,
  minScore: number
): { normalizedTokens: string[]; results: RetrievedChunk[] } {
  const baseTokens = tokenizeText(rawQuery);
  const expandedTokens = expandQueryTokens(baseTokens);
  const queryTf = termFrequencyMap(expandedTokens);

  const scored: RetrievedChunk[] = chunks.map((chunk) => {
    const chunkTf = termFrequencyMap(chunk.tokens);
    const bm25Raw = computeBm25(expandedTokens, chunkTf, chunk.tokens.length, stats);
    const cosine = computeTfIdfCosine(queryTf, chunkTf, stats.idf);
    const titleBoost = computeTitleKeywordBoost(baseTokens, expandedTokens, chunk);

    // Normalize BM25 smoothly into ~0..1 range
    const bm25 = Math.min(1, bm25Raw / 8);
    const finalScore = Number((bm25 * 0.45 + cosine * 0.35 + titleBoost * 0.2).toFixed(3));

    const matchedTerms = Array.from(new Set(expandedTokens.filter((t) => chunkTf.has(t))));

    return {
      chunk,
      scores: {
        bm25: Number(bm25.toFixed(3)),
        cosine: Number(cosine.toFixed(3)),
        titleBoost: Number(titleBoost.toFixed(3)),
        finalScore,
        matchedTerms,
      },
    };
  });

  const results = scored
    .filter((item) => item.scores.finalScore >= minScore)
    .sort((a, b) => b.scores.finalScore - a.scores.finalScore)
    .slice(0, topK);

  return { normalizedTokens: expandedTokens, results };
}

function computeBm25(
  queryTerms: string[],
  chunkTf: Map<string, number>,
  chunkLen: number,
  stats: CorpusStats
): number {
  const k1 = 1.4;
  const b = 0.72;
  let score = 0;

  for (const term of new Set(queryTerms)) {
    const tf = chunkTf.get(term) ?? 0;
    if (tf === 0) continue;
    const idf = stats.idf.get(term) ?? 0.5;
    const denom = tf + k1 * (1 - b + (b * chunkLen) / stats.avgChunkLen);
    score += idf * ((tf * (k1 + 1)) / denom);
  }

  return score;
}

function computeTfIdfCosine(
  queryTf: Map<string, number>,
  docTf: Map<string, number>,
  idf: Map<string, number>
): number {
  let dot = 0;
  let qNorm = 0;
  let dNorm = 0;

  for (const [term, qFreq] of queryTf.entries()) {
    const w = qFreq * (idf.get(term) ?? 0.4);
    qNorm += w * w;
    const dFreq = docTf.get(term) ?? 0;
    if (dFreq > 0) {
      dot += w * (dFreq * (idf.get(term) ?? 0.4));
    }
  }

  for (const [term, dFreq] of docTf.entries()) {
    const w = dFreq * (idf.get(term) ?? 0.4);
    dNorm += w * w;
  }

  if (qNorm === 0 || dNorm === 0) return 0;
  return dot / (Math.sqrt(qNorm) * Math.sqrt(dNorm));
}

function computeTitleKeywordBoost(
  baseTokens: string[],
  expandedTokens: string[],
  chunk: RagChunk
): number {
  if (baseTokens.length === 0) return 0;
  const titleLower = chunk.title.toLowerCase();
  const kwSet = new Set(chunk.keywords);
  let hits = 0;

  for (const term of baseTokens) {
    if (titleLower.includes(term)) hits += 1.0;
    else if (kwSet.has(term)) hits += 0.65;
  }

  for (const term of expandedTokens) {
    if (!baseTokens.includes(term) && (titleLower.includes(term) || kwSet.has(term))) {
      hits += 0.25;
    }
  }

  return Math.min(1, hits / Math.max(2, baseTokens.length));
}
