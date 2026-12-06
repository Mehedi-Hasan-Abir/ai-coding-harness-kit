---
name: harness-setup
description: Set up or repair the four-file harness (AGENTS.md, SESSION.md, CHECKLIST.md, HANDOFF.md) in a repository so any coding agent can keep and recover project state between sessions. Use when starting a new project, adopting the harness in an existing repo, or when the harness files are missing, empty, or still contain template placeholders.
---

# Harness setup

Give the project a place to keep its work: four plain Markdown files at the repository root.

| File | Holds | Changes |
| --- | --- | --- |
| `AGENTS.md` | How to work here: project, code map, commands, conventions, the harness workflow | Rarely |
| `SESSION.md` | Working memory: objective, changes, findings, issues, verification, next action | Every meaningful step |
| `CHECKLIST.md` | What "done" means, with evidence per item | Per deliverable |
| `HANDOFF.md` | Starting point for the next agent or person | When transferring work |

## Procedure

1. **Inspect first.** Read the README, the package or build manifests, the CI config, and the top-level folders. List the existing instruction files (`AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `CONTRIBUTING.md`, ...). Preserve existing instructions and work. Never overwrite them.
2. **Create missing files.** If the CLI is available, run `npx ai-coding-harness-kit init --no-skills`. Otherwise create the files using the structure below.
3. **Fill AGENTS.md from evidence, not guesses.** Fill in the real commands (install, run, test, lint, build) from the manifests and CI. Write a short code map of the real folders and the boundaries between them. Keep the "Harness workflow" section. If AGENTS.md already existed, append that section rather than rewriting the file.
4. **Wire up Claude Code.** If the project uses Claude Code, `CLAUDE.md` must contain a line `@AGENTS.md` so both tools share one set of instructions. Append it to an existing CLAUDE.md. Do not replace that file.
5. **Seed SESSION.md.** Set "Current objective" from the user's request. Add a first dated entry under Changes, "Harness set up", and list any facts you inferred but could not confirm.
6. **Seed CHECKLIST.md.** It is the deliverables or task list. Once the work is planned, copy a summarized version of your task list into it: one line per item, each with an outcome and a way to confirm it.
7. **Verify.** Run at least one command you wrote into AGENTS.md (for example the test command) and record the result under SESSION.md › Verification. If you could not run it, write "not run" and give the reason.

## Required SESSION.md sections

`Current objective`, `Changes`, `Findings and decisions`, `Issues and review list`, `Verification`, `Next action`. Keep these exact headings, because tools and other agents look for them.

## Do not

- Copy SESSION, CHECKLIST, or HANDOFF content from another project. A new project starts with empty state.
- Put secrets, tokens, or personal data in any harness file. These files are meant to be committed.
- Pad AGENTS.md. If it no longer fits in one quick read, move the details into docs and link to them.
