# harness-kit

**Four Markdown files that give Claude Code, Codex and OpenCode memory between sessions.**

```bash
npx harness-kit init
```

You spend an hour with a coding agent. It fixes the bug, finds the real cause of the failing test, and makes three decisions with you. The next morning a new session knows none of it. It repeats the same dead end, undoes yesterday's decision, and you explain the project again from scratch.

The model isn't the problem. The agent has nowhere to keep its work. **harness-kit gives it one place to keep it: four plain files in your repo that every agent reads and updates.**

| File | What it holds | Updated |
| --- | --- | --- |
| [`AGENTS.md`](templates/AGENTS.md) | How to work here: project, code map, commands, conventions, and the workflow loop below | Rarely |
| [`SESSION.md`](templates/SESSION.md) | Working memory: objective, changes, findings, failed attempts, issues, verification, next action | After every meaningful step |
| [`CHECKLIST.md`](templates/CHECKLIST.md) | What "done" means. An item is ticked only with evidence | Per deliverable |
| [`HANDOFF.md`](templates/HANDOFF.md) | A five-minute starting point for the next agent, reviewer, or you in two months | When transferring work |

The most important one is **SESSION.md**.

## Where it helps

- **Coming back after months.** Open the repo and say *"read SESSION.md and continue"*. You get the objective, the decisions, what was tried and failed, and the next step.
- **Several agents on one project.** Claude Code writes, Codex reviews, OpenCode takes over a refactor. They all read and write the same files, so nobody repeats work or overwrites someone else's decisions.
- **"Is it done?"** CHECKLIST.md only counts verified behavior, so "I created the component" doesn't pass for "the upload flow works".
- **Handing off** to a teammate, a reviewer, or a different tool.

## Install

Pick one. All of them only add files and never overwrite your work.

**npx (recommended).** Adds the four files, a `CLAUDE.md` that imports `AGENTS.md`, and the skills:

```bash
npx harness-kit init                       # all agents
npx harness-kit init --agents=codex,opencode
npx github:Mehedi-Hasan-Abir/harness-kit init   # straight from GitHub
```

**Claude Code plugin.** Installs the skills globally, in every project:

```text
/plugin marketplace add Mehedi-Hasan-Abir/harness-kit
/plugin install harness-kit@harness-kit
```

**No Node.js.** Adds only the four files and CLAUDE.md:

```bash
curl -fsSL https://raw.githubusercontent.com/Mehedi-Hasan-Abir/harness-kit/main/install.sh | sh
```

```powershell
irm https://raw.githubusercontent.com/Mehedi-Hasan-Abir/harness-kit/main/install.ps1 | iex
```

**Manually.** Copy the files from [`templates/`](templates) into your repo root.

Then ask your agent:

> Use the harness-setup skill to fill in AGENTS.md for this repo.

Commit the files. They are the project's memory.

## The loop

Every agent follows this in every session. It is written into `AGENTS.md`, so you don't have to repeat it.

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

See a filled-in example in [`examples/document-mvp/`](examples/document-mvp).

## Works with

| | Reads `AGENTS.md` | Skills folder |
| --- | --- | --- |
| **Codex** | natively | `.agents/skills/` |
| **OpenCode** | natively | `.agents/skills/`, `.claude/skills/` |
| **Claude Code** | through `CLAUDE.md` → `@AGENTS.md` (created by `init`) | `.claude/skills/` or the plugin |
| Cursor, Gemini CLI, Aider, others | most read `AGENTS.md`. Check your tool's docs | copy `skills/` where your tool looks |

SESSION, CHECKLIST and HANDOFF are ordinary Markdown files. Any agent that can read a file can use them. Tool support changes quickly, so confirm which instruction file your agent actually loads.

## Skills

The files hold the state. The skills hold the procedures. They follow the open Agent Skills format (`SKILL.md`).

| Skill | Use it when |
| --- | --- |
| [`harness-setup`](skills/harness-setup/SKILL.md) | Starting a project or adopting the harness. Fills AGENTS.md from the real repo, not from guesses |
| [`harness-log`](skills/harness-log/SKILL.md) | After a change, an investigation, or a decision. What a useful SESSION entry looks like |
| [`harness-verify`](skills/harness-verify/SKILL.md) | Before saying "done". Ticks only what a check proves |
| [`harness-handoff`](skills/harness-handoff/SKILL.md) | Ending a session, switching agents, asking for review |
| [`harness-resume`](skills/harness-resume/SKILL.md) | Coming back after a break. Rebuilds context from the files and git, finds drift, reports before acting |

Copy-paste prompts for each moment, including switching between Claude Code, Codex and OpenCode, are in [`prompts/`](prompts). The [MVP kickoff prompt](prompts/mvp-kickoff.md) starts a build and sets up the harness in one message.

## CLI

```text
npx harness-kit init [dir]      add the harness (safe: appends or skips, never clobbers)
  --agents=claude,codex,opencode   which tools to wire up (default: all)
  --no-skills                      files only
  --no-claude-md                   don't create or patch CLAUDE.md
  --force                          replace harness files; old copies go to .harness/backup/
  --dry-run                        show what would happen

npx harness-kit doctor [dir]    missing files, template placeholders, missing sections,
                                commits made since SESSION.md was last updated

npx harness-kit archive [dir]   move old SESSION.md entries to .harness/archive/,
                                keeping objective, open issues and next action
```

If `init` finds an existing `AGENTS.md`, it appends the workflow section and leaves the rest of your file alone. If it finds an existing `CLAUDE.md`, it appends one line, `@AGENTS.md`.

## Add skill packs for the project in front of you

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

**Doesn't my tool already have memory?** Built-in memory is tied to one tool, one machine, and often one user. These files live in the repo. They are versioned with git, reviewed in PRs, and readable by every agent and every human.

**Should I commit them?** Yes. Keep secrets out: name the environment variable, never its value.

**SESSION.md is getting long.** Run `npx harness-kit archive`. Old entries move to `.harness/archive/`, and the objective, open issues and next action stay.

**New project?** Reuse the structure, not the state. Run `init` in the new repo. Old SESSION entries should never become a new project's context.

**Is this a framework?** No. It is four Markdown files and a few skills. Delete it any time and you keep useful documentation.

## Background

I came to this setup after years of building AI-native software and using it with frontier models every day. The full story, with the reasoning behind each file:

- 📝 [The AI coding harness I reuse on every project: 4 files + skills](https://pub.towardsai.net/the-ai-coding-harness-i-reuse-on-every-project-4-files-skills-936cdd492c3e) (Towards AI)
- 🌐 [Same article on mhabir.dev](https://mhabir.dev/blog/ai-coding-harness/)

This repo uses harness-kit on itself. Its own [AGENTS.md](AGENTS.md), [SESSION.md](SESSION.md) and [CHECKLIST.md](CHECKLIST.md) are live examples.

If harness-kit saves you a re-explanation, a ⭐ helps others find it. Issues and PRs are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © Mehedi Hasan Abir
