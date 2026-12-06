# MVP kickoff prompt

One prompt that starts the build and sets up the harness. Copy it and fill in the brackets.

```text
Build an MVP for [product] that helps [user] achieve [main outcome].
Use [stack]. The essential user journey is [steps].
For this version, exclude [out-of-scope features].

Inspect the repository first. Preserve existing instructions and work.
Create or update these files before implementation:

AGENTS.md — project structure, commands, conventions, and workflow.
SESSION.md — objective, change summaries, findings, decisions,
             every issue and its status, review list, verification,
             and next action.
CHECKLIST.md — MVP deliverables with acceptance criteria.
HANDOFF.md — current state, relevant files, remaining work,
             and instructions for the next agent.

Use the available skills relevant to this project: [selected skills].
If a requested skill is unavailable, say so and continue with a
clear plan. Ask about missing information only when it blocks work.
Record other assumptions in SESSION.md.

Build the smallest complete user journey first. After each meaningful
change or investigation, update SESSION.md. Verify deliverables with
appropriate checks; only mark checklist items complete with evidence.
Finish with run instructions, known gaps, and an updated handoff.
```

A working MVP still depends on a manageable scope, the environment, and checking the result. Keep reviewing as the work develops.
