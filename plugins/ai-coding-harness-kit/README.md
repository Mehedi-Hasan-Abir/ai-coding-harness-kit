# AI Coding Harness Kit

Five Claude skills that give coding agents persistent memory across sessions. They keep a project's state in four plain Markdown files in your repository: AGENTS.md (how to work here), SESSION.md (working memory), CHECKLIST.md (deliverables, ticked only with evidence) and HANDOFF.md (a starting point for the next agent or person).

## Skills

- harness-setup: create or repair the four files in a repository.
- harness-log: record changes, findings, failed attempts and decisions in SESSION.md.
- harness-verify: review CHECKLIST.md against real evidence and tick only what is proven.
- harness-handoff: write HANDOFF.md so another agent or person can pick up the work.
- harness-resume: rebuild context at the start of a session and check that the recorded state still holds.

## What it runs and fetches

This plugin is Markdown only. It ships no scripts, hooks, MCP servers or network calls, and it sends nothing anywhere. The skills tell Claude to read and edit files in your repository and to read git history for context. harness-setup and harness-log can also point to the optional `npx ai-coding-harness-kit` command from the open-source CLI, which you can decline.

## More

The full kit, with the CLI, an MCP server and setup for other agents (Codex, OpenCode, Cursor and more), is at https://github.com/Mehedi-Hasan-Abir/ai-coding-harness-kit. MIT licensed.
