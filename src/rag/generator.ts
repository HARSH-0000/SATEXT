import { RAG_CONFIG } from './config';
import { RetrievedChunk } from './types';

/**
 * Strictly grounded response generator (NO external LLM required in temporary mode).
 *
 * It extracts the most relevant sentences directly from the retrieved chunks so
 * every fact is 100% grounded in the indexed knowledge base.
 *
 * When adding an LLM later (e.g. Gemini / OpenAI via a backend API), pass the
 * `retrieved` chunks as the grounded context block and replace the composer logic below.
 */
export function generateGroundedAnswer(
  rawQuery: string,
  normalizedTokens: string[],
  retrieved: RetrievedChunk[]
): {
  answer: string;
  grounded: boolean;
  followUpSuggestions: string[];
} {
  if (retrieved.length === 0) {
    return {
      grounded: false,
      answer:
        "I don't have details on that right now. I can help with Satvik Textile's 4 weaving factories, loom specs, fabrics, quality control, or ordering. For direct assistance, please call +91 9767755630.",
      followUpSuggestions: [
        'Compare all 4 factories',
        'Which factory weaves denim?',
        'What is your address and mobile number?',
      ],
    };
  }

  // Handle pure greetings gracefully if someone mixes greeting + question
  const qLower = rawQuery.toLowerCase();
  const isGreetingOnly =
    /^(hi|hello|hey|namaste|good morning|good afternoon|good evening)\b[!.\s]*$/.test(qLower.trim());
  if (isGreetingOnly) {
    return {
      grounded: true,
      answer: `Hello! I'm ${RAG_CONFIG.botName}. I answer questions using Satvik Textile's current website data (temporary RAG pipeline — PDF docs coming soon). Ask me about any of our 4 weaving factories, loom specs, fabrics, quality testing, or contact details.`,
      followUpSuggestions: [
        'Give me an overview of Satvik Textile',
        'Which unit is fastest?',
        'Show cotton fabrics',
      ],
    };
  }

  // Rank individual sentences across top retrieved chunks so the reply stays crisp
  const sentencePool: Array<{ text: string; score: number; chunkIdx: number }> = [];

  retrieved.forEach((item, chunkIdx) => {
    const sentences = item.chunk.text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 18);

    sentences.forEach((sentence) => {
      const lower = sentence.toLowerCase();
      let termHits = 0;
      for (const t of normalizedTokens) {
        if (lower.includes(t)) termHits += 1;
      }
      const weight = item.scores.finalScore * 2 + termHits * 0.65 - chunkIdx * 0.12;
      sentencePool.push({ text: sentence, score: weight, chunkIdx });
    });
  });

  sentencePool.sort((a, b) => b.score - a.score);

  const selected: string[] = [];
  const seen = new Set<string>();
  for (const s of sentencePool) {
    const key = s.text.slice(0, 60).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    selected.push(s.text);
    if (selected.length >= 4) break;
  }

  const primaryTitle = retrieved[0].chunk.title;
  const answer =
    selected.length > 0
      ? selected.join(' ')
      : `Based on ${primaryTitle}: ${retrieved[0].chunk.text}`;

  return {
    grounded: true,
    answer,
    followUpSuggestions: suggestFollowUps(retrieved[0].chunk.section),
  };
}

function suggestFollowUps(section: string): string[] {
  switch (section) {
    case 'Contact':
      return ['How do I request swatches?', 'Compare all 4 factories'];
    case 'Fabric Library':
      return ['What is the MOQ & lead time?', 'How do you test fabric quality?'];
    case 'Quality Lab':
      return ['Which certifications do you hold?', 'Show me Unit 01 Air-Jet specs'];
    case 'Loom Mechanics':
      return ['Which loom unit is fastest?', 'Compare Air-Jet and Rapier'];
    default:
      return ['What is your address & phone?', 'Show heavy denim specifications', 'Explain the 4-stage QA process'];
  }
}
