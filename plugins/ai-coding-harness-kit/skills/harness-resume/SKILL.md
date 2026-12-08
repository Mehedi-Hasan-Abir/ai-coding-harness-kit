---
name: harness-resume
description: Resume work on a project that uses the harness (AGENTS.md, SESSION.md, CHECKLIST.md, HANDOFF.md) after a break, a new session, or a switch from another agent. Rebuild the context from the files and from git, check that the recorded state still holds, and report before changing anything. Use at the start of a session, or when the user says "continue", "where were we", or "pick this up".
---

# Resume

The files describe the project as it was. Your first job is to find out how it is now.

## Procedure

1. **Read in this order:** `AGENTS.md`, then `HANDOFF.md` (if it was refreshed after the last SESSION entry), then `SESSION.md` (objective, open issues, next action, latest entries), then `CHECKLIST.md`.
2. **Check what changed since the record.** In a git repo:
   - `git log --oneline -15` and `git status`
   - `git log -1 --format=%cd -- SESSION.md` to see when SESSION.md was last committed. Any commits after that are work the harness does not know about. Read their messages and diffs.
3. **Re-verify cheaply.** Run the install and test commands from AGENTS.md. Dependencies, tools, and APIs drift during a long break, so do not trust an old "passing".
4. **Report before acting.** Give the user a short summary:
   - Objective: ...
   - Done (verified now): ...
   - Open or blocked: ...
   - Drift found: unrecorded commits, failing checks, outdated dependencies
   - Proposed next action: ... (from SESSION.md, or a corrected one)
5. **Log the resume.** Add a SESSION.md entry: "Resumed <date>", what you verified, and any drift. Then continue with the agreed next action.

## Rules

- If the files and the code disagree, the code is the truth. Record the mismatch in SESSION.md and fix the files.
- Do not redo work marked as a failed attempt unless something has changed. Say what changed.
- If the harness files are missing or still template placeholders, use the harness-setup skill instead.
