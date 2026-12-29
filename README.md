# LNT Co-Coding — Antigravity Plugin

A lightweight, configurable **Co-Coding & Drill** plugin for **Google Antigravity** featuring a native **MCP App UI** (Sidebar & Side Pane) and a **token-optimized `SessionStart` hook**.

## Features

- **1-Click On/Off Toggle:** Enable or disable directly from Antigravity **Plugins / Customizations** (0 tokens when disabled).
- **Zero-Token UI Config Tools:** Settings read/write tools use `visibility: ["app"]`, so the model never pays schema tokens for UI controls.
- **Token-Optimized `SessionStart` Hook:** Injects only the single active preset (~90–120 tokens) instead of dumping every level/option matrix into `AGENTS.md`.
- **Full Preset Matrix:**
  - **Code Level:** `Fresher` · `Junior` · `Middle+` · `Senior`
  - **Guidance Depth:** `Chi tiết` · `Dễ` · `Trung bình` · `Khá` · `Khó`
  - **Drill Scope:** `Ít (1–3 drill / 1 file)` · `Vừa (1–3 drill / nhiều file)` · `Nhiều (Full logic — AI chỉ dựng khung)`
  - **Ponytail Mode:** `Tắt` · `Lite` · `Full` · `Ultra`
  - **Review Mode:** `Tự sửa (AI chỉ chỉ lỗi)` · `AI được sửa nhanh khi cần`

## Build & Install Locally

```bash
npm install
npm run deploy
```

`npm run deploy` builds the self-contained `dist/server.mjs` and `dist/app.html` bundles and copies only the clean runtime files (no `node_modules`) into `~/.gemini/config/plugins/co-coding/`.
