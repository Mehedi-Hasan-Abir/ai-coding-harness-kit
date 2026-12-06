# Changelog

## 0.1.0 · 2026-12-06

First public release of the **AI Coding Harness Kit**: build once, remember everything, ship consistently.

- Templates: `AGENTS.md` (with the harness workflow section), `SESSION.md`, `CHECKLIST.md`, `HANDOFF.md`, `CLAUDE.md`.
- Skills: `harness-setup`, `harness-log`, `harness-verify`, `harness-handoff`, `harness-resume`.
- CLI: `init` (safe merge, `--agents`, `--force` with backup, `--dry-run`), `doctor`, `archive`.
- Claude Code plugin and marketplace manifest.
- `install.sh` / `install.ps1` for setups without Node.js.
- Prompts: MVP kickoff, resume, agent switching, parallel agents, verification.
- MCP server (`npx ai-coding-harness-kit mcp`): `harness_status`, `harness_log`, `harness_set_next`, `harness_handoff`, `harness_init`, `harness_doctor`, `harness_archive`; skills as prompts; templates as resources.
- CLI: `status`, `log`, `next`.
- Integrations: Cursor, Windsurf, Google Antigravity, GitHub Copilot, Gemini CLI (extension), Codex, OpenCode, Claude Code. See `docs/INTEGRATIONS.md`.
- MCP Registry metadata (`server.json`, `mcpName`).
