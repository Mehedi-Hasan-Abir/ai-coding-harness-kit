# AGENTS.md

<!-- Project instructions for every coding agent (Claude Code, Codex, OpenCode, ...).
     Keep this file short enough to read at the start of every session.
     Facts that stay true live here. Things that change live in SESSION.md. -->

## Project

What this project does, who it is for, and its current stage (prototype, MVP, production).

## Code map

Where the main pieces live and the boundaries between them.

- `src/` — ...
- `tests/` — ...

Example for a service: API handlers → business logic → external services. Handlers never call external services directly.

## Commands

| Task | Command |
| --- | --- |
| Install | |
| Run locally | |
| Test | |
| Lint / typecheck | |
| Build | |

## Conventions and constraints

- Language, framework and style rules the agent must follow.
- What must never change without asking (public APIs, schemas, deploy config, ...).
- Failure behavior: what happens when a dependency times out, input is invalid, or a background job fails.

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
