import { loadSettings, formatPresetPrompt } from '../src/presets.mjs';

// Optional Claude Code SessionStart hook helper (outputs hookSpecificOutput.additionalContext)
try {
  const settings = loadSettings();
  if (!settings.syncClaude) {
    process.stdout.write('{}\n');
    process.exit(0);
  }
  const payload = {
    hookSpecificOutput: {
      hookEventName: 'SessionStart',
      additionalContext: formatPresetPrompt(settings),
    },
  };
  process.stdout.write(JSON.stringify(payload) + '\n');
} catch {
  process.stdout.write('{}\n');
}
