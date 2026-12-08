---
name: harness-log
description: Record a change, investigation, finding, or decision in SESSION.md so the next session or agent can continue without repeating work. Use after any meaningful code change, debugging step, failed attempt, or decision in a repository that has a SESSION.md, and before ending a session.
---

# Logging to SESSION.md

SESSION.md is the project's memory. An entry should let someone who missed the session understand what happened and decide what to do next without opening the chat.

## When to write

- After a meaningful change: a feature, fix, refactor, dependency, or config change.
- After an investigation, **including dead ends.** "Tried X, it failed because Y" saves the next agent an hour.
- When a decision is made, or an assumption is adopted because the user was not available to ask.
- Before stopping, always: update "Next action".

## What a good entry contains

Date · what changed · where (files) · why · how it was checked.

Weak:

```
- Fixed parsing.
```

Useful:

```
- 2026-01-14 · Fixed EU invoice dates. `parser/dates.py` assumed US MM/DD; it now reads
  the document locale. Repro: tests/fixtures/invoice_eu.pdf gave 2026-03-04, now
  2026-04-03. Added test_eu_dates (passes). Did not check scanned PDFs (not run).
```

## Where things go

| Content | Section |
| --- | --- |
| Code or config changes | Changes (newest first) |
| Evidence, root causes, decisions, failed attempts | Findings and decisions |
| Bugs, open questions, items needing human review | Issues and review list (`[ ]` open, `[x]` resolved, `[~]` blocked) |
| Commands run and their actual output or result | Verification |
| The single next concrete step and any blocker | Next action |

## Rules

- Append. Never delete or rewrite another agent's entries. Mark issues resolved instead of removing them.
- Report only what you observed. A check you did not run is written as "not run".
- Keep entries short: link to files and commits rather than pasting large diffs or logs.
- When SESSION.md passes about 300 to 400 lines, archive older entries (`npx ai-coding-harness-kit archive`, or move them to `.harness/archive/` by hand), keeping the objective, open issues, and next action.
- Durable facts, such as a new command or a convention, also belong in AGENTS.md.
