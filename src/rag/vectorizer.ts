/**
 * Lightweight local tokenizer, stopword filter, light stemmer & TF-IDF math.
 *
 * NOTE: This powers the TEMPORARY offline website RAG pipeline without API keys.
 * To upgrade to neural embeddings later, replace this file with an embedding client
 * (e.g. Gemini text-embedding-004 / OpenAI text-embedding-3-small).
 */

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'of', 'by', 'with', 'from', 'about',
  'into', 'over', 'after', 'and', 'or', 'but', 'if', 'then', 'than',
  'do', 'does', 'did', 'can', 'could', 'will', 'would', 'should', 'may',
  'have', 'has', 'had', 'this', 'that', 'these', 'those', 'it', 'its',
  'me', 'my', 'we', 'our', 'you', 'your', 'they', 'their', 'what', 'which',
  'who', 'whom', 'how', 'when', 'where', 'why', 'please', 'tell', 'give',
  'show', 'list', 'need', 'want', 'know', 'any', 'all', 'also', 'very',
]);

// Light synonym expansion tailored to textile mill queries
const SYNONYM_MAP: Record<string, string[]> = {
  mobile: ['phone', 'number', 'contact', 'call'],
  phone: ['mobile', 'number', 'contact', 'call'],
  contact: ['phone', 'mobile', 'address', 'ichalkaranji'],
  address: ['location', 'ichalkaranji', 'kolhapur', 'maharashtra', 'office'],
  location: ['address', 'ichalkaranji', 'kolhapur', 'maharashtra'],
  where: ['address', 'location', 'ichalkaranji'],
  denim: ['selvedge', 'projectile', 'indigo', 'canvas'],
  cotton: ['poplin', 'oxford', 'voile', 'percale', 'air-jet'],
  synthetic: ['polyester', 'nylon', 'ripstop', 'taffeta', 'water-jet'],
  polyester: ['synthetic', 'water-jet', 'taffeta', 'ripstop'],
  suiting: ['rapier', 'twill', 'herringbone', 'jacquard', 'wool'],
  speed: ['rpm', 'fastest', 'output'],
  fast: ['rpm', 'fastest', 'water-jet'],
  price: ['quote', 'rfq', 'moq'],
  cost: ['quote', 'rfq', 'moq'],
  buy: ['quote', 'rfq', 'order', 'sample'],
  order: ['rfq', 'moq', 'sample', 'swatch', 'lead'],
  minimum: ['moq'],
  certifications: ['iso', 'oeko-tex', 'gots', 'grs', 'zdhc'],
  certificate: ['iso', 'oeko-tex', 'gots', 'grs', 'zdhc'],
  factories: ['factory', 'unit', 'mill', 'mills'],
  plants: ['factory', 'unit', 'mill'],
  qa: ['quality', 'testing', 'defect', 'inspection'],
  qc: ['quality', 'testing', 'defect', 'inspection'],
};

export function normalizeToken(raw: string): string {
  const token = raw.toLowerCase().trim();
  // Very light suffix stripping to align plurals/gerunds cleanly
  if (token.length > 5 && token.endsWith('ing')) return token.slice(0, -3);
  if (token.length > 4 && token.endsWith('ies')) return `${token.slice(0, -3)}y`;
  if (token.length > 4 && token.endsWith('es')) return token.slice(0, -2);
  if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
  return token;
}

export function tokenizeText(text: string): string[] {
  const rawTokens = text
    .toLowerCase()
    .replace(/([a-z]+)-([a-z]+)/g, '$1-$2 $1 $2') // keep "air-jet" AND "air" "jet"
    .match(/[a-z0-9]+(?:-[a-z0-9]+)*/g);

  if (!rawTokens) return [];

  const result: string[] = [];
  for (const raw of rawTokens) {
    if (STOP_WORDS.has(raw)) continue;
    const norm = normalizeToken(raw);
    if (norm.length > 1 || /^\d+$/.test(norm)) {
      result.push(norm);
    }
  }
  return result;
}

export function expandQueryTokens(tokens: string[]): string[] {
  const expanded = new Set<string>(tokens);
  for (const t of tokens) {
    const syns = SYNONYM_MAP[t];
    if (syns) {
      syns.forEach((s) => expanded.add(normalizeToken(s)));
    }
  }
  return Array.from(expanded);
}

export interface CorpusStats {
  docCount: number;
  avgChunkLen: number;
  idf: Map<string, number>;
}

export function buildCorpusStats(tokenizedChunks: string[][]): CorpusStats {
  const docCount = Math.max(1, tokenizedChunks.length);
  const df = new Map<string, number>();
  let totalLen = 0;

  for (const tokens of tokenizedChunks) {
    totalLen += tokens.length;
    const unique = new Set(tokens);
    for (const term of unique) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const idf = new Map<string, number>();
  for (const [term, freq] of df.entries()) {
    // Smoothed BM25-style IDF
    idf.set(term, Math.log(1 + (docCount - freq + 0.5) / (freq + 0.5)));
  }

  return {
    docCount,
    avgChunkLen: totalLen / docCount || 1,
    idf,
  };
}

export function termFrequencyMap(tokens: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const t of tokens) {
    map.set(t, (map.get(t) ?? 0) + 1);
  }
  return map;
}
