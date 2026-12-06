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
- [x] Public GitHub repo with description, 20 topics, release v0.1.0.
- [x] `npx ai-coding-harness-kit init` works from npm. — 0.1.0 published 2026-12-06; a clean npx init and an MCP handshake from the registry both succeed.
- [ ] Plugin installs from the marketplace in a clean Claude Code session (`/plugin marketplace add Mehedi-Hasan-Abir/ai-coding-harness-kit`).
- [~] Article links to the repo. — mhabir.dev done (callout, "Get the kit" section, case study page). Towards AI story: the author must edit it on Medium.
- [x] MCP server works over stdio: initialize, tools, prompts, resources, client roots. — `test/mcp.test.mjs` 3/3 (2026-12-06).
- [ ] Listed in the official MCP Registry (`mcp-publisher validate` + `publish`, after npm).
- [ ] Gemini CLI extension installs from GitHub (`gemini extensions install <repo>`).
- [ ] One-click MCP installs work in Cursor and VS Code.
