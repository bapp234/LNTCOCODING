#!/usr/bin/env node
import {
  DEFAULT_SETTINGS,
  DRILL_SCOPES,
  GUIDANCE_LEVELS,
  LEVELS,
  PONYTAIL_MODES,
  REVIEW_MODES,
  estimateTokens,
  formatPresetPrompt,
  loadSettings,
  resolveSharedSettingsPath,
  saveSettings,
} from '../src/presets.mjs';
import { getTargetPaths, syncTargets } from '../src/sync.mjs';

const args = process.argv.slice(2);
const cmd = args[0] || 'status';

function printHelp() {
  console.log(`LNT Co-Coding CLI (Antigravity + Claude Code + Codex)

Usage:
  co-coding status
  co-coding set [--level <fresher|junior|middle|senior>]
                [--guidance <detailed|easy|medium|hard|expert>]
                [--scope <light_single|medium_multi|full_logic>]
                [--ponytail <off|lite|full|ultra>]
                [--review <self_fix|allow_assist>]
  co-coding on [claude|codex|all]
  co-coding off [claude|codex|all]
  co-coding sync
  co-coding reset
`);
}

function printStatus(s, syncRes) {
  const preset = formatPresetPrompt(s);
  const paths = getTargetPaths();
  console.log(`Config : ${resolveSharedSettingsPath()}`);
  console.log(`Preset : ${preset}`);
  console.log(`Tokens : ~${estimateTokens(preset)} (SessionStart DSL)`);
  console.log(`Claude : ${s.syncClaude ? 'ON' : 'OFF'} (${paths.claude})`);
  console.log(`Codex  : ${s.syncCodex ? 'ON' : 'OFF'} (${paths.codex})`);
  if (syncRes) {
    console.log(`Synced : claude=${syncRes.claude.action}, codex=${syncRes.codex.action}`);
  }
}

function parseFlags(rest) {
  const patch = {};
  for (let i = 0; i < rest.length; i++) {
    const flag = rest[i];
    const val = rest[i + 1];
    if (!val) continue;
    if (flag === '--level' || flag === '-l') { patch.level = val; i++; }
    else if (flag === '--guidance' || flag === '-g') { patch.guidance = val; i++; }
    else if (flag === '--scope' || flag === '-s') { patch.scope = val; i++; }
    else if (flag === '--ponytail' || flag === '-p') { patch.ponytail = val; i++; }
    else if (flag === '--review' || flag === '-r') { patch.reviewMode = val; i++; }
  }
  return patch;
}

if (cmd === '--help' || cmd === '-h' || cmd === 'help') {
  printHelp();
  process.exit(0);
}

const current = loadSettings();

if (cmd === 'status') {
  printStatus(current);
} else if (cmd === 'set') {
  const patch = parseFlags(args.slice(1));
  if (patch.level && !Object.hasOwn(LEVELS, patch.level)) {
    console.error(`Invalid --level "${patch.level}". Choices: ${Object.keys(LEVELS).join(', ')}`);
    process.exit(1);
  }
  if (patch.guidance && !Object.hasOwn(GUIDANCE_LEVELS, patch.guidance)) {
    console.error(`Invalid --guidance "${patch.guidance}". Choices: ${Object.keys(GUIDANCE_LEVELS).join(', ')}`);
    process.exit(1);
  }
  if (patch.scope && !Object.hasOwn(DRILL_SCOPES, patch.scope)) {
    console.error(`Invalid --scope "${patch.scope}". Choices: ${Object.keys(DRILL_SCOPES).join(', ')}`);
    process.exit(1);
  }
  if (patch.ponytail && !Object.hasOwn(PONYTAIL_MODES, patch.ponytail)) {
    console.error(`Invalid --ponytail "${patch.ponytail}". Choices: ${Object.keys(PONYTAIL_MODES).join(', ')}`);
    process.exit(1);
  }
  if (patch.reviewMode && !Object.hasOwn(REVIEW_MODES, patch.reviewMode)) {
    console.error(`Invalid --review "${patch.reviewMode}". Choices: ${Object.keys(REVIEW_MODES).join(', ')}`);
    process.exit(1);
  }
  const saved = saveSettings({ ...current, ...patch });
  const syncRes = syncTargets(saved);
  printStatus(saved, syncRes);
} else if (cmd === 'on' || cmd === 'off') {
  const enabled = cmd === 'on';
  const target = (args[1] || 'all').toLowerCase();
  const patch = {};
  if (target === 'all') {
    patch.syncClaude = enabled;
    patch.syncCodex = enabled;
  } else if (target === 'claude') {
    patch.syncClaude = enabled;
  } else if (target === 'codex') {
    patch.syncCodex = enabled;
  } else {
    console.error(`Invalid target "${target}". Use: claude | codex | all`);
    process.exit(1);
  }
  const saved = saveSettings({ ...current, ...patch });
  const syncRes = syncTargets(saved);
  printStatus(saved, syncRes);
} else if (cmd === 'sync') {
  const syncRes = syncTargets(current);
  printStatus(current, syncRes);
} else if (cmd === 'reset') {
  const saved = saveSettings(DEFAULT_SETTINGS);
  const syncRes = syncTargets(saved);
  printStatus(saved, syncRes);
} else {
  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}
