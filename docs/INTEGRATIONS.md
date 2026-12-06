# Install the AI Coding Harness Kit in every AI coding tool

The kit reaches each tool in up to three ways. Use as many as your tool supports:

1. **Files.** `AGENTS.md` and the other harness files in your repo. Almost every tool reads `AGENTS.md` natively.
2. **Skills.** `SKILL.md` procedures (setup, log, verify, handoff, resume) placed in the folder your tool scans.
3. **MCP server.** Tools any MCP client can call (`harness_status`, `harness_log`, `harness_set_next`, `harness_handoff`, `harness_init`, `harness_doctor`, `harness_archive`), plus the skills as MCP prompts and slash commands.

```bash
npx ai-coding-harness-kit init --agents=all   # files + skills for every tool below
```

**MCP server config.** The same JSON works in most clients:

```json
{
  "mcpServers": {
    "harness": {
      "command": "npx",
      "args": ["-y", "ai-coding-harness-kit", "mcp"]
    }
  }
}
```

> **Windows:** if a client fails to start `npx`, use `"command": "cmd", "args": ["/c", "npx", "-y", "ai-coding-harness-kit", "mcp"]`.
> If a client does not share your workspace folder with MCP servers, the tools accept a `dir` argument, or set `"env": { "HARNESS_PROJECT_DIR": "/path/to/project" }`.

---

## Support at a glance

| Tool | Reads `AGENTS.md` | Skills folder used by `init` | MCP |
| --- | --- | --- | --- |
| Claude Code | via `CLAUDE.md` → `@AGENTS.md` | `.claude/skills/` (or the plugin) | ✓ |
| Codex | ✓ | `.agents/skills/` | ✓ |
| OpenCode | ✓ | `.agents/skills/` | ✓ |
| Cursor | ✓ | `.agents/skills/` | ✓ |
| Windsurf | ✓ | `.windsurf/skills/` | ✓ |
| Google Antigravity | ✓ (also `GEMINI.md`, `.agents/rules/`) | `.agents/skills/` | ✓ |
| GitHub Copilot (VS Code, CLI, cloud agent) | ✓ | `.agents/skills/` | ✓ |
| Gemini CLI | via `GEMINI.md` → `@AGENTS.md`, or the extension | `.agents/skills/` or the extension | ✓ |
| Cline, Kiro, Zed, JetBrains AI, Amp, others | most do; check your tool's docs | copy `skills/` where your tool looks | ✓ |

Tool support changes quickly. If a tool doesn't pick something up, check its current docs for the instruction file and skills folder it reads.

---

## Claude Code

```bash
npx ai-coding-harness-kit init --agents=claude
claude mcp add harness -- npx -y ai-coding-harness-kit mcp      # optional MCP tools
```

You can also install the skills globally as a plugin:

```text
/plugin marketplace add Mehedi-Hasan-Abir/ai-coding-harness-kit
/plugin install harness-kit@ai-coding-harness-kit
```

## Codex

```bash
npx ai-coding-harness-kit init --agents=codex
codex mcp add harness -- npx -y ai-coding-harness-kit mcp
```

Or add this to `~/.codex/config.toml`:

```toml
[mcp_servers.harness]
command = "npx"
args = ["-y", "ai-coding-harness-kit", "mcp"]
```

## OpenCode

```bash
npx ai-coding-harness-kit init --agents=opencode
```

`opencode.json`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "harness": { "type": "local", "command": ["npx", "-y", "ai-coding-harness-kit", "mcp"], "enabled": true }
  }
}
```

## Cursor

```bash
npx ai-coding-harness-kit init --agents=cursor
```

One-click MCP install: [Add to Cursor](https://cursor.com/en/install-mcp?name=harness&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsImFpLWNvZGluZy1oYXJuZXNzLWtpdCIsIm1jcCJdfQ==). Or add the MCP JSON above to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global).

## Windsurf

```bash
npx ai-coding-harness-kit init --agents=windsurf
```

MCP: Cascade → MCP servers → *View raw config*, or edit `~/.codeium/windsurf/mcp_config.json`, and add the MCP JSON above.

## Google Antigravity

```bash
npx ai-coding-harness-kit init --agents=antigravity
```

Antigravity reads `AGENTS.md` and `.agents/skills/`. MCP: Agent panel → ⋯ → *MCP Servers* → *Manage MCP Servers* → *View raw config*, then add the MCP JSON above.

## GitHub Copilot (VS Code)

```bash
npx ai-coding-harness-kit init --agents=copilot
code --add-mcp "{\"name\":\"harness\",\"command\":\"npx\",\"args\":[\"-y\",\"ai-coding-harness-kit\",\"mcp\"]}"
```

One-click MCP install: [Install in VS Code](https://insiders.vscode.dev/redirect/mcp/install?name=harness&config=%7B%22name%22%3A%22harness%22%2C%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22ai-coding-harness-kit%22%2C%22mcp%22%5D%7D). Or add it to `.vscode/mcp.json` under `"servers"`.

## Gemini CLI

Install the extension. It bundles the MCP server, the skills and the harness context:

```bash
gemini extensions install https://github.com/Mehedi-Hasan-Abir/ai-coding-harness-kit
```

Or use files only: `npx ai-coding-harness-kit init --agents=gemini` (creates a `GEMINI.md` that imports `AGENTS.md`).

## Cline, Kiro, Zed, JetBrains and other MCP clients

Add the MCP JSON above in the tool's MCP settings, for example `.kiro/settings/mcp.json` for Kiro, or *Settings → Tools → MCP* in JetBrains. Then run `npx ai-coding-harness-kit init` so the files exist in your repo.

---

## MCP reference

| Tool | What it does |
| --- | --- |
| `harness_status` | Objective, next action, open issues, latest changes, checklist counts, git drift. Call it first. |
| `harness_log` | Dated entry in SESSION.md: `change`, `finding`, `issue`, or `verification` |
| `harness_set_next` | Replace SESSION.md › Next action |
| `harness_handoff` | Rewrite HANDOFF.md (the previous one is backed up) |
| `harness_init` | Add the harness to a project. Never overwrites existing files |
| `harness_doctor` | Missing files, placeholders, stale SESSION.md |
| `harness_archive` | Move old SESSION entries to `.harness/archive/` |

**Prompts** (slash commands in clients that support MCP prompts): `harness-setup`, `harness-log`, `harness-verify`, `harness-handoff`, `harness-resume`, `mvp-kickoff`.
**Resources:** `harness://templates/*` and `harness://skills/*`.
