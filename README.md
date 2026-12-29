# LNT Co-Coding — Antigravity · Claude Code · Codex

A lightweight, 3-in-1 **Co-Coding & Drill** workflow powered by **one shared config** (`~/.co-coding/settings.json`) and a **~70-token compressed DSL preset**.

## Supported Agents

| Agent | Integration | Toggle On/Off |
| :--- | :--- | :--- |
| **Antigravity** | Native Plugin + MCP App UI (Sidebar / Side Pane) + `SessionStart` hook | 1-click toggle in Plugins (`0 tokens` when off) |
| **Claude Code** | Managed marker block in `~/.claude/CLAUDE.md` (auto-synced) | UI toggle or `co-coding off claude` (`0 tokens` when off) |
| **Codex** | Managed marker block in `~/.codex/AGENTS.md` (auto-synced) | UI toggle or `co-coding off codex` (`0 tokens` when off) |

## Presets

- **Code Level:** `fresher` · `junior` · `middle` · `senior`
- **Guidance Depth:** `detailed` · `easy` · `medium` · `hard` · `expert`
- **Drill Scope:** `light_single` (1–3 / 1 file) · `medium_multi` (1–3 / multi-file) · `full_logic` (AI scaffolds only)
- **Ponytail Mode:** `off` · `lite` · `full` · `ultra`
- **Review Mode:** `self_fix` · `allow_assist`

## Install & Deploy

```bash
npm install
npm run deploy
```

## CLI Usage (for Claude Code / Codex terminals)

```bash
# Optional global link so you can run `co-coding` from anywhere
npm link

co-coding status
co-coding set --level senior --guidance hard --scope light_single --ponytail full
co-coding off            # turns off Claude Code + Codex (removes marker blocks -> 0 tokens)
co-coding off codex      # turns off Codex only
co-coding on all         # re-enables both
co-coding reset
```
