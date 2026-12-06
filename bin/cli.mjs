#!/usr/bin/env node
// AI Coding Harness Kit: build once, remember everything, ship consistently.
// Zero dependencies. Never overwrites your work without a backup.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATES = path.join(ROOT, "templates");
const SKILLS = path.join(ROOT, "skills");
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));

const CORE = ["AGENTS.md", "SESSION.md", "CHECKLIST.md", "HANDOFF.md"];
const MARK_START = "<!-- harness-kit:workflow:start -->";
const MARK_END = "<!-- harness-kit:workflow:end -->";
const AGENTS = ["claude", "codex", "opencode"];
// Claude Code reads .claude/skills; Codex reads .agents/skills; OpenCode reads both.
const SKILL_DIRS = { claude: ".claude/skills", codex: ".agents/skills" };
const SESSION_SECTIONS = [
  "Current objective",
  "Changes",
  "Findings and decisions",
  "Issues and review list",
  "Verification",
  "Next action",
];
const CARRY_OVER = new Set(["Current objective", "Issues and review list", "Next action"]);

const HELP = `AI Coding Harness Kit v${PKG.version}: build once, remember everything, ship consistently.
Persistent context for Claude Code, Codex and OpenCode in four Markdown files.

Usage
  npx ai-coding-harness-kit <command> [dir] [options]

Commands
  init      Add AGENTS.md, SESSION.md, CHECKLIST.md, HANDOFF.md (+ CLAUDE.md, skills)
  doctor    Check the harness: missing files, placeholders, stale SESSION.md
  archive   Move old SESSION.md entries to .harness/archive/, keep objective/issues/next
  help      Show this help

Options (init)
  --agents=<list>   claude,codex,opencode (default: all three)
  --no-skills       Do not copy the bundled skills
  --no-claude-md    Do not create/patch CLAUDE.md
  --force           Replace existing harness files (old copies go to .harness/backup/)
  --dry-run         Show what would happen, change nothing

Docs: ${PKG.homepage}`;

// ---------- small helpers ----------

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code, s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
const green = (s) => paint(32, s);
const yellow = (s) => paint(33, s);
const red = (s) => paint(31, s);
const dim = (s) => paint(2, s);
const bold = (s) => paint(1, s);

const today = () => new Date().toISOString().slice(0, 10);
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const read = (p) => fs.readFileSync(p, "utf8");
const exists = (p) => fs.existsSync(p);

function parseArgs(argv) {
  const args = { _: [], flags: {} };
  for (const a of argv) {
    if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split("=");
      args.flags[k] = v === undefined ? true : v;
    } else if (a === "-h") args.flags.help = true;
    else if (a === "-v") args.flags.version = true;
    else args._.push(a);
  }
  return args;
}

function makeIO(dryRun) {
  const log = [];
  return {
    log,
    write(file, content, label) {
      if (!dryRun) {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, content);
      }
      log.push([label, file]);
    },
    copyDir(src, dest, label) {
      if (!dryRun) fs.cpSync(src, dest, { recursive: true });
      log.push([label, dest]);
    },
    backup(file, root) {
      const dest = path.join(root, ".harness", "backup", `${path.basename(file)}.${stamp()}`);
      if (!dryRun) {
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(file, dest);
      }
      log.push(["backup", dest]);
    },
    skip(file, why) {
      log.push([`skip`, `${file} ${dim(`(${why})`)}`]);
    },
  };
}

function printLog(log, root, dryRun) {
  const tag = {
    create: green("+ create "),
    append: yellow("~ append "),
    replace: yellow("~ replace"),
    backup: dim("  backup "),
    skip: dim("· skip   "),
  };
  for (const [label, target] of log) {
    const rel = target.startsWith(root) ? path.relative(root, target) || "." : target;
    console.log(`  ${tag[label] ?? label} ${rel}`);
  }
  if (dryRun) console.log(yellow("\n  Dry run: nothing was written."));
}

function workflowBlock() {
  const t = read(path.join(TEMPLATES, "AGENTS.md"));
  return t.slice(t.indexOf(MARK_START), t.indexOf(MARK_END) + MARK_END.length);
}

function fillTemplate(name) {
  return read(path.join(TEMPLATES, name)).replaceAll("{{DATE}}", today());
}

function parseAgents(value) {
  if (value === undefined || value === true) return [...AGENTS];
  const list = String(value)
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const bad = list.filter((a) => !AGENTS.includes(a));
  if (bad.length) throw new Error(`Unknown agent(s): ${bad.join(", ")}. Use: ${AGENTS.join(", ")}`);
  return list;
}

function skillTargets(agents) {
  const dirs = new Set();
  if (agents.includes("claude")) dirs.add(SKILL_DIRS.claude);
  if (agents.includes("codex")) dirs.add(SKILL_DIRS.codex);
  // OpenCode reads .claude/skills and .agents/skills; only add one if nothing covers it yet.
  if (agents.includes("opencode") && dirs.size === 0) dirs.add(SKILL_DIRS.codex);
  return [...dirs];
}

function git(root, args) {
  try {
    return execFileSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

function splitSections(md) {
  // Returns { head, sections: [{title, body}] } split on "## " headings.
  const parts = md.split(/^## /m);
  const head = parts.shift();
  const sections = parts.map((p) => {
    const nl = p.indexOf("\n");
    return { title: (nl === -1 ? p : p.slice(0, nl)).trim(), body: nl === -1 ? "" : p.slice(nl + 1) };
  });
  return { head, sections };
}

// ---------- commands ----------

function init(root, flags) {
  const dryRun = Boolean(flags["dry-run"]);
  const force = Boolean(flags.force);
  const agents = parseAgents(flags.agents);
  const io = makeIO(dryRun);

  if (!dryRun) fs.mkdirSync(root, { recursive: true });

  for (const name of CORE) {
    const file = path.join(root, name);
    if (!exists(file)) {
      io.write(file, fillTemplate(name), "create");
    } else if (force) {
      io.backup(file, root);
      io.write(file, fillTemplate(name), "replace");
    } else if (name === "AGENTS.md" && !read(file).includes(MARK_START)) {
      const current = read(file).replace(/\s*$/, "");
      io.write(file, `${current}\n\n${workflowBlock()}\n`, "append");
    } else {
      io.skip(file, "exists");
    }
  }

  if (agents.includes("claude") && !flags["no-claude-md"]) {
    const file = path.join(root, "CLAUDE.md");
    if (!exists(file)) {
      io.write(file, fillTemplate("CLAUDE.md"), "create");
    } else if (!/^@AGENTS\.md\s*$/m.test(read(file))) {
      const current = read(file).replace(/\s*$/, "");
      io.write(file, `${current}\n\n@AGENTS.md\n`, "append");
    } else {
      io.skip(file, "already imports AGENTS.md");
    }
  }

  if (!flags["no-skills"]) {
    const skills = fs.readdirSync(SKILLS).filter((d) => exists(path.join(SKILLS, d, "SKILL.md")));
    for (const dir of skillTargets(agents)) {
      for (const skill of skills) {
        const dest = path.join(root, dir, skill);
        if (exists(dest) && !force) io.skip(dest, "exists");
        else io.copyDir(path.join(SKILLS, skill), dest, exists(dest) ? "replace" : "create");
      }
    }
  }

  console.log(bold(`\nharness-kit init → ${root}\n`));
  printLog(io.log, root, dryRun);
  console.log(`
${bold("Next")}
  1. Ask your agent: ${green('"Use the harness-setup skill to fill in AGENTS.md for this repo."')}
  2. Commit the files: they are the project's memory.
  3. Start every session with: ${green('"Read SESSION.md and continue."')}
`);
  return 0;
}

function doctor(root) {
  console.log(bold(`\nharness-kit doctor → ${root}\n`));
  let errors = 0;
  let warnings = 0;
  const ok = (m) => console.log(`  ${green("✓")} ${m}`);
  const warn = (m) => (warnings++, console.log(`  ${yellow("!")} ${m}`));
  const fail = (m) => (errors++, console.log(`  ${red("✗")} ${m}`));

  for (const name of CORE) {
    const file = path.join(root, name);
    if (!exists(file)) fail(`${name} missing (run: npx ai-coding-harness-kit init)`);
    else if (read(file).trim().length === 0) fail(`${name} is empty`);
    else ok(`${name}`);
  }

  const agentsFile = path.join(root, "AGENTS.md");
  if (exists(agentsFile)) {
    const a = read(agentsFile);
    if (!a.includes("SESSION.md")) warn("AGENTS.md never mentions SESSION.md, so agents may not know to use it");
    if (/\| (Install|Test|Run locally) \| \|/.test(a)) warn("AGENTS.md Commands table still has empty rows");
    if (a.includes("`src/` — ...")) warn("AGENTS.md code map is still the template placeholder");
  }

  const claudeFile = path.join(root, "CLAUDE.md");
  if (exists(claudeFile)) {
    if (/^@AGENTS\.md\s*$/m.test(read(claudeFile))) ok("CLAUDE.md imports AGENTS.md");
    else warn("CLAUDE.md does not import AGENTS.md (add a line: @AGENTS.md)");
  }

  const sessionFile = path.join(root, "SESSION.md");
  if (exists(sessionFile)) {
    const s = read(sessionFile);
    const titles = splitSections(s).sections.map((x) => x.title);
    const missing = SESSION_SECTIONS.filter((t) => !titles.includes(t));
    if (missing.length) warn(`SESSION.md is missing sections: ${missing.join(", ")}`);
    if (s.includes("The outcome we are working toward now.")) warn("SESSION.md objective is still the template placeholder");
    const lines = s.split("\n").length;
    if (lines > 400) warn(`SESSION.md is ${lines} lines, so consider: npx ai-coding-harness-kit archive`);

    if (git(root, ["rev-parse", "--is-inside-work-tree"]) === "true") {
      const last = git(root, ["log", "-1", "--format=%H", "--", "SESSION.md"]);
      if (!last) warn("SESSION.md has never been committed");
      else {
        const behind = Number(git(root, ["rev-list", "--count", `${last}..HEAD`]) ?? 0);
        if (behind > 0)
          warn(`${behind} commit(s) since SESSION.md was last committed, so the record may be stale`);
        else ok("SESSION.md is up to date with the latest commit");
      }
    }
  }

  const checklistFile = path.join(root, "CHECKLIST.md");
  if (exists(checklistFile)) {
    const c = read(checklistFile).replace(/<!--[\s\S]*?-->/g, "");
    const done = (c.match(/^\s*- \[x\]/gim) ?? []).length;
    const open = (c.match(/^\s*- \[ \]/gm) ?? []).length;
    const blocked = (c.match(/^\s*- \[~\]/gm) ?? []).length;
    ok(`CHECKLIST.md: ${done} done · ${open} open · ${blocked} blocked`);
  }

  console.log(
    `\n  ${errors ? red(`${errors} error(s)`) : green("no errors")} · ${warnings ? yellow(`${warnings} warning(s)`) : "no warnings"}\n`
  );
  return errors ? 1 : 0;
}

function archive(root, flags) {
  const dryRun = Boolean(flags["dry-run"]);
  const sessionFile = path.join(root, "SESSION.md");
  if (!exists(sessionFile)) {
    console.error(red("SESSION.md not found. Run: npx ai-coding-harness-kit init"));
    return 1;
  }
  const original = read(sessionFile);
  const archiveDir = path.join(root, ".harness", "archive");
  let dest = path.join(archiveDir, `SESSION-${today()}.md`);
  for (let i = 2; exists(dest); i++) dest = path.join(archiveDir, `SESSION-${today()}-${i}.md`);
  const relDest = path.relative(root, dest).split(path.sep).join("/");

  const current = splitSections(original);
  const fresh = splitSections(fillTemplate("SESSION.md"));
  const byTitle = new Map(current.sections.map((s) => [s.title, s.body]));
  const sections = fresh.sections.map(({ title, body }) => {
    if (CARRY_OVER.has(title) && byTitle.has(title)) return { title, body: byTitle.get(title) };
    if (title === "Changes") return { title, body: `Earlier entries: \`${relDest}\`\n\n` };
    return { title, body };
  });
  const head = fresh.head.replace(/Started: .*/, `Started: ${today()} (continues ${relDest})`);
  const next = head + sections.map((s) => `## ${s.title}\n${s.body}`).join("");

  const io = makeIO(dryRun);
  io.write(dest, original, "create");
  io.write(sessionFile, next, "replace");
  console.log(bold(`\nharness-kit archive → ${root}\n`));
  printLog(io.log, root, dryRun);
  console.log(dim("\n  Kept: Current objective, Issues and review list, Next action.\n"));
  return 0;
}

// ---------- main ----------

function main(argv) {
  const { _, flags } = parseArgs(argv);
  if (flags.version) return console.log(PKG.version), 0;
  const [command = "help", dir = "."] = _;
  if (flags.help || command === "help") return console.log(HELP), 0;
  const root = path.resolve(dir);
  switch (command) {
    case "init":
      return init(root, flags);
    case "doctor":
      return doctor(root);
    case "archive":
      return archive(root, flags);
    default:
      console.error(red(`Unknown command: ${command}\n`));
      console.log(HELP);
      return 1;
  }
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (err) {
  console.error(red(`harness-kit: ${err.message}`));
  process.exitCode = 1;
}
