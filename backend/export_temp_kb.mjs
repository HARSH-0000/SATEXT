/**
 * Helper script that exports the TEMPORARY website knowledge base directly from
 * `src/data/siteConfig.ts` & `src/data/millData.ts` into
 * `backend/rag/data/website_kb_temporary.json`.
 *
 * Run with: node backend/export_temp_kb.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

// Dynamically strip TS types via simple esbuild bundled output (esbuild ships with Vite!)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const esbuild = require(path.join(root, 'node_modules', 'esbuild'));

const entry = `
  export { loadDocuments } from './src/rag/knowledgeBase.ts';
`;

const built = esbuild.buildSync({
  stdin: { contents: entry, resolveDir: root, loader: 'ts' },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  write: false,
});

const code = built.outputFiles[0].text;
const mod = { exports: {} };
const fn = new Function('module', 'exports', 'require', code);
fn(mod, mod.exports, require);

const docs = mod.exports.loadDocuments();
const outDir = path.join(__dirname, 'rag', 'data');
const pdfDir = path.join(outDir, 'pdfs');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(pdfDir, { recursive: true });

const outPath = path.join(outDir, 'website_kb_temporary.json');
fs.writeFileSync(outPath, JSON.stringify(docs, null, 2), 'utf-8');
console.log(`Exported ${docs.length} temporary website documents to ${outPath}`);
