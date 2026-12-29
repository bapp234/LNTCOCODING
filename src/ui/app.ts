import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

type OptionItem = { id: string; label: string; hint: string };

type Settings = {
  level: string;
  guidance: string;
  scope: string;
  ponytail: string;
  reviewMode: string;
  syncClaude: boolean;
  syncCodex: boolean;
};

type Payload = {
  settings: Settings;
  catalog: {
    levels: OptionItem[];
    guidance: OptionItem[];
    scopes: OptionItem[];
    ponytail: OptionItem[];
    reviewModes: OptionItem[];
  };
  preview: string;
  tokens: number;
};

const SECTION_META: Array<{
  key: 'level' | 'guidance' | 'scope' | 'ponytail' | 'reviewMode';
  catalogKey: keyof Payload['catalog'];
  title: string;
  subtitle: string;
}> = [
  { key: 'level', catalogKey: 'levels', title: 'Mức độ code', subtitle: 'Tiêu chuẩn kỹ thuật & review' },
  { key: 'guidance', catalogKey: 'guidance', title: 'Mức hướng dẫn', subtitle: 'Độ chi tiết trong TODO [Co-Coding]' },
  { key: 'scope', catalogKey: 'scopes', title: 'Phạm vi drill', subtitle: 'Tỷ lệ phần bạn tự viết vs AI dựng khung' },
  { key: 'ponytail', catalogKey: 'ponytail', title: 'Ponytail Mode', subtitle: 'Độ tối giản giải pháp, tránh over-engineer' },
  { key: 'reviewMode', catalogKey: 'reviewModes', title: 'Chế độ Review', subtitle: 'Cách AI xử lý khi bạn code có lỗi' },
];

const app = new App({ name: 'LNT Co-Coding', version: '1.1.0' }, {});

let state: Payload | null = null;
let saving = false;

const sectionsEl = document.getElementById('sections')!;
const previewEl = document.getElementById('preview')!;
const tokenBadgeEl = document.getElementById('tokenBadge')!;
const statusEl = document.getElementById('status')!;
const resetBtn = document.getElementById('resetBtn') as HTMLButtonElement;
const applyBtn = document.getElementById('applyBtn') as HTMLButtonElement;

function setStatus(msg: string, isErr = false) {
  statusEl.textContent = msg;
  statusEl.className = isErr ? 'status err' : 'status';
}

function render() {
  if (!state) return;
  const { settings, catalog, preview, tokens } = state;

  tokenBadgeEl.textContent = `~${tokens} tokens / SessionStart`;
  previewEl.textContent = preview;
  sectionsEl.innerHTML = '';

  for (const sec of SECTION_META) {
    const items = catalog[sec.catalogKey];
    const currentId = settings[sec.key];
    const activeItem = items.find((i) => i.id === currentId) || items[0];

    const box = document.createElement('div');
    box.className = 'section';

    const head = document.createElement('div');
    head.className = 'section-head';
    head.innerHTML = `<span class="section-title">${sec.title}</span><span class="section-hint">${sec.subtitle}</span>`;
    box.appendChild(head);

    const pills = document.createElement('div');
    pills.className = 'pills';

    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = item.id === currentId ? 'pill active' : 'pill';
      btn.textContent = item.label;
      btn.disabled = saving;
      btn.addEventListener('click', () => {
        if (item.id === currentId || saving) return;
        void updatePatch({ [sec.key]: item.id });
      });
      pills.appendChild(btn);
    }
    box.appendChild(pills);

    if (activeItem?.hint) {
      const desc = document.createElement('div');
      desc.className = 'desc-box';
      desc.textContent = activeItem.hint;
      box.appendChild(desc);
    }

    sectionsEl.appendChild(box);
  }

  // Multi-agent sync section (Claude Code + Codex)
  const syncBox = document.createElement('div');
  syncBox.className = 'section';
  syncBox.innerHTML = `<div class="section-head"><span class="section-title">Đồng bộ Claude Code &amp; Codex</span><span class="section-hint">Tắt = gỡ block (0 token)</span></div>`;

  const syncPills = document.createElement('div');
  syncPills.className = 'pills';

  const claudeBtn = document.createElement('button');
  claudeBtn.type = 'button';
  claudeBtn.className = settings.syncClaude ? 'pill active' : 'pill';
  claudeBtn.textContent = `Claude Code (~/.claude/CLAUDE.md): ${settings.syncClaude ? 'Bật' : 'Tắt'}`;
  claudeBtn.disabled = saving;
  claudeBtn.addEventListener('click', () => {
    if (saving) return;
    void updatePatch({ syncClaude: !settings.syncClaude });
  });
  syncPills.appendChild(claudeBtn);

  const codexBtn = document.createElement('button');
  codexBtn.type = 'button';
  codexBtn.className = settings.syncCodex ? 'pill active' : 'pill';
  codexBtn.textContent = `Codex (~/.codex/AGENTS.md): ${settings.syncCodex ? 'Bật' : 'Tắt'}`;
  codexBtn.disabled = saving;
  codexBtn.addEventListener('click', () => {
    if (saving) return;
    void updatePatch({ syncCodex: !settings.syncCodex });
  });
  syncPills.appendChild(codexBtn);

  syncBox.appendChild(syncPills);
  sectionsEl.appendChild(syncBox);
}

async function updatePatch(patch: Partial<Settings>) {
  if (!state) return;
  saving = true;
  setStatus('Đang lưu & đồng bộ...');
  try {
    const res = await app.callServerTool({
      name: 'app_save_settings',
      arguments: patch,
    });
    if (res?.structuredContent) {
      state = res.structuredContent as unknown as Payload;
    }
    setStatus('Đã lưu & đồng bộ!');
  } catch (err) {
    setStatus(`Lỗi lưu: ${err instanceof Error ? err.message : String(err)}`, true);
  } finally {
    saving = false;
    render();
  }
}

resetBtn.addEventListener('click', async () => {
  if (saving) return;
  saving = true;
  setStatus('Đang khôi phục mặc định...');
  try {
    const res = await app.callServerTool({ name: 'app_reset_settings', arguments: {} });
    if (res?.structuredContent) {
      state = res.structuredContent as unknown as Payload;
    }
    setStatus('Đã khôi phục mặc định!');
  } catch (err) {
    setStatus(`Lỗi: ${err instanceof Error ? err.message : String(err)}`, true);
  } finally {
    saving = false;
    render();
  }
});

applyBtn.addEventListener('click', async () => {
  if (!state) return;
  try {
    await app.updateModelContext({
      content: [
        {
          type: 'text',
          text: state.preview,
          // @ts-expect-error Antigravity UI pill metadata extension
          _meta: {
            'com.google.antigravity/ui': {
              label: `Co-Coding: ${state.settings.level}/${state.settings.guidance}`,
              description: 'Preset Co-Coding mới cho lượt chat tiếp theo',
            },
          },
        },
      ],
    });
    setStatus('Đã đính kèm preset vào tin nhắn kế tiếp!');
  } catch (err) {
    setStatus(`Không thể đính kèm: ${err instanceof Error ? err.message : String(err)}`, true);
  }
});

app.ontoolinput = () => {
  setStatus('Đang tải...');
};

app.ontoolresult = (result) => {
  if (result?.structuredContent) {
    state = result.structuredContent as unknown as Payload;
    setStatus('');
    render();
  }
};

app.onhostcontextchanged = (ctx) => {
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
};

async function init() {
  await app.connect();
  const ctx = app.getHostContext();
  if (ctx?.theme) applyDocumentTheme(ctx.theme);
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);

  const caps = app.getHostCapabilities();
  if (caps?.updateModelContext) {
    applyBtn.hidden = false;
  }

  if (!state) {
    try {
      const res = await app.callServerTool({ name: 'app_get_settings', arguments: {} });
      if (res?.structuredContent) {
        state = res.structuredContent as unknown as Payload;
        render();
      }
    } catch {
      // wait for ontoolresult
    }
  }
}

void init().catch((err) => {
  setStatus(`Lỗi khởi tạo UI: ${err instanceof Error ? err.message : String(err)}`, true);
});
