# Checklist

<!-- [ ] open   [x] done (add the evidence)   [~] blocked (add the reason) -->

## Deliverable

AI Coding Harness Kit (ai-coding-harness-kit) v0.1.0 is public and installable in one step on Claude Code, Codex, and OpenCode.

## Items

- [x] `init` adds the files and never destroys existing content. Tests: create, append-to-foreign-AGENTS, idempotent, `--force` backup (8/8 pass, 2026-12-06).
- [x] `doctor` and `archive` work. Tests pass, including stale-commit detection.
- [x] Claude Code plugin manifest is valid. `claude plugin validate .` passed (2026-12-06).
- [x] install.sh and install.ps1 work, and fail safely. Smoke-tested both (2026-12-06).
- [x] CI is green on Ubuntu, macOS, and Windows. — 9/9 jobs passed after the GitHub billing lock was cleared (2026-12-06).
- [ ] Public GitHub repo with description, topics, and the README rendering correctly.
- [~] `npx ai-coding-harness-kit init` works from npm. Blocked: the author must run `npm login`.
- [ ] Plugin installs from the marketplace in a clean Claude Code session (`/plugin marketplace add Mehedi-Hasan-Abir/ai-coding-harness-kit`).
- [ ] Article (Towards AI and mhabir.dev) links to the repo.
- [x] MCP server works over stdio: initialize, tools, prompts, resources, client roots. — `test/mcp.test.mjs` 3/3 (2026-12-06).
- [ ] Listed in the official MCP Registry (`mcp-publisher validate` + `publish`, after npm).
- [ ] Gemini CLI extension installs from GitHub (`gemini extensions install <repo>`).
- [ ] One-click MCP installs work in Cursor and VS Code.
