import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSettings, saveSettings } from '../src/presets.mjs';
import { syncTargets } from '../src/sync.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const targetDir = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'co-coding');

const requiredDist = ['dist/server.mjs', 'dist/app.html'];
for (const rel of requiredDist) {
  if (!fs.existsSync(path.join(root, rel))) {
    console.error(`Missing ${rel}. Run "npm run build" first.`);
    process.exit(1);
  }
}

const filesToCopy = [
  'plugin.json',
  'hooks.json',
  'mcp_config.json',
  'README.md',
  'rules/AGENTS.md',
  'src/presets.mjs',
  'src/sync.mjs',
  'scripts/session-start.mjs',
  'scripts/claude-session-start.mjs',
  'dist/server.mjs',
  'dist/app.html',
];

fs.mkdirSync(targetDir, { recursive: true });
for (const rel of filesToCopy) {
  const src = path.join(root, rel);
  const dst = path.join(targetDir, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

// Migrate/load shared settings and sync Claude Code + Codex targets
const settings = saveSettings(loadSettings(targetDir));
const syncRes = syncTargets(settings);

console.log(`Installed Antigravity plugin to: ${targetDir}`);
console.log(`Shared config: ~/.co-coding/settings.json`);
console.log(`Synced targets: claude=${syncRes.claude.action}, codex=${syncRes.codex.action}`);
