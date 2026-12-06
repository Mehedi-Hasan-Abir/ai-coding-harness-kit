# Session

Started: 2026-12-06

## Current objective

Turn the harness from the article ("The AI coding harness I reuse on every project: 4 files + skills", Towards AI and mhabir.dev) into an installable open-source repo, then launch it.

## Changes

- 2026-12-06 · **Claude Code** · Rebrand to **AI Coding Harness Kit** (repo, npm and marketplace: `ai-coding-harness-kit`), tagline "Build once. Remember everything. Ship consistently." Rewrote the README for SEO: H1, tagline, badges, keyword headings, question-style FAQ. Updated package.json (description, 20 keywords, two binaries: `ai-coding-harness-kit` and `harness-kit`), the plugin and marketplace manifests, the CLI help, the skills and the installers. Added `assets/` (banner, social preview, icon, all rendered from `assets/src/*.html` with headless Edge) and `.claude-plugin/icon.png`.
- 2026-12-06 · **Claude Code** · Initial build. Templates were taken from the article's structure, with the workflow block marked so `init` can append it to existing AGENTS.md files. Added 5 skills, the CLI (`init`/`doctor`/`archive`), the plugin and marketplace manifests, install.sh and install.ps1, prompts, the `examples/document-mvp`, a CI matrix (3 OS × Node 20/22/24), the README, and MIT LICENSE.
- 2026-12-06 · **Claude Code** · Fixed install.sh: `fetch | sed > file` hid curl failures and created empty files. It now downloads to a temp file and exits 1 on failure.
- 2026-12-06 · **Claude Code** · Changed the test script to `node --test test/cli.test.mjs`. Directory and glob arguments fail on Windows (Node 24) and on Node <21.

## Findings and decisions

- 2026-12-06 · Name `harness-kit` chosen by the author, then replaced the same day with **AI Coding Harness Kit** / `ai-coding-harness-kit` (free on npm and GitHub on 2026-12-06).
- 2026-12-06 · Kept short internal names so nothing breaks: plugin name `harness-kit` (skills show as `/harness-kit:harness-setup` rather than a 30-character prefix), the `harness-kit:workflow` markers, and `.harness/`. Brand rules: `../harness-kit-launch/BRAND.md`.
- 2026-12-06 · The skills install to `.claude/skills` (Claude Code) and `.agents/skills` (Codex). OpenCode reads both, so `--agents=opencode` alone uses `.agents/skills`.
- 2026-12-06 · `claude plugin validate` reports `bin/` as a plugin bin. Harmless, so left as is.
- 2026-12-06 · PowerShell's `Invoke-RestMethod` rejects `file://` URLs, so install.ps1 was tested against a local HTTP server instead.

## Issues and review list

- [x] ~~Plugin icon missing~~. Added `.claude-plugin/icon.png` (1024 px), 2026-12-06.
- [ ] GitHub social preview must be uploaded by hand after the push (`assets/social-preview.png`).
- [ ] npm publish needs the author's `npm login`. Until then, only `npx github:Mehedi-Hasan-Abir/ai-coding-harness-kit` works.
- [ ] A demo GIF for the README (`init` → agent resumes from SESSION.md) would help adoption.
- [ ] CI has not run yet (repo not pushed).

## Verification

- 2026-12-06 · `npm test` → 8 passed, 0 failed (Windows, Node 24.18).
- 2026-12-06 · `claude plugin validate .` → passed; 5 skills detected.
- 2026-12-06 · install.sh: success path creates 5 files, `{{DATE}}` is filled, CLAUDE.md is appended to. Bad URL → exit 1, no files.
- 2026-12-06 · install.ps1, against a local HTTP server: same results, no BOM in the written files.
- 2026-12-06 · `npm pack --dry-run` → 16 files, 16.1 kB.
- macOS/Linux CLI runs: not run locally (covered by CI after push).

## Next action

Author reviews the repo → push to github.com/Mehedi-Hasan-Abir/ai-coding-harness-kit (public) → `npm login` and `npm publish` → launch, following `../harness-kit-launch/`.
