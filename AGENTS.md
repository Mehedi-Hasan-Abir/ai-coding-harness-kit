# AGENTS.md

This repository uses its own harness.

## Project

The AI Coding Harness Kit (repo and npm: `ai-coding-harness-kit`, CLI alias `harness-kit`) is a set of four Markdown files (AGENTS.md, SESSION.md, CHECKLIST.md, HANDOFF.md) plus skills and a zero-dependency CLI. Together they give coding agents memory between sessions. It is distributed through npm (`npx ai-coding-harness-kit`), as a Claude Code plugin, and through curl/irm installers. Stage: 0.1.0, before the public launch.

## Code map

- `templates/`: the files `init` copies into a user's repo. `AGENTS.md` holds the workflow block between `harness-kit:workflow:start/end` markers, and the CLI extracts that block.
- `skills/<name>/SKILL.md`: Agent Skills (setup, log, verify, handoff, resume). The same folder serves the npm package, `init`, and the Claude plugin.
- `bin/cli.mjs`: the CLI (`init`, `doctor`, `archive`). Node ≥18.17, ESM, no dependencies.
- `test/cli.test.mjs`: `node:test` suite that runs the CLI in temp dirs.
- `.claude-plugin/`: `plugin.json` and `marketplace.json`. The plugin root is the repo root.
- `install.sh`, `install.ps1`: installers for people without Node. Templates only.
- `prompts/`, `examples/`: documentation.

## Commands

| Task | Command |
| --- | --- |
| Install | none (no dependencies) |
| Run locally | `node bin/cli.mjs init <tmp-dir>` |
| Test | `npm test` |
| Validate plugin | `claude plugin validate .` |
| Package check | `npm pack --dry-run` |

## Conventions and constraints

- `init` must never destroy user content. It skips, appends inside markers, or backs up to `.harness/backup/` before `--force`.
- No runtime dependencies. Keep the CLI to a single file.
- The SESSION.md section names are an interface, because `doctor` and `archive` parse them. Change them only together with the CLI and the tests.
- Keep the version in sync in `package.json`, `.claude-plugin/plugin.json` and `CHANGELOG.md`.
- The installers must fail loudly and leave nothing behind when a download fails.

<!-- harness-kit:workflow:start -->
## Harness workflow

This project keeps its working state in four files. Every agent, in every session, follows this loop:

1. **Start:** read `SESSION.md` (current objective, open issues, next action) and `CHECKLIST.md`. If `HANDOFF.md` was refreshed after the last SESSION entry, read it first.
   **Plan:** `CHECKLIST.md` is the deliverables or task list. When you plan work, copy a summarized version of your task list into it, one line per item, with how it will be confirmed.
2. **While working:** after each meaningful change or investigation, including dead ends, add a dated entry to `SESSION.md`: what changed, where, why, and how it was checked.
3. **Done means evidence:** tick a `CHECKLIST.md` item only after a check confirms the behavior. Blocked items stay visible with their reason.
4. **Before stopping:** update "Next action" in `SESSION.md`. If work remains, or another agent or person will continue, refresh `HANDOFF.md`.

Rules:

- Never delete another agent's entries. Move old entries to an archive instead.
- Mark checks you did not run as "not run". Never report a result you did not observe.
- Durable project facts go in `AGENTS.md`; changing state goes in `SESSION.md`.
<!-- harness-kit:workflow:end -->
