import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { formatPresetPrompt, sanitizeSettings } from './presets.mjs';

const START_MARKER = '<!-- co-coding:start -->';
const END_MARKER = '<!-- co-coding:end -->';

export const CORE_RULES_COMPACT = `# Co-Coding
Modes: **Q&A** (concise, no edits/extra reads) · **Plan** (roadmap only, no edits until approved) · **Implement** (start with \`[Co-Coding: lv/hint/scope | AI:... | You:...]\`, follow preset below).
1. **Zero-Scan:** Read only directly needed files; skip heavy workflows (\`brainstorming\`, \`writing-plans\`, \`subagent-driven-development\`).
2. **Drills (\`TODO [Co-Coding]\`):** Put hints in code matching preset; never pre-write user drills. Chat = touched file links + verify cmd only.
3. **Review & Verify:** Check 4 axes (logic, edge/sec, perf, cleanliness); follow \`rev:\` mode; run real build/test; close with 1 line on unverified risks.`;

export function getTargetPaths() {
  const home = os.homedir();
  return {
    claude: path.join(home, '.claude', 'CLAUDE.md'),
    codex: path.join(home, '.codex', 'AGENTS.md'),
  };
}

export function buildManagedBlock(settings) {
  const presetLine = formatPresetPrompt(settings);
  return `${START_MARKER}\n${CORE_RULES_COMPACT}\n\nActive preset:\n\`${presetLine}\`\n${END_MARKER}`;
}

function stripManagedBlock(content) {
  const startIdx = content.indexOf(START_MARKER);
  const endIdx = content.indexOf(END_MARKER);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return content;
  }
  const before = content.slice(0, startIdx).replace(/\s+$/, '');
  const after = content.slice(endIdx + END_MARKER.length).replace(/^\s+/, '');
  if (!before && !after) return '';
  if (!before) return after + '\n';
  if (!after) return before + '\n';
  return `${before}\n\n${after}\n`;
}

function upsertManagedBlock(filePath, block, enabled) {
  const dir = path.dirname(filePath);
  const exists = fs.existsSync(filePath);
  const current = exists ? fs.readFileSync(filePath, 'utf8') : '';

  if (!enabled) {
    if (!exists) return { path: filePath, action: 'unchanged' };
    const cleaned = stripManagedBlock(current);
    if (cleaned === current) return { path: filePath, action: 'unchanged' };
    if (cleaned.trim() === '') {
      fs.unlinkSync(filePath);
      return { path: filePath, action: 'removed-empty' };
    }
    fs.writeFileSync(filePath, cleaned, 'utf8');
    return { path: filePath, action: 'removed-block' };
  }

  fs.mkdirSync(dir, { recursive: true });
  const base = stripManagedBlock(current).trimEnd();
  const next = base ? `${base}\n\n${block}\n` : `${block}\n`;
  fs.writeFileSync(filePath, next, 'utf8');
  return { path: filePath, action: 'synced' };
}

export function syncTargets(settings) {
  const clean = sanitizeSettings(settings);
  const paths = getTargetPaths();
  const block = buildManagedBlock(clean);
  return {
    claude: upsertManagedBlock(paths.claude, block, clean.syncClaude),
    codex: upsertManagedBlock(paths.codex, block, clean.syncCodex),
  };
}
