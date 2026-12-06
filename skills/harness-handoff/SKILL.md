---
name: harness-handoff
description: Write or refresh HANDOFF.md so another agent (Claude Code, Codex, OpenCode, ...), a developer, a reviewer, or the same person months later can pick up the work immediately. Use when ending a session with work remaining, switching agents or tools, asking for review, or when the user says "hand off", "wrap up", or "I'll continue later".
---

# Handoff

The reader has no chat history. HANDOFF.md must be enough to start working within five minutes.

## Procedure

1. Bring SESSION.md up to date first (use the harness-log skill). The handoff summarises it and does not replace it.
2. Run the verification commands you can run cheaply, so the state you report is current rather than remembered.
3. Rewrite HANDOFF.md (replace the previous handoff; the history lives in SESSION.md):

```
# Handoff

Updated: <date> · From: <agent/tool> · To: <next agent, reviewer, or "future me">

## Objective and current state
One paragraph: the goal, what works now, what does not.

## Relevant files and decisions
- `path` — why it matters
- Key decisions: see SESSION.md › Findings and decisions (<dates>)

## Remaining issues and verification gaps
- What is unfinished, what is failing, what was never checked

## Next action
The first concrete step, and how to tell that it worked.
```

4. Make the next action concrete and checkable. "Continue the work" is not an action. "Reproduce the unsupported-file upload in the browser, fix the 500 in `upload.ts`, and confirm it shows the error toast" is.
5. If any environment detail matters (an env var, a running service, test data, a branch name), state it explicitly.

## Rules

- No secrets in the handoff. Name the env var and leave out its value.
- Do not overstate progress. Unverified work is listed as unverified.
- If the user is switching tools, mention anything tool-specific the next agent may lack (a plugin, an MCP server, a skill).
