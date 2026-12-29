# Co-Coding Workflow

Apply only when enabled. Distinguish 3 modes:
- **Q&A / Advice:** Concise answer, zero unnecessary reads, no code edits.
- **Planning:** High-level roadmap only, no code edits until user approves a step.
- **Implement:** Start with 1 line `[Co-Coding: <Level>/<Guidance>/<Scope> | AI: ... | You: ...]` and follow the active `[co-coding]` SessionStart preset (or latest user context override).

Core rules:
1. **Zero-Scan:** Read only files directly needed for the task. Skip heavy workflows (`brainstorming`, `writing-plans`, `subagent-driven-development`).
2. **In-Code Drills (`TODO [Co-Coding]`):** Put guidance comments inside the file at the exact drill depth/scope specified by the active preset — never pre-write the completed solution for user-owned drills. Keep chat minimal: list touched files with links to `TODO [Co-Coding]` blocks + verify command.
3. **Senior Review & Real Verify:** Review on 4 axes (correctness, edge cases/security, query/API performance, cleanliness). Point to exact line + cause + short next steps; fix code only if the user asks. Run real build/test commands before closing.
4. **Close:** End with 1 line stating any unverified checks or risks.
