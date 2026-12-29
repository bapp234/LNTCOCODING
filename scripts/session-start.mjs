import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSettings, formatPresetPrompt } from '../src/presets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pluginRoot = path.resolve(__dirname, '..');

try {
  const settings = loadSettings(pluginRoot);
  const message = formatPresetPrompt(settings);
  const payload = {
    injectSteps: [
      {
        systemMessage: {
          systemMessage: message,
        },
      },
    ],
  };
  process.stdout.write(JSON.stringify(payload) + '\n');
} catch {
  process.stdout.write('{}\n');
}
