# AI Coding Harness Kit

When the current project has harness files at its root (`AGENTS.md`, `SESSION.md`, `CHECKLIST.md`, `HANDOFF.md`), follow this loop:

1. **Start:** read `AGENTS.md`, then `SESSION.md` (objective, open issues, next action) and `CHECKLIST.md`. Read `HANDOFF.md` if it was refreshed after the last SESSION entry. The `harness_status` tool summarises all of this.
2. **While working:** after each meaningful change or investigation, including dead ends, log a dated entry with the `harness_log` tool (or edit `SESSION.md`): what changed, where, why, and how it was checked.
3. **Plan in CHECKLIST.md:** it is the deliverables or task list. Copy a summarized version of your task list there, one line per item, with how each will be confirmed.
4. **Done means evidence:** tick a `CHECKLIST.md` item only after a check confirms the behavior.
5. **Before stopping:** set the next action with `harness_set_next`. If work remains, write `HANDOFF.md` with `harness_handoff`.

If the project has no harness files and the user wants one, use the `harness_init` tool or the `harness-setup` skill.
Never report a check you did not run, and never put secrets in these files.
