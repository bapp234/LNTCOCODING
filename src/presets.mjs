import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const LEVELS = {
  fresher: {
    label: 'Fresher',
    hint: 'CRUD cơ bản, đặt tên biến rõ ràng, validate đơn giản, dễ đọc từng bước.',
    dsl: 'fresher(crud,clear-names,basic-val)',
  },
  junior: {
    label: 'Junior',
    hint: 'Tách lớp gọn, xử lý null/error đầy đủ, đúng pattern chuẩn của framework.',
    dsl: 'junior(clean-layers,null-err-handling,std-patterns)',
  },
  middle: {
    label: 'Middle+',
    hint: 'Transaction, validate nghiệp vụ, edge cases, bảo mật, hiệu năng query/API, state sạch.',
    dsl: 'middle+(tx,biz-val,edge,sec,perf,clean-state)',
  },
  senior: {
    label: 'Senior',
    hint: 'Production hardening: concurrency/idempotency, perf budget, failure modes, bề mặt nhỏ nhất.',
    dsl: 'senior(concurrency,idempotency,failure-modes,perf-budget)',
  },
};

export const GUIDANCE_LEVELS = {
  detailed: {
    label: 'Chi tiết',
    hint: 'Ghi từng bước (Bước 1/2/3: đầu vào, validate, edge case, gợi ý cú pháp ngắn) trong TODO [Co-Coding]. Không viết sẵn đáp án.',
    dsl: 'detailed(step1-3+val+edge+short-syntax,no-sol)',
  },
  easy: {
    label: 'Dễ',
    hint: 'Gạch đầu dòng các bước chính + gợi ý API/hàm cần dùng trong TODO [Co-Coding]. Không chèn snippet.',
    dsl: 'easy(bullet-steps+api-names,no-snippet)',
  },
  medium: {
    label: 'Trung bình',
    hint: 'Nêu yêu cầu, contract đầu vào/đầu ra và edge cases chính trong TODO [Co-Coding]. Không gợi ý API/cú pháp.',
    dsl: 'medium(req+io-contract+edges,no-api-hint)',
  },
  hard: {
    label: 'Khá',
    hint: 'Chỉ nêu acceptance criteria + 1–2 bẫy ngầm cần tránh trong TODO [Co-Coding].',
    dsl: 'hard(ac+1-2-pitfalls)',
  },
  expert: {
    label: 'Khó',
    hint: 'Chỉ ghi mục tiêu 1 dòng trong TODO [Co-Coding]. Tự thiết kế logic và tự phát hiện edge cases.',
    dsl: 'expert(1L-goal-only)',
  },
};

export const DRILL_SCOPES = {
  light_single: {
    label: 'Ít (1–3 drill / 1 file)',
    hint: 'AI làm phần lớn task; chừa 1–3 khối TODO [Co-Coding] trọng tâm trong 1 file chính.',
    dsl: 'light(1-3drills/1file)',
  },
  medium_multi: {
    label: 'Vừa (1–3 drill / nhiều file)',
    hint: 'AI dựng khung và boilerplate; chừa 1–3 khối TODO [Co-Coding] rải qua các tầng DB/BE/FE.',
    dsl: 'medium(1-3drills/multi-file)',
  },
  full_logic: {
    label: 'Nhiều (Full logic — AI chỉ dựng khung)',
    hint: 'DB/BE: AI dựng chữ ký/DTO/DI/route, bạn viết toàn bộ logic. UI: AI viết phần lặp lại, bạn viết tương tác mới. Hạ tầng nặng: AI dựng lõi, chừa 1 drill tách biệt.',
    dsl: 'full-logic(DB/BE=scaffold;UI=boilerplate;infra=core+1drill)',
  },
};

export const PONYTAIL_MODES = {
  off: {
    label: 'Tắt',
    hint: 'Không áp dụng ràng buộc tối giản Ponytail.',
    dsl: '',
  },
  lite: {
    label: 'Lite',
    hint: 'Giải pháp nhỏ nhất chạy trọn vẹn, không over-engineer; nêu 1 dòng phương án gọn hơn nếu có.',
    dsl: 'lite(min-diff+1L-simpler)',
  },
  full: {
    label: 'Full',
    hint: 'Tối giản mạnh tay theo YAGNI, không tạo abstraction thừa, trả lời đọc 1 lần hiểu ngay.',
    dsl: 'full(yagni,zero-fluff,1-read-reply)',
  },
  ultra: {
    label: 'Ultra',
    hint: 'Số dòng và số file tối thiểu tuyệt đối để đạt yêu cầu; cắt mọi tầng/helper không thiết yếu.',
    dsl: 'ultra(bare-min-lines-files)',
  },
};

export const REVIEW_MODES = {
  self_fix: {
    label: 'Tự sửa (AI chỉ chỉ lỗi)',
    hint: 'Khi có lỗi: chỉ rõ dòng sai + nguyên nhân gốc + hướng sửa ngắn; chỉ sửa hộ khi bạn yêu cầu.',
    dsl: 'self-fix(line+cause+steps,no-auto-edit)',
  },
  allow_assist: {
    label: 'AI được sửa nhanh khi cần',
    hint: 'Giải thích ngắn nguyên nhân gốc; có thể áp dụng bản sửa nhỏ trực tiếp khi bạn đồng ý.',
    dsl: 'assist(brief-cause+quick-fix-ok)',
  },
};

export const DEFAULT_SETTINGS = {
  level: 'middle',
  guidance: 'detailed',
  scope: 'full_logic',
  ponytail: 'lite',
  reviewMode: 'self_fix',
  syncClaude: true,
  syncCodex: true,
};

export function sanitizeSettings(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  return {
    level: Object.hasOwn(LEVELS, input.level) ? input.level : DEFAULT_SETTINGS.level,
    guidance: Object.hasOwn(GUIDANCE_LEVELS, input.guidance) ? input.guidance : DEFAULT_SETTINGS.guidance,
    scope: Object.hasOwn(DRILL_SCOPES, input.scope) ? input.scope : DEFAULT_SETTINGS.scope,
    ponytail: Object.hasOwn(PONYTAIL_MODES, input.ponytail) ? input.ponytail : DEFAULT_SETTINGS.ponytail,
    reviewMode: Object.hasOwn(REVIEW_MODES, input.reviewMode) ? input.reviewMode : DEFAULT_SETTINGS.reviewMode,
    syncClaude: typeof input.syncClaude === 'boolean' ? input.syncClaude : DEFAULT_SETTINGS.syncClaude,
    syncCodex: typeof input.syncCodex === 'boolean' ? input.syncCodex : DEFAULT_SETTINGS.syncCodex,
  };
}

/**
 * Shared settings path used by Antigravity, Claude Code, and Codex.
 * Override with CO_CODING_SETTINGS_PATH if needed.
 */
export function resolveSharedSettingsPath() {
  if (process.env.CO_CODING_SETTINGS_PATH) {
    return path.resolve(process.env.CO_CODING_SETTINGS_PATH);
  }
  return path.join(os.homedir(), '.co-coding', 'settings.json');
}

export function loadSettings(legacyPluginRoot) {
  const sharedFile = resolveSharedSettingsPath();
  try {
    if (fs.existsSync(sharedFile)) {
      return sanitizeSettings(JSON.parse(fs.readFileSync(sharedFile, 'utf8')));
    }
    // One-time migration from legacy plugin-local settings.json
    if (legacyPluginRoot) {
      const legacyFile = path.join(legacyPluginRoot, 'settings.json');
      if (fs.existsSync(legacyFile)) {
        const migrated = sanitizeSettings(JSON.parse(fs.readFileSync(legacyFile, 'utf8')));
        saveSettings(migrated);
        return migrated;
      }
    }
  } catch {
    // fall through to defaults
  }
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(next) {
  const clean = sanitizeSettings(next);
  const sharedFile = resolveSharedSettingsPath();
  fs.mkdirSync(path.dirname(sharedFile), { recursive: true });
  fs.writeFileSync(sharedFile, JSON.stringify(clean, null, 2) + '\n', 'utf8');
  return clean;
}

export function formatPresetPrompt(settings) {
  const s = sanitizeSettings(settings);
  const parts = [
    `lv:${LEVELS[s.level].dsl}`,
    `drill:${DRILL_SCOPES[s.scope].dsl}`,
    `hint:${GUIDANCE_LEVELS[s.guidance].dsl}`,
    `rev:${REVIEW_MODES[s.reviewMode].dsl}`,
  ];
  const pt = PONYTAIL_MODES[s.ponytail].dsl;
  if (pt) parts.push(`ponytail:${pt}`);
  return `[co-coding] ${parts.join(' | ')}`;
}

export function estimateTokens(text) {
  return Math.ceil((text || '').length / 3.8);
}

export function getCatalog() {
  return {
    levels: Object.entries(LEVELS).map(([id, { label, hint }]) => ({ id, label, hint })),
    guidance: Object.entries(GUIDANCE_LEVELS).map(([id, { label, hint }]) => ({ id, label, hint })),
    scopes: Object.entries(DRILL_SCOPES).map(([id, { label, hint }]) => ({ id, label, hint })),
    ponytail: Object.entries(PONYTAIL_MODES).map(([id, { label, hint }]) => ({ id, label, hint })),
    reviewModes: Object.entries(REVIEW_MODES).map(([id, { label, hint }]) => ({ id, label, hint })),
  };
}
