import { RAG_CONFIG } from './config';
import { RagChunk, RagDocument } from './types';
import { tokenizeText } from './vectorizer';

/**
 * Splits `RagDocument[]` into overlapping `RagChunk[]` while preserving metadata
 * and sentence boundaries where possible.
 * Designed to scale directly to longer multi-page PDF documents later.
 */
export function chunkDocuments(
  docs: RagDocument[],
  chunkSize = RAG_CONFIG.chunkSizeChars,
  overlap = RAG_CONFIG.chunkOverlapChars
): RagChunk[] {
  const chunks: RagChunk[] = [];

  for (const doc of docs) {
    const cleanText = normalizeWhitespace(doc.content);
    const segments = sliceWithOverlap(cleanText, chunkSize, overlap);

    segments.forEach((segment, idx) => {
      const keywords = (doc.keywords ?? []).map((k) => k.toLowerCase());
      const combinedForTokens = `${doc.title} ${doc.section} ${keywords.join(' ')} ${segment}`;

      chunks.push({
        id: `${doc.id}#c${idx}`,
        documentId: doc.id,
        chunkIndex: idx,
        title: doc.title,
        section: doc.section,
        sourceType: doc.sourceType,
        sourceLabel: doc.sourceLabel,
        text: segment,
        keywords,
        metadata: doc.metadata,
        tokens: tokenizeText(combinedForTokens),
      });
    });
  }

  return chunks;
}

function normalizeWhitespace(input: string): string {
  return input.replace(/\s+/g, ' ').trim();
}

function sliceWithOverlap(text: string, maxLen: number, overlap: number): string[] {
  if (text.length <= maxLen) return [text];

  const out: string[] = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + maxLen, text.length);

    // Prefer breaking cleanly at a sentence boundary or space
    if (end < text.length) {
      const sentenceBreak = text.lastIndexOf('. ', end);
      if (sentenceBreak > start + maxLen * 0.55) {
        end = sentenceBreak + 1;
      } else {
        const spaceBreak = text.lastIndexOf(' ', end);
        if (spaceBreak > start + maxLen * 0.6) {
          end = spaceBreak;
        }
      }
    }

    const slice = text.slice(start, end).trim();
    if (slice) out.push(slice);

    if (end >= text.length) break;
    start = Math.max(start + 1, end - overlap);
  }

  return out;
}
