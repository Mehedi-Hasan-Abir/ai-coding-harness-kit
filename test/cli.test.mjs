import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "bin", "cli.mjs");
const run = (args, cwd) => spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "harness-kit-"));
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");
const has = (...p) => fs.existsSync(path.join(...p));

test("init creates the four files, CLAUDE.md and skills for all agents", () => {
  const dir = tmp();
  const r = run(["init", dir]);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ["AGENTS.md", "SESSION.md", "CHECKLIST.md", "HANDOFF.md", "CLAUDE.md"]) assert.ok(has(dir, f), f);
  assert.match(read(dir, "CLAUDE.md"), /^@AGENTS\.md$/m);
  assert.ok(has(dir, ".claude/skills/harness-resume/SKILL.md"));
  assert.ok(has(dir, ".agents/skills/harness-resume/SKILL.md"));
  assert.doesNotMatch(read(dir, "SESSION.md"), /\{\{DATE\}\}/);
});

test("init never overwrites existing work; appends workflow to a foreign AGENTS.md", () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, "AGENTS.md"), "# My rules\nUse tabs.\n");
  fs.writeFileSync(path.join(dir, "SESSION.md"), "my precious log\n");
  fs.writeFileSync(path.join(dir, "CLAUDE.md"), "# Claude\nBe terse.\n");
  assert.equal(run(["init", dir]).status, 0);
  const agents = read(dir, "AGENTS.md");
  assert.match(agents, /^# My rules\nUse tabs\./);
  assert.match(agents, /harness-kit:workflow:start/);
  assert.equal(read(dir, "SESSION.md"), "my precious log\n");
  assert.match(read(dir, "CLAUDE.md"), /Be terse\.\n\n@AGENTS\.md\n$/);
  // idempotent
  assert.equal(run(["init", dir]).status, 0);
  assert.equal(read(dir, "AGENTS.md").split("harness-kit:workflow:start").length, 2);
  assert.equal(read(dir, "CLAUDE.md").match(/@AGENTS\.md/g).length, 1);
});

test("--force backs up before replacing", () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, "SESSION.md"), "old log\n");
  assert.equal(run(["init", dir, "--force", "--no-skills"]).status, 0);
  assert.match(read(dir, "SESSION.md"), /## Current objective/);
  const backups = fs.readdirSync(path.join(dir, ".harness", "backup"));
  assert.ok(backups.some((b) => b.startsWith("SESSION.md.") && read(dir, ".harness", "backup", b) === "old log\n"));
});

test("--agents and --dry-run", () => {
  const dir = tmp();
  assert.equal(run(["init", dir, "--agents=codex", "--dry-run"]).status, 0);
  assert.equal(fs.readdirSync(dir).length, 0);
  assert.equal(run(["init", dir, "--agents=codex"]).status, 0);
  assert.ok(!has(dir, "CLAUDE.md"));
  assert.ok(!has(dir, ".claude"));
  assert.ok(has(dir, ".agents/skills/harness-setup/SKILL.md"));
  const opencodeOnly = tmp();
  assert.equal(run(["init", opencodeOnly, "--agents=opencode"]).status, 0);
  assert.ok(has(opencodeOnly, ".agents/skills/harness-setup/SKILL.md"));
  assert.notEqual(run(["init", tmp(), "--agents=notepad"]).status, 0);
});

test("doctor fails on missing files and passes after init", () => {
  const dir = tmp();
  assert.equal(run(["doctor", dir]).status, 1);
  run(["init", dir, "--no-skills"]);
  const r = run(["doctor", dir]);
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /CLAUDE\.md imports AGENTS\.md/);
  assert.match(r.stdout, /placeholder/);
});

test("doctor reports commits made after SESSION.md", () => {
  const dir = tmp();
  run(["init", dir, "--no-skills"]);
  const g = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd: dir, stdio: "ignore" });
  try {
    g("init", "-q");
  } catch {
    return; // git not available; skip
  }
  g("add", "-A");
  g("commit", "-qm", "harness");
  fs.writeFileSync(path.join(dir, "app.js"), "1");
  g("add", "app.js");
  g("commit", "-qm", "work");
  assert.match(run(["doctor", dir]).stdout, /1 commit\(s\) since SESSION\.md/);
});

test("archive keeps objective, issues and next action; moves the rest", () => {
  const dir = tmp();
  run(["init", dir, "--no-skills"]);
  const s = read(dir, "SESSION.md")
    .replace("The outcome we are working toward now.", "Ship upload MVP")
    .replace("- [ ] ...", "- [ ] Scanned PDFs untested")
    .replace("The next concrete step and any blocker.", "Wire the save button")
    .replace("What changed, where, and why. Concise dated entries, newest first.", "- 2026-01-01 · OLD ENTRY");
  fs.writeFileSync(path.join(dir, "SESSION.md"), s);
  assert.equal(run(["archive", dir]).status, 0);
  const fresh = read(dir, "SESSION.md");
  assert.match(fresh, /Ship upload MVP/);
  assert.match(fresh, /Scanned PDFs untested/);
  assert.match(fresh, /Wire the save button/);
  assert.doesNotMatch(fresh, /OLD ENTRY/);
  assert.match(fresh, /Earlier entries: `\.harness\/archive\/SESSION-/);
  const [archived] = fs.readdirSync(path.join(dir, ".harness", "archive"));
  assert.match(read(dir, ".harness", "archive", archived), /OLD ENTRY/);
  // second archive same day gets a new name
  assert.equal(run(["archive", dir]).status, 0);
  assert.equal(fs.readdirSync(path.join(dir, ".harness", "archive")).length, 2);
});

test("help and version", () => {
  assert.match(run(["--help"]).stdout, /Usage/);
  assert.match(run(["-v"]).stdout, /^\d+\.\d+\.\d+/);
  assert.equal(run(["nope"]).status, 1);
});

test("--agents=all wires every tool; auto-detects Windsurf and Gemini", () => {
  const all = tmp();
  assert.equal(run(["init", all, "--agents=all"]).status, 0);
  assert.match(read(all, "GEMINI.md"), /^@AGENTS\.md$/m);
  assert.match(read(all, "CLAUDE.md"), /^@AGENTS\.md$/m);
  for (const d of [".claude/skills", ".agents/skills", ".windsurf/skills"]) assert.ok(has(all, d, "harness-resume", "SKILL.md"), d);

  const ws = tmp();
  fs.mkdirSync(path.join(ws, ".windsurf"));
  fs.writeFileSync(path.join(ws, "GEMINI.md"), "# Gemini rules\n");
  const r = run(["init", ws]);
  assert.match(r.stdout, /agents: claude, codex, windsurf, gemini/);
  assert.ok(has(ws, ".windsurf/skills/harness-log/SKILL.md"));
  assert.match(read(ws, "GEMINI.md"), /# Gemini rules\n\n@AGENTS\.md\n$/);
});

test("log, next and status work on SESSION.md", () => {
  const dir = tmp();
  run(["init", dir, "--no-skills"]);
  assert.equal(run(["log", "First change", `--dir=${dir}`, "--agent=Cursor"]).status, 0);
  assert.equal(run(["log", "Second change", `--dir=${dir}`]).status, 0);
  assert.equal(run(["log", "Scans untested", "--kind=issue", `--dir=${dir}`]).status, 0);
  assert.equal(run(["log", "Tried pdfplumber, fails on merged cells", "--kind=finding", `--dir=${dir}`]).status, 0);
  assert.equal(run(["next", "Wire the save button", `--dir=${dir}`]).status, 0);
  const s = read(dir, "SESSION.md");
  assert.ok(s.indexOf("Second change") < s.indexOf("First change"), "changes are newest first");
  assert.match(s, /- \d{4}-\d{2}-\d{2} · \*\*Cursor\*\* · First change/);
  assert.doesNotMatch(s, /- \[ \] \.\.\./);
  assert.match(s, /- \[ \] Scans untested \(\d{4}-\d{2}-\d{2}\)/);
  assert.match(s, /## Next action\n\nWire the save button\n/);
  for (const t of ["Current objective", "Changes", "Findings and decisions", "Issues and review list", "Verification", "Next action"])
    assert.match(s, new RegExp(`^## ${t}$`, "m"));
  const st = run(["status", dir]).stdout;
  assert.match(st, /Wire the save button/);
  assert.match(st, /Open or blocked issues \(1\)/);
  assert.match(st, /Second change/);
  assert.notEqual(run(["log", "x", "--kind=nope", `--dir=${dir}`]).status, 0);
  assert.notEqual(run(["status", tmp()]).status, 0);
});
