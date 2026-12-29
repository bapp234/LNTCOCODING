import fs from 'node:fs';
import path from 'node:path';

export const LEVELS = {
  fresher: {
    label: 'Fresher',
    hint: 'Basic CRUD, clear variable names, simple validation, step-by-step readability.',
  },
  junior: {
    label: 'Junior',
    hint: 'Clean separation of concerns, null/error handling, standard framework patterns.',
  },
  middle: {
    label: 'Middle+',
    hint: 'Transactions, business validation, edge cases, security, query/API perf, clean state.',
  },
  senior: {
    label: 'Senior',
    hint: 'Production hardening: concurrency/idempotency, perf budgets, failure modes, minimal surface.',
  },
};

export const GUIDANCE_LEVELS = {
  detailed: {
    label: 'Chi tiết',
    hint: 'Step-by-step comments (Step 1/2/3: inputs, validation, edge cases, short syntax hints) inside TODO [Co-Coding]. No full solution.',
  },
  easy: {
    label: 'Dễ',
    hint: 'Clear bullet steps + suggested APIs/methods inside TODO [Co-Coding]. No syntax snippets.',
  },
  medium: {
    label: 'Trung bình',
    hint: 'State requirements, I/O contract, and key edge cases inside TODO [Co-Coding]. No API/syntax hints.',
  },
  hard: {
    label: 'Khá',
    hint: 'Acceptance criteria + 1-2 subtle pitfalls only inside TODO [Co-Coding].',
  },
  expert: {
    label: 'Khó',
    hint: '1-line goal inside TODO [Co-Coding] only. User designs logic and discovers edge cases.',
  },
};

export const DRILL_SCOPES = {
  light_single: {
    label: 'Ít (1–3 drill / 1 file)',
    hint: 'AI implements most of the task; leave 1-3 focused TODO [Co-Coding] drills in 1 key file.',
  },
  medium_multi: {
    label: 'Vừa (1–3 drill / nhiều file)',
    hint: 'AI scaffolds and implements boilerplate; leave 1-3 TODO [Co-Coding] drills across layers (DB/BE/FE).',
  },
  full_logic: {
    label: 'Nhiều (Full logic — AI chỉ dựng khung)',
    hint: 'DB/BE: AI scaffolds signatures/DTO/DI/routes, user writes all logic. UI: AI writes repetitive patterns, user writes new interactions. Heavy infra: AI builds core, leaves 1 isolated drill.',
  },
};

export const PONYTAIL_MODES = {
  off: {
    label: 'Tắt',
    hint: '',
  },
  lite: {
    label: 'Lite',
    hint: 'Ponytail Lite: smallest working solution, no over-engineering; note 1-line simpler alternative if any.',
  },
  full: {
    label: 'Full',
    hint: 'Ponytail Full: aggressively minimal diff, YAGNI, zero speculative abstractions, concise 1-read replies.',
  },
  ultra: {
    label: 'Ultra',
    hint: 'Ponytail Ultra: bare minimum lines/files to satisfy requirement; cut every non-essential layer or helper.',
  },
};

export const REVIEW_MODES = {
  self_fix: {
    label: 'Tự sửa (AI chỉ chỉ lỗi)',
    hint: 'On errors, report exact line + root cause + short fix steps; edit only if user explicitly asks.',
  },
  allow_assist: {
    label: 'AI được sửa nhanh khi cần',
    hint: 'Explain root cause briefly; may apply small fixes directly after confirming intent.',
  },
};

export const DEFAULT_SETTINGS = {
  level: 'middle',
  guidance: 'detailed',
  scope: 'full_logic',
  ponytail: 'lite',
  reviewMode: 'self_fix',
};

export function sanitizeSettings(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  return {
    level: Object.hasOwn(LEVELS, input.level) ? input.level : DEFAULT_SETTINGS.level,
    guidance: Object.hasOwn(GUIDANCE_LEVELS, input.guidance) ? input.guidance : DEFAULT_SETTINGS.guidance,
    scope: Object.hasOwn(DRILL_SCOPES, input.scope) ? input.scope : DEFAULT_SETTINGS.scope,
    ponytail: Object.hasOwn(PONYTAIL_MODES, input.ponytail) ? input.ponytail : DEFAULT_SETTINGS.ponytail,
    reviewMode: Object.hasOwn(REVIEW_MODES, input.reviewMode) ? input.reviewMode : DEFAULT_SETTINGS.reviewMode,
  };
}

export function resolveSettingsPath(pluginRoot) {
  return path.join(pluginRoot, 'settings.json');
}

export function loadSettings(pluginRoot) {
  try {
    const file = resolveSettingsPath(pluginRoot);
    if (!fs.existsSync(file)) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return sanitizeSettings(parsed);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(pluginRoot, next) {
  const clean = sanitizeSettings(next);
  const file = resolveSettingsPath(pluginRoot);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(clean, null, 2) + '\n', 'utf8');
  return clean;
}

export function formatPresetPrompt(settings) {
  const s = sanitizeSettings(settings);
  const lv = LEVELS[s.level];
  const gd = GUIDANCE_LEVELS[s.guidance];
  const sc = DRILL_SCOPES[s.scope];
  const pt = PONYTAIL_MODES[s.ponytail];
  const rv = REVIEW_MODES[s.reviewMode];

  const lines = [
    `[co-coding preset] Level=${lv.label} | Guidance=${gd.label} | Scope=${sc.label} | Ponytail=${pt.label}`,
    `- Bar: ${lv.hint}`,
    `- Drill: ${sc.hint}`,
    `- Hints: ${gd.hint}`,
    `- Review: ${rv.hint}`,
  ];
  if (pt.hint) lines.push(`- ${pt.hint}`);
  return lines.join('\n');
}

export function estimateTokens(text) {
  return Math.ceil((text || '').length / 3.8);
}

export function getCatalog() {
  return {
    levels: Object.entries(LEVELS).map(([id, v]) => ({ id, ...v })),
    guidance: Object.entries(GUIDANCE_LEVELS).map(([id, v]) => ({ id, ...v })),
    scopes: Object.entries(DRILL_SCOPES).map(([id, v]) => ({ id, ...v })),
    ponytail: Object.entries(PONYTAIL_MODES).map(([id, v]) => ({ id, ...v })),
    reviewModes: Object.entries(REVIEW_MODES).map(([id, v]) => ({ id, ...v })),
  };
}
