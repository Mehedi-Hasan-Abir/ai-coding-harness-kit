# Session

Started: 2026-12-06

## Current objective

Turn the harness from the article ("The AI coding harness I reuse on every project: 4 files + skills", Towards AI and mhabir.dev) into an installable open-source repo, then launch it.

## Changes

- 2026-12-06 · **Claude Code** · Released 0.1.0: npm `ai-coding-harness-kit` (published by the author; the registry showed only the `0.0.0-stage` placeholder for about 90 seconds before 0.1.0 appeared), GitHub release v0.1.0, README link to the new mhabir.dev case study. Portfolio deployed with the case study `/projects/ai-coding-harness-kit/` (SoftwareSourceCode JSON-LD), the article update and llms.txt.
- 2026-12-06 · **Claude Code** · Added a **zero-dependency MCP server** (`npx ai-coding-harness-kit mcp`). It has 7 tools, 6 prompts and the templates and skills as resources, and reads the workspace from client roots. Split the CLI into `lib/core.mjs` (shared) + `lib/mcp.mjs`, and added the CLI commands `status`, `log`, `next`. `init --agents` now covers cursor, copilot, antigravity, windsurf (`.windsurf/skills`) and gemini (`GEMINI.md` import); the default auto-detects. Added the Gemini CLI extension (`gemini-extension.json` + `GEMINI-EXTENSION.md`), the MCP Registry `server.json` + `mcpName`, `docs/INTEGRATIONS.md`, and Cursor/VS Code one-click links. At the author's request, CHECKLIST.md is now described as the deliverables or task list where agents copy a summarized version of their own task list (template, AGENTS workflow, setup skill, README, MCP instructions).
- 2026-12-06 · **Claude Code** · Rebrand to **AI Coding Harness Kit** (repo, npm and marketplace: `ai-coding-harness-kit`), tagline "Build once. Remember everything. Ship consistently." Rewrote the README for SEO: H1, tagline, badges, keyword headings, question-style FAQ. Updated package.json (description, 20 keywords, two binaries: `ai-coding-harness-kit` and `harness-kit`), the plugin and marketplace manifests, the CLI help, the skills and the installers. Added `assets/` (banner, social preview, icon, all rendered from `assets/src/*.html` with headless Edge) and `.claude-plugin/icon.png`.
- 2026-12-06 · **Claude Code** · Initial build. Templates were taken from the article's structure, with the workflow block marked so `init` can append it to existing AGENTS.md files. Added 5 skills, the CLI (`init`/`doctor`/`archive`), the plugin and marketplace manifests, install.sh and install.ps1, prompts, the `examples/document-mvp`, a CI matrix (3 OS × Node 20/22/24), the README, and MIT LICENSE.
- 2026-12-06 · **Claude Code** · Fixed install.sh: `fetch | sed > file` hid curl failures and created empty files. It now downloads to a temp file and exits 1 on failure.
- 2026-12-06 · **Claude Code** · Changed the test script to `node --test test/cli.test.mjs`. Directory and glob arguments fail on Windows (Node 24) and on Node <21.

## Findings and decisions

- 2026-12-06 · Name `harness-kit` chosen by the author, then replaced the same day with **AI Coding Harness Kit** / `ai-coding-harness-kit` (free on npm and GitHub on 2026-12-06).
- 2026-12-06 · Kept short internal names so nothing breaks: plugin name `harness-kit` (skills show as `/harness-kit:harness-setup` rather than a 30-character prefix), the `harness-kit:workflow` markers, and `.harness/`. Brand rules: `../harness-kit-launch/BRAND.md`.
- 2026-12-06 · The skills install to `.claude/skills` (Claude Code) and `.agents/skills` (Codex). OpenCode reads both, so `--agents=opencode` alone uses `.agents/skills`.
- 2026-12-06 · `claude plugin validate` reports `bin/` as a plugin bin. Harmless, so left as is.
- 2026-12-06 · Tool conventions checked against current docs: Antigravity reads `AGENTS.md`/`GEMINI.md`/`.agents/rules` (`.agent/` is legacy); Windsurf reads AGENTS.md, with skills in `.windsurf/skills/`; Cursor reads AGENTS.md and `.agents/skills`/`.cursor/skills`; VS Code Copilot reads `.agents/skills`, `.github/skills`, `.claude/skills`. The MCP Registry needs a description of 100 characters or fewer, and `mcpName` must equal the server.json name.
- 2026-12-06 · No Cursor plugin manifest: Cursor's plugin docs now redirect off-domain and couldn't be verified. Cursor is covered by AGENTS.md, `.agents/skills` and MCP. Revisit for the Cursor Marketplace.
- 2026-12-06 · The `packageArguments: [{type: positional, value: mcp}]` field in server.json is not shown in the quickstart. Run `mcp-publisher validate` before publishing (it could not run here: the auto-mode classifier blocked downloading external binaries, including the MCP Inspector).
- 2026-12-06 · PowerShell's `Invoke-RestMethod` rejects `file://` URLs, so install.ps1 was tested against a local HTTP server instead.

## Issues and review list

- [x] ~~Plugin icon missing~~. Added `.claude-plugin/icon.png` (1024 px), 2026-12-06.
- [ ] GitHub social preview must be uploaded by hand after the push (`assets/social-preview.png`).
- [ ] npm publish needs the author's `npm login`. Until then, only `npx github:Mehedi-Hasan-Abir/ai-coding-harness-kit` works.
- [ ] A demo GIF for the README (`init` → agent resumes from SESSION.md) would help adoption.
- [x] ~~CI has not run yet~~. 9/9 green on 2026-12-06, after the author cleared a stale GitHub billing lock that had blocked Actions account-wide since at least 2026-12-03.

## Verification

- 2026-12-06 · `npm test` → 13 passed (10 CLI, 3 MCP protocol: initialize/list/call/prompts/resources, client roots). `claude plugin validate . --profile directory` → nothing to report. `npm pack --dry-run` → 19 files, 24.8 kB.
- Live clients (Cursor, Windsurf, Antigravity, Gemini extension): not run. They are not installed, or installing would change the author's global config.
- 2026-12-06 · `npm test` → 8 passed, 0 failed (Windows, Node 24.18).
- 2026-12-06 · `claude plugin validate .` → passed; 5 skills detected.
- 2026-12-06 · install.sh: success path creates 5 files, `{{DATE}}` is filled, CLAUDE.md is appended to. Bad URL → exit 1, no files.
- 2026-12-06 · install.ps1, against a local HTTP server: same results, no BOM in the written files.
- 2026-12-06 · `npm pack --dry-run` → 16 files, 16.1 kB.
- macOS/Linux CLI runs: not run locally (covered by CI after push).

## Next action

Author: (1) publish to the official MCP Registry (`mcp-publisher validate`, `login github`, `publish`); (2) upload `assets/social-preview.png` in the repo settings; (3) add the open-source callout to the Towards AI story; (4) request indexing for the two mhabir.dev URLs. Then launch: Show HN / Reddit / X / LinkedIn from `../harness-kit-launch/`.
