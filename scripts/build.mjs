import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const distDir = path.join(root, 'dist');

fs.mkdirSync(distDir, { recursive: true });

// 1. Bundle MCP server into a single zero-runtime-dependency ESM file
await esbuild.build({
  entryPoints: [path.join(root, 'src', 'server.mjs')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outfile: path.join(distDir, 'server.mjs'),
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
});

// 2. Bundle MCP App UI script and inline into a single self-contained HTML file
const uiResult = await esbuild.build({
  entryPoints: [path.join(root, 'src', 'ui', 'app.ts')],
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'iife',
  minify: true,
  write: false,
});

const jsBundle = uiResult.outputFiles[0].text;
// Sanity-check syntax before embedding
new Function(jsBundle);
const safeJs = jsBundle.replace(/<\/script>/gi, '<\\/script>');
const template = fs.readFileSync(path.join(root, 'src', 'ui', 'template.html'), 'utf8');
const html = template.replace('<!--__APP_SCRIPT__-->', () => `<script>${safeJs}</script>`);
fs.writeFileSync(path.join(distDir, 'app.html'), html, 'utf8');

console.log(
  `Built dist/server.mjs (${Math.round(fs.statSync(path.join(distDir, 'server.mjs')).size / 1024)} KB) and dist/app.html (${Math.round(Buffer.byteLength(html, 'utf8') / 1024)} KB)`
);
