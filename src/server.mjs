import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  DEFAULT_SETTINGS,
  estimateTokens,
  formatPresetPrompt,
  getCatalog,
  loadSettings,
  saveSettings,
} from './presets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pluginRoot = path.resolve(__dirname, '..');
const APP_URI = 'ui://co-coding/settings.html';

function readAppHtml() {
  const customPath = process.env.CO_CODING_APP_HTML;
  const htmlPath = customPath || path.join(pluginRoot, 'dist', 'app.html');
  return fs.readFileSync(htmlPath, 'utf8');
}

function buildPayload(settings) {
  const preview = formatPresetPrompt(settings);
  return {
    settings,
    catalog: getCatalog(),
    preview,
    tokens: estimateTokens(preview),
  };
}

const server = new McpServer({
  name: 'co-coding',
  version: '1.0.0',
});

// UI Resource (fetched each time the panel opens)
server.registerResource(
  'co-coding-settings-ui',
  APP_URI,
  {
    title: 'Co-Coding Settings UI',
    description: 'Interactive preset selector for LNT Co-Coding plugin',
    mimeType: 'text/html;profile=mcp-app',
    _meta: { ui: { prefersBorder: false } },
  },
  async () => ({
    contents: [
      {
        uri: APP_URI,
        mimeType: 'text/html;profile=mcp-app',
        text: readAppHtml(),
      },
    ],
  })
);

// Single model-visible tool (also mounted as Side Pane + Sidebar entrypoints)
server.registerTool(
  'open_co_coding_settings',
  {
    title: 'Co-Coding Settings',
    description: 'Open the Co-Coding preset panel to configure code level, guidance depth, drill scope, and Ponytail mode.',
    inputSchema: {},
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'Co-Coding' },
          { type: 'global', title: 'Co-Coding' },
        ],
      },
    },
  },
  async () => {
    const settings = loadSettings(pluginRoot);
    const payload = buildPayload(settings);
    return {
      content: [
        {
          type: 'text',
          text: `Co-Coding settings opened.\n${payload.preview}`,
        },
      ],
      structuredContent: payload,
    };
  }
);

// App-only tools (visibility: ["app"] => 0 schema tokens sent to model)
server.registerTool(
  'app_get_settings',
  {
    title: 'Get Co-Coding settings',
    description: 'Read current Co-Coding preset settings.',
    inputSchema: {},
    _meta: { ui: { visibility: ['app'] } },
  },
  async () => {
    const payload = buildPayload(loadSettings(pluginRoot));
    return {
      content: [{ type: 'text', text: 'ok' }],
      structuredContent: payload,
    };
  }
);

server.registerTool(
  'app_save_settings',
  {
    title: 'Save Co-Coding settings',
    description: 'Persist Co-Coding preset settings.',
    inputSchema: {
      level: z.enum(['fresher', 'junior', 'middle', 'senior']).optional(),
      guidance: z.enum(['detailed', 'easy', 'medium', 'hard', 'expert']).optional(),
      scope: z.enum(['light_single', 'medium_multi', 'full_logic']).optional(),
      ponytail: z.enum(['off', 'lite', 'full', 'ultra']).optional(),
      reviewMode: z.enum(['self_fix', 'allow_assist']).optional(),
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  async (args) => {
    const current = loadSettings(pluginRoot);
    const saved = saveSettings(pluginRoot, { ...current, ...args });
    const payload = buildPayload(saved);
    return {
      content: [{ type: 'text', text: 'saved' }],
      structuredContent: payload,
    };
  }
);

server.registerTool(
  'app_reset_settings',
  {
    title: 'Reset Co-Coding settings',
    description: 'Reset Co-Coding preset to defaults.',
    inputSchema: {},
    _meta: { ui: { visibility: ['app'] } },
  },
  async () => {
    const saved = saveSettings(pluginRoot, DEFAULT_SETTINGS);
    const payload = buildPayload(saved);
    return {
      content: [{ type: 'text', text: 'reset' }],
      structuredContent: payload,
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
