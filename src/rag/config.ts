import { RagPipelineConfig } from './types';

/**
 * TEMPORARY RAG PIPELINE CONFIGURATION
 * ------------------------------------
 * Central place to tune retrieval behavior and debug logging.
 * When PDF company docs are added later, increase `chunkSizeChars` slightly
 * (e.g. 600–900) and `chunkOverlapChars` (e.g. 120–160) if needed.
 */
export const RAG_CONFIG: RagPipelineConfig = {
  botName: 'Satvik',
  isTemporaryPipeline: true,
  pipelineLabel: 'Temporary Website RAG (PDF-ready)',
  chunkSizeChars: 520,
  chunkOverlapChars: 90,
  topK: 4,
  minScore: 0.22,
  debugMode: false, // Set to true to log retrieval traces in browser console
};
