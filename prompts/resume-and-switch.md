# Everyday prompts

Short prompts for the moments where the harness helps most. They work in Claude Code, Codex, OpenCode, or any agent that reads AGENTS.md.

## Start of every session

```text
Read AGENTS.md, SESSION.md and CHECKLIST.md. Summarise the objective, open issues and
next action in five lines, then continue with the next action.
```

## Coming back after weeks or months

```text
I haven't touched this project in a while. Use the harness-resume skill: rebuild context
from the harness files and git history, re-run the checks in AGENTS.md, and tell me what
drifted before you change anything.
```

## Switching agents (Claude Code ↔ Codex ↔ OpenCode)

In the agent you are leaving:

```text
Use the harness-handoff skill. The next agent is [Codex/OpenCode/Claude Code] and has no
chat history. Make HANDOFF.md enough to start in five minutes.
```

In the agent you are switching to:

```text
Read HANDOFF.md, then SESSION.md. Confirm the current state with a quick check and
continue with the next action. Log what you do in SESSION.md.
```

## Several agents on one project at the same time

```text
Another agent is working in this repo in parallel. Before editing, read the latest
SESSION.md entries and claim your task under "Issues and review list" with your agent
name. Only touch files related to your task. Log every change with your agent name.
```

## Before saying "done"

```text
Use the harness-verify skill on CHECKLIST.md. Tick only what you can prove, and list
what failed or was not run.
```

## Starting the next project

```text
Set up the harness for this new repo with the harness-setup skill. Reuse the structure,
not the old state: SESSION, CHECKLIST and HANDOFF start empty.
```
