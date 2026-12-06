#!/usr/bin/env node
// AI Coding Harness Kit: build once, remember everything, ship consistently.
// Zero dependencies. Never overwrites your work without a backup.

import path from "node:path";
import * as core from "../lib/core.mjs";

const HELP = `AI Coding Harness Kit v${core.PKG.version}: build once, remember everything, ship consistently.
Persistent context for Claude Code, Codex, OpenCode, Cursor, Windsurf, Antigravity, Copilot and Gemini.

Usage
  npx ai-coding-harness-kit <command> [options]

Commands
  init [dir]          Add AGENTS.md, SESSION.md, CHECKLIST.md, HANDOFF.md (+ pointer files, skills)
  status [dir]        Objective, next action, open issues, latest changes, git drift
  log "<text>"        Add a dated entry to SESSION.md  (--kind=change|finding|issue|verification, --agent=Name)
  next "<text>"       Set SESSION.md › Next action
  doctor [dir]        Check the harness: missing files, placeholders, stale SESSION.md
  archive [dir]       Move old SESSION.md entries to .harness/archive/
  mcp                 Start the MCP server (stdio) for Cursor, Windsurf, Antigravity, VS Code, ...
  help                Show this help

Options
  --agents=<list>     init: ${Object.keys(core.AGENTS).join(",")} or all (default: auto-detect)
  --no-skills         init: do not copy the bundled skills
  --no-pointers       init: do not create/patch CLAUDE.md / GEMINI.md
  --force             init: replace existing harness files (old copies go to .harness/backup/)
  --dry-run           init, archive: show what would happen, change nothing
  --dir=<path>        log, next: project directory (default: current directory)

Docs: ${core.PKG.homepage}`;

function parseArgs(argv) {
  const args = { _: [], flags: {} };
  for (const a of argv) {
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq === -1) args.flags[a.slice(2)] = true;
      else args.flags[a.slice(2, eq)] = a.slice(eq + 1);
    } else if (a === "-h") args.flags.help = true;
    else if (a === "-v") args.flags.version = true;
    else args._.push(a);
  }
  return args;
}

async function main(argv) {
  const { _, flags } = parseArgs(argv);
  if (flags.version) return console.log(core.PKG.version), 0;
  const [command = "help", arg] = _;
  if (flags.help || command === "help") return console.log(HELP), 0;

  if (command === "mcp") {
    const { startMcpServer } = await import("../lib/mcp.mjs");
    startMcpServer();
    return null; // keep running
  }

  const ui = core.createUI({ color: process.stdout.isTTY && !process.env.NO_COLOR });
  const dirFlag = typeof flags.dir === "string" ? path.resolve(flags.dir) : process.cwd();
  let result;
  switch (command) {
    case "init":
      result = core.init(path.resolve(arg ?? "."), {
        agents: flags.agents,
        noSkills: flags["no-skills"],
        noPointers: flags["no-pointers"] || flags["no-claude-md"],
        force: flags.force,
        dryRun: flags["dry-run"],
      }, ui);
      ui.print(`
${ui.bold("Next")}
  1. Ask your agent: ${ui.green('"Use the harness-setup skill to fill in AGENTS.md for this repo."')}
  2. Commit the files: they are the project's memory.
  3. Start every session with: ${ui.green('"Read SESSION.md and continue."')}`);
      break;
    case "status":
      result = core.status(path.resolve(arg ?? "."), ui);
      break;
    case "log":
      result = core.logEntry(dirFlag, { kind: flags.kind ?? "change", text: arg, agent: flags.agent }, ui);
      break;
    case "next":
      result = core.setNext(dirFlag, arg, ui);
      break;
    case "doctor":
      result = core.doctor(path.resolve(arg ?? "."), ui);
      break;
    case "archive":
      result = core.archive(path.resolve(arg ?? "."), { dryRun: flags["dry-run"] }, ui);
      break;
    default:
      console.error(`Unknown command: ${command}\n`);
      console.log(HELP);
      return 1;
  }
  console.log(ui.text());
  return result.ok ? 0 : 1;
}

main(process.argv.slice(2)).then(
  (code) => {
    if (code !== null) process.exitCode = code;
  },
  (err) => {
    console.error(`harness-kit: ${err.message}`);
    process.exitCode = 1;
  }
);
