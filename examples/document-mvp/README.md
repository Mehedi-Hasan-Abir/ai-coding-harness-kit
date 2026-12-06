# Example: document-processing MVP

These are the harness files from the middle of a real-shaped project: an invoice upload-and-extract MVP built over four days by Claude Code and Codex, taking turns.

What to notice:

- **SESSION.md** names the agent in each entry, logs a failed attempt (pdfplumber line items) so nobody tries it again, and marks an assumption that still needs the user's confirmation.
- **CHECKLIST.md** ticks only what was proven. "Built" is not "done", and the blocked deploy stays visible with its reason.
- **HANDOFF.md** is written for an agent with no chat history: exact commands, the exact file, and how to tell whether the next step worked.

AGENTS.md is left out here because it is project-specific. See [`templates/AGENTS.md`](../../templates/AGENTS.md).
