<p align="center">
  <img src="assets/banner.png" alt="AI Coding Harness Kit: AGENTS.md, SESSION.md, CHECKLIST.md and HANDOFF.md give Claude Code, Codex and OpenCode persistent memory between sessions" width="100%">
</p>

<h1 align="center">AI Coding Harness Kit</h1>

<p align="center"><b>Build once. Remember everything. Ship consistently.</b></p>

<p align="center">
A portable toolkit for persistent AI coding context, reusable skills, project workflows, and cross-session continuity.<br>
Works with <b>Claude Code</b>, <b>Codex</b>, <b>Cursor</b>, <b>Windsurf</b>, <b>Antigravity</b>, <b>GitHub Copilot</b>, <b>Gemini CLI</b>, <b>OpenCode</b>, and any MCP client.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/ai-coding-harness-kit"><img src="https://img.shields.io/npm/v/ai-coding-harness-kit?color=f5a524&label=npm" alt="npm version"></a>
  <a href="https://github.com/Mehedi-Hasan-Abir/ai-coding-harness-kit/actions/workflows/test.yml"><img src="https://github.com/Mehedi-Hasan-Abir/ai-coding-harness-kit/actions/workflows/test.yml/badge.svg" alt="tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/MCP-server-2ea8a0" alt="MCP server">
</p>

<p align="center">
  <a href="https://cursor.com/en/install-mcp?name=harness&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFpLWNvZGluZy1oYXJuZXNzLWtpdCIsIm1jcCJdfQ=="><img src="https://img.shields.io/badge/Cursor-Add%20MCP-111111?logo=cursor" alt="Add to Cursor"></a>
  <a href="https://insiders.vscode.dev/redirect/mcp/install?name=harness&config=%7B%22name%22%3A%22harness%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22ai-coding-harness-kit%22%2C%22mcp%22%5D%7D"><img src="https://img.shields.io/badge/VS%20Code-Install%20MCP-0098FF?logo=visualstudiocode" alt="Install in VS Code"></a>
  <a href="docs/INTEGRATIONS.md"><img src="https://img.shields.io/badge/Windsurf%20%C2%B7%20Antigravity%20%C2%B7%20Gemini%20%C2%B7%20Codex-setup-f5a524" alt="Setup for Windsurf, Antigravity, Gemini CLI, Codex"></a>
</p>

```bash
npx ai-coding-harness-kit init
```

---

## Why AI coding agents forget, and the fix

You spend an hour with a coding agent. It fixes the bug, finds the real cause of the failing test, and makes three decisions with you. The next morning a new session knows none of it. It repeats the same dead end, undoes yesterday's decision, and you explain the project again from scratch.

The model isn't the problem. **The agent has nowhere to keep its work.**

An **AI coding harness** is the instructions, memory and skills wrapped around the model so its work survives between sessions. This kit is one, made from four plain Markdown files that live in your repo. Every agent reads and updates them.

| File | What it holds | Updated |
| --- | --- | --- |
| [`AGENTS.md`](templates/AGENTS.md) | How to work here: project, code map, commands, conventions, and the workflow loop | Rarely |
| [`SESSION.md`](templates/SESSION.md) | Working memory: objective, changes, findings, failed attempts, issues, verification, next action | After every meaningful step |
| [`CHECKLIST.md`](templates/CHECKLIST.md) | Your deliverables or task list. Agents copy a summarized version of their own to-do list here, and an item is ticked only with evidence | Per deliverable or plan |
| [`HANDOFF.md`](templates/HANDOFF.md) | A five-minute starting point for the next agent, reviewer, or you in two months | When transferring work |

The most important one is **SESSION.md**.

## What it's for

- **Resume a project after months.** Open the repo and say *"read SESSION.md and continue"*. You get the objective, the decisions, what was tried and failed, and the next step.
- **Run several AI agents on one project.** Claude Code writes, Codex reviews, OpenCode takes over a refactor. They all share one record, so no work is repeated and no decision is overwritten.
- **Ship consistently.** CHECKLIST.md only counts verified behavior, so "I created the component" doesn't pass for "the upload flow works".
- **Hand off cleanly** to a teammate, a reviewer, or a different tool.
- **Reuse your setup on every project.** Same structure, fresh state.

## Quick start

All install options only add files and never overwrite your work.

**npx (recommended).** Adds the four files, a `CLAUDE.md` that imports `AGENTS.md`, and the skills:

```bash
npx ai-coding-harness-kit init                         # Claude Code + Codex + OpenCode
npx ai-coding-harness-kit init --agents=codex,opencode # pick your tools
```

**MCP server (Cursor, Windsurf, Antigravity, VS Code, Claude, Codex, any MCP client).** Gives the agent tools to read and update the harness (`harness_status`, `harness_log`, `harness_set_next`, `harness_handoff`, ...):

```json
{ "mcpServers": { "harness": { "command": "npx", "args": ["-y", "ai-coding-harness-kit", "mcp"] } } }
```

**Gemini CLI extension.** Bundles the MCP server, the skills and the context:

```bash
gemini extensions install https://github.com/Mehedi-Hasan-Abir/ai-coding-harness-kit
```

**Claude Code plugin.** Installs the skills in every project:

```text
/plugin marketplace add Mehedi-Hasan-Abir/ai-coding-harness-kit
/plugin install harness-kit@ai-coding-harness-kit
```

**skills.sh (Codex, OpenCode, Cursor and other agents).** Installs the five skills only:

```bash
npx skills add Mehedi-Hasan-Abir/ai-coding-harness-kit
```

**No Node.js.** Adds only the four files and CLAUDE.md:

```bash
curl -fsSL https://raw.githubusercontent.com/Mehedi-Hasan-Abir/ai-coding-harness-kit/main/install.sh | sh
```

```powershell
irm https://raw.githubusercontent.com/Mehedi-Hasan-Abir/ai-coding-harness-kit/main/install.ps1 | iex
```

**Manually.** Copy [`templates/`](templates) into your repo root.

Then ask your agent:

> Use the harness-setup skill to fill in AGENTS.md for this repo.

Commit the files. They are the project's memory.

## How the harness works

Every agent follows this loop in every session. It is written into `AGENTS.md`, so you never repeat it.

```
 ┌─ start ──────────────────────────────────────────────────────────┐
 │  read SESSION.md (objective · open issues · next action)         │
 │  read CHECKLIST.md, and HANDOFF.md if it was refreshed           │
 └──────────────────────────────┬───────────────────────────────────┘
                                ▼
 ┌─ work ───────────────────────────────────────────────────────────┐
 │  after each meaningful change or investigation (dead ends too):  │
 │  add a dated SESSION.md entry: what · where · why · how checked  │◀─┐
 └──────────────────────────────┬───────────────────────────────────┘  │
                                ▼                                      │
 ┌─ done means evidence ────────────────────────────────────────────┐  │
 │  tick a CHECKLIST.md item only after a check proves it           │──┘
 │  blocked items stay visible, with the reason                     │
 └──────────────────────────────┬───────────────────────────────────┘
                                ▼
 ┌─ stop ───────────────────────────────────────────────────────────┐
 │  update "Next action" · refresh HANDOFF.md if work remains       │
 └──────────────────────────────────────────────────────────────────┘
```

See a filled-in example in [`examples/document-mvp/`](examples/document-mvp): an invoice MVP built by Claude Code and Codex taking turns.

## Works with Claude Code, Codex, Cursor, Windsurf, Antigravity, Copilot, Gemini CLI and OpenCode

| Tool | Reads `AGENTS.md` | Skills folder used by `init` | MCP |
| --- | --- | --- | --- |
| **Claude Code** | via `CLAUDE.md` → `@AGENTS.md` | `.claude/skills/` or the plugin | ✓ |
| **Codex** | natively | `.agents/skills/` | ✓ |
| **Cursor** | natively | `.agents/skills/` | ✓ one-click |
| **Windsurf** | natively | `.windsurf/skills/` | ✓ |
| **Google Antigravity** | natively | `.agents/skills/` | ✓ |
| **GitHub Copilot** | natively | `.agents/skills/` | ✓ one-click |
| **Gemini CLI** | via `GEMINI.md` → `@AGENTS.md`, or the extension | extension or `.agents/skills/` | ✓ |
| **OpenCode** | natively | `.agents/skills/` | ✓ |
| Cline, Kiro, Zed, JetBrains, others | most do | copy `skills/` | ✓ |

`npx ai-coding-harness-kit init` wires up Claude Code and the `.agents/skills` tools by default, and adds Windsurf or Gemini when it finds their folders. `--agents=all` wires up everything. **Per-tool setup, including every MCP config: [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md).**

SESSION, CHECKLIST and HANDOFF are ordinary Markdown files. Any agent that can read a file can use them.

## Reusable skills

The files hold the state. The skills hold the procedures. They follow the open Agent Skills format (`SKILL.md`).

| Skill | Use it when |
| --- | --- |
| [`harness-setup`](skills/harness-setup/SKILL.md) | Starting a project or adopting the harness. Fills AGENTS.md from the real repo, not from guesses |
| [`harness-log`](skills/harness-log/SKILL.md) | After a change, an investigation, or a decision. What a useful SESSION entry looks like |
| [`harness-verify`](skills/harness-verify/SKILL.md) | Before saying "done". Ticks only what a check proves |
| [`harness-handoff`](skills/harness-handoff/SKILL.md) | Ending a session, switching agents, asking for review |
| [`harness-resume`](skills/harness-resume/SKILL.md) | Coming back after a break. Rebuilds context from the files and git, finds drift, reports before acting |

## Project workflows and prompts

Copy-paste prompts for each moment are in [`prompts/`](prompts):

- [MVP kickoff](prompts/mvp-kickoff.md): one prompt that starts the build and sets up the harness
- [Resume after a break, switch agents, run agents in parallel, verify before "done"](prompts/resume-and-switch.md)

## CLI

```text
npx ai-coding-harness-kit init [dir]      add the harness (safe: appends or skips, never clobbers)
  --agents=claude,codex,opencode             which tools to wire up (default: all)
  --no-skills                                files only
  --no-claude-md                             don't create or patch CLAUDE.md
  --force                                    replace harness files; old copies go to .harness/backup/
  --dry-run                                  show what would happen

npx ai-coding-harness-kit status [dir]    objective, next action, open issues, latest changes, git drift
npx ai-coding-harness-kit log "<text>"    dated SESSION.md entry (--kind=change|finding|issue|verification --agent=Name)
npx ai-coding-harness-kit next "<text>"   set SESSION.md › Next action

npx ai-coding-harness-kit doctor [dir]    missing files, template placeholders, missing sections,
                                          commits made since SESSION.md was last updated

npx ai-coding-harness-kit archive [dir]   move old SESSION.md entries to .harness/archive/,
                                          keeping objective, open issues and next action

npx ai-coding-harness-kit mcp             start the MCP server (stdio)
```

If you install it globally (`npm i -g ai-coding-harness-kit`), the short command is `harness-kit`. When `init` finds an existing `AGENTS.md`, it appends the workflow section and leaves the rest of your file alone. When it finds an existing `CLAUDE.md`, it appends one line, `@AGENTS.md`.

## Recommended skill packs by project type

The four files are the foundation. Add other packs when the work calls for them:

| Project | Add |
| --- | --- |
| Small script or bug fix | Nothing. A short SESSION entry and a 3-item checklist are enough |
| Backend API or service | One workflow pack: [Superpowers](https://github.com/obra/superpowers) or [Matt Pocock's skills](https://github.com/mattpocock/skills) |
| MVP with a UI | [Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) + [Webapp Testing](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) |
| Dataset, model, evals | [Hugging Face Skills](https://github.com/huggingface/skills) |
| MCP server | [MCP Builder](https://github.com/anthropics/skills/tree/main/skills/mcp-builder) |
| Long investigation | [Planning with Files](https://github.com/OthmanAdi/planning-with-files). Decide which file owns which state, so you don't end up with two progress logs |
| Your own repeated procedure | [Skill Creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator) |

## FAQ

### How do I give Claude Code memory between sessions?
Run `npx ai-coding-harness-kit init`. Claude Code loads `CLAUDE.md`, which imports `AGENTS.md`. That file tells the agent to read `SESSION.md` at the start of every session and update it as it works. Start new sessions with *"read SESSION.md and continue"*.

### Does this work for Codex and OpenCode too?
Yes. Both read `AGENTS.md` natively, and the skills install to `.agents/skills/`. The same files serve every agent, so you can switch tools in the middle of a project.

### Does it work in Cursor, Windsurf and Google Antigravity?
Yes. All three read `AGENTS.md` natively. `init` puts the skills where each one looks (`.agents/skills/`, or `.windsurf/skills/` for Windsurf), and the MCP server gives their agents tools to read and update the harness. See [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md).

### Is there an MCP server?
Yes: `npx -y ai-coding-harness-kit mcp`. It provides 7 tools (`harness_status`, `harness_log`, `harness_set_next`, `harness_handoff`, `harness_init`, `harness_doctor`, `harness_archive`), the skills as prompts, and the templates as resources. It has no dependencies and reads your workspace root from the client.

### How do I use multiple AI coding agents on one project?
Give each agent a separate task. Every agent logs its work to `SESSION.md` with its name, and uses `HANDOFF.md` when it passes work on. See the [parallel-agents prompt](prompts/resume-and-switch.md#several-agents-on-one-project-at-the-same-time).

### What is the difference between AGENTS.md and SESSION.md?
`AGENTS.md` holds durable facts: how to build, test and work in the repo. `SESSION.md` holds changing state: what happened, what was learned, and what comes next.

### Doesn't my tool already have memory?
Built-in memory is tied to one tool, one machine, and often one user. These files live in the repo. They are versioned with git, reviewed in PRs, and readable by every agent and every human.

### Should I commit the files?
Yes. Keep secrets out: name the environment variable, never its value.

### SESSION.md is getting long. What now?
Run `npx ai-coding-harness-kit archive`. Old entries move to `.harness/archive/`, and the objective, open issues and next action stay.

### Is this a framework?
No. It is four Markdown files, five skills and a small CLI with no dependencies. Delete it any time and you keep useful documentation.

## Background

I came to this setup after years of building AI-native software and using it with frontier models every day. The full story, with the reasoning behind each file:

- 📝 [The AI coding harness I reuse on every project: 4 files + skills](https://pub.towardsai.net/the-ai-coding-harness-i-reuse-on-every-project-4-files-skills-936cdd492c3e) (Towards AI)
- 🌐 [AI Coding Harness: 4 Files That Give Claude Code and OpenCode Memory](https://mhabir.dev/blog/ai-coding-harness/) (mhabir.dev)
- 🧩 [AI Coding Harness Kit case study](https://mhabir.dev/projects/ai-coding-harness-kit/) (how and why it's built this way)

This repo uses the kit on itself. Its own [AGENTS.md](AGENTS.md), [SESSION.md](SESSION.md) and [CHECKLIST.md](CHECKLIST.md) are live examples.

If the AI Coding Harness Kit saves you a re-explanation, a ⭐ helps other developers find it. Issues and PRs are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © [Mehedi Hasan Abir](https://mhabir.dev)
