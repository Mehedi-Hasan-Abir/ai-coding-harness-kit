// AI Coding Harness Kit core: shared by the CLI and the MCP server.
// Zero dependencies. Never overwrites user work without a backup.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const TEMPLATES = path.join(ROOT, "templates");
export const SKILLS = path.join(ROOT, "skills");
export const PROMPTS = path.join(ROOT, "prompts");
export const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));

export const CORE = ["AGENTS.md", "SESSION.md", "CHECKLIST.md", "HANDOFF.md"];
const MARK_START = "<!-- harness-kit:workflow:start -->";
const MARK_END = "<!-- harness-kit:workflow:end -->";

// Every tool reads AGENTS.md (Claude Code and Gemini CLI via an import line).
// Skills: most tools read .agents/skills; Claude Code and Windsurf have their own folders.
export const AGENTS = {
  claude: { skills: ".claude/skills", pointer: "CLAUDE.md" },
  codex: { skills: ".agents/skills" },
  opencode: { skills: ".agents/skills" },
  cursor: { skills: ".agents/skills" },
  copilot: { skills: ".agents/skills" },
  antigravity: { skills: ".agents/skills" },
  gemini: { skills: ".agents/skills", pointer: "GEMINI.md" },
  windsurf: { skills: ".windsurf/skills" },
};
const DETECT = {
  windsurf: [".windsurf", ".windsurfrules"],
  gemini: [".gemini", "GEMINI.md"],
};

export const SESSION_SECTIONS = [
  "Current objective",
  "Changes",
  "Findings and decisions",
  "Issues and review list",
  "Verification",
  "Next action",
];
const CARRY_OVER = new Set(["Current objective", "Issues and review list", "Next action"]);
export const LOG_KINDS = {
  change: "Changes",
  finding: "Findings and decisions",
  issue: "Issues and review list",
  verification: "Verification",
};

// ---------- helpers ----------

export function createUI({ color = false } = {}) {
  const lines = [];
  const paint = (code, s) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
  return {
    lines,
    print: (s = "") => lines.push(s),
    text: () => lines.join("\n"),
    green: (s) => paint(32, s),
    yellow: (s) => paint(33, s),
    red: (s) => paint(31, s),
    dim: (s) => paint(2, s),
    bold: (s) => paint(1, s),
  };
}

export const today = () => new Date().toISOString().slice(0, 10);
const stamp = () => new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const read = (p) => fs.readFileSync(p, "utf8");
const exists = (p) => fs.existsSync(p);

function workflowBlock() {
  const t = read(path.join(TEMPLATES, "AGENTS.md"));
  return t.slice(t.indexOf(MARK_START), t.indexOf(MARK_END) + MARK_END.length);
}

export function template(name) {
  return read(path.join(TEMPLATES, name)).replaceAll("{{DATE}}", today());
}

export function resolveAgents(value, root) {
  if (value === "all") return Object.keys(AGENTS);
  if (value === undefined || value === true || value === "auto" || value === "") {
    const list = ["claude", "codex"];
    for (const [agent, markers] of Object.entries(DETECT))
      if (markers.some((m) => exists(path.join(root, m)))) list.push(agent);
    return list;
  }
  const list = (Array.isArray(value) ? value : String(value).split(","))
    .map((s) => String(s).trim().toLowerCase())
    .filter(Boolean);
  const bad = list.filter((a) => !AGENTS[a]);
  if (bad.length)
    throw new Error(`Unknown agent(s): ${bad.join(", ")}. Use: ${Object.keys(AGENTS).join(", ")}, all`);
  return list;
}

function git(root, args) {
  try {
    return execFileSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return null;
  }
}

export function splitSections(md) {
  const parts = md.split(/^## /m);
  const head = parts.shift();
  const sections = parts.map((p) => {
    const nl = p.indexOf("\n");
    return { title: (nl === -1 ? p : p.slice(0, nl)).trim(), body: nl === -1 ? "" : p.slice(nl + 1) };
  });
  return { head, sections };
}

const joinSections = ({ head, sections }) => head + sections.map((s) => `## ${s.title}\n${s.body}`).join("");
const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, "");
const listItems = (body) =>
  stripComments(body)
    .split("\n")
    .filter((l) => /^\s*- /.test(l))
    .map((l) => l.trim());

function requireFile(root, name) {
  const file = path.join(root, name);
  if (!exists(file)) throw new Error(`${name} not found in ${root}. Run init first.`);
  return file;
}

// ---------- init ----------

export function init(root, opts = {}, ui = createUI()) {
  const dryRun = Boolean(opts.dryRun);
  const force = Boolean(opts.force);
  const agents = resolveAgents(opts.agents, root);
  const log = [];
  const write = (file, content, label) => {
    if (!dryRun) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
    }
    log.push([label, file]);
  };
  const backup = (file) => {
    const dest = path.join(root, ".harness", "backup", `${path.basename(file)}.${stamp()}`);
    if (!dryRun) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(file, dest);
    }
    log.push(["backup", dest]);
  };

  if (!dryRun) fs.mkdirSync(root, { recursive: true });

  for (const name of CORE) {
    const file = path.join(root, name);
    if (!exists(file)) write(file, template(name), "create");
    else if (force) {
      backup(file);
      write(file, template(name), "replace");
    } else if (name === "AGENTS.md" && !read(file).includes(MARK_START)) {
      write(file, `${read(file).replace(/\s*$/, "")}\n\n${workflowBlock()}\n`, "append");
    } else log.push(["skip", file, "exists"]);
  }

  if (!opts.noPointers) {
    for (const pointer of new Set(agents.map((a) => AGENTS[a].pointer).filter(Boolean))) {
      const file = path.join(root, pointer);
      if (!exists(file)) write(file, template(pointer), "create");
      else if (!/^@AGENTS\.md\s*$/m.test(read(file)))
        write(file, `${read(file).replace(/\s*$/, "")}\n\n@AGENTS.md\n`, "append");
      else log.push(["skip", file, "already imports AGENTS.md"]);
    }
  }

  if (!opts.noSkills) {
    const skills = fs.readdirSync(SKILLS).filter((d) => exists(path.join(SKILLS, d, "SKILL.md")));
    for (const dir of new Set(agents.map((a) => AGENTS[a].skills))) {
      for (const skill of skills) {
        const dest = path.join(root, dir, skill);
        if (exists(dest) && !force) log.push(["skip", dest, "exists"]);
        else {
          const label = exists(dest) ? "replace" : "create";
          if (!dryRun) fs.cpSync(path.join(SKILLS, skill), dest, { recursive: true });
          log.push([label, dest]);
        }
      }
    }
  }

  const tag = {
    create: ui.green("+ create "),
    append: ui.yellow("~ append "),
    replace: ui.yellow("~ replace"),
    backup: ui.dim("  backup "),
    skip: ui.dim("· skip   "),
  };
  ui.print(ui.bold(`harness-kit init → ${root}`));
  ui.print(ui.dim(`agents: ${agents.join(", ")}`));
  ui.print();
  for (const [label, target, why] of log) {
    const rel = path.relative(root, target).split(path.sep).join("/") || ".";
    ui.print(`  ${tag[label]} ${rel}${why ? ui.dim(` (${why})`) : ""}`);
  }
  if (dryRun) ui.print(ui.yellow("\n  Dry run: nothing was written."));
  return { ok: true, agents, log };
}

// ---------- doctor ----------

export function doctor(root, ui = createUI()) {
  let errors = 0;
  let warnings = 0;
  const ok = (m) => ui.print(`  ${ui.green("✓")} ${m}`);
  const warn = (m) => (warnings++, ui.print(`  ${ui.yellow("!")} ${m}`));
  const fail = (m) => (errors++, ui.print(`  ${ui.red("✗")} ${m}`));
  ui.print(ui.bold(`harness-kit doctor → ${root}`));
  ui.print();

  for (const name of CORE) {
    const file = path.join(root, name);
    if (!exists(file)) fail(`${name} missing (run init)`);
    else if (read(file).trim().length === 0) fail(`${name} is empty`);
    else ok(name);
  }

  const agentsFile = path.join(root, "AGENTS.md");
  if (exists(agentsFile)) {
    const a = read(agentsFile);
    if (!a.includes("SESSION.md")) warn("AGENTS.md never mentions SESSION.md, so agents may not know to use it");
    if (/\| (Install|Test|Run locally) \| \|/.test(a)) warn("AGENTS.md Commands table still has empty rows");
    if (a.includes("`src/` — ...")) warn("AGENTS.md code map is still the template placeholder");
  }

  for (const pointer of ["CLAUDE.md", "GEMINI.md"]) {
    const file = path.join(root, pointer);
    if (!exists(file)) continue;
    if (/^@AGENTS\.md\s*$/m.test(read(file))) ok(`${pointer} imports AGENTS.md`);
    else warn(`${pointer} does not import AGENTS.md (add a line: @AGENTS.md)`);
  }

  const sessionFile = path.join(root, "SESSION.md");
  if (exists(sessionFile)) {
    const s = read(sessionFile);
    const titles = splitSections(s).sections.map((x) => x.title);
    const missing = SESSION_SECTIONS.filter((t) => !titles.includes(t));
    if (missing.length) warn(`SESSION.md is missing sections: ${missing.join(", ")}`);
    if (s.includes("The outcome we are working toward now.")) warn("SESSION.md objective is still the template placeholder");
    const lines = s.split("\n").length;
    if (lines > 400) warn(`SESSION.md is ${lines} lines, so consider running archive`);
    const stale = staleness(root);
    if (stale === null) {
      /* not a git repo */
    } else if (stale.neverCommitted) warn("SESSION.md has never been committed");
    else if (stale.behind > 0) warn(`${stale.behind} commit(s) since SESSION.md was last committed, so the record may be stale`);
    else ok("SESSION.md is up to date with the latest commit");
  }

  const counts = checklistCounts(root);
  if (counts) ok(`CHECKLIST.md: ${counts.done} done · ${counts.open} open · ${counts.blocked} blocked`);

  ui.print();
  ui.print(`  ${errors ? ui.red(`${errors} error(s)`) : ui.green("no errors")} · ${warnings ? ui.yellow(`${warnings} warning(s)`) : "no warnings"}`);
  return { ok: errors === 0, errors, warnings };
}

function staleness(root) {
  if (git(root, ["rev-parse", "--is-inside-work-tree"]) !== "true") return null;
  const last = git(root, ["log", "-1", "--format=%H", "--", "SESSION.md"]);
  if (!last) return { neverCommitted: true, behind: 0 };
  return { neverCommitted: false, behind: Number(git(root, ["rev-list", "--count", `${last}..HEAD`]) ?? 0) };
}

function checklistCounts(root) {
  const file = path.join(root, "CHECKLIST.md");
  if (!exists(file)) return null;
  const c = stripComments(read(file));
  return {
    done: (c.match(/^\s*- \[x\]/gim) ?? []).length,
    open: (c.match(/^\s*- \[ \]/gm) ?? []).length,
    blocked: (c.match(/^\s*- \[~\]/gm) ?? []).length,
  };
}

// ---------- status ----------

export function status(root, ui = createUI()) {
  const sessionFile = requireFile(root, "SESSION.md");
  const { sections } = splitSections(read(sessionFile));
  const get = (t) => stripComments(sections.find((s) => s.title === t)?.body ?? "").trim();
  const issues = listItems(sections.find((s) => s.title === "Issues and review list")?.body ?? "").filter(
    (l) => /^- \[( |~)\]/.test(l) && l !== "- [ ] ..."
  );
  const changes = listItems(sections.find((s) => s.title === "Changes")?.body ?? "").slice(0, 5);

  ui.print(ui.bold(`Harness status → ${root}`));
  ui.print();
  ui.print(ui.bold("Current objective"));
  ui.print(get("Current objective") || "(not set)");
  ui.print();
  ui.print(ui.bold("Next action"));
  ui.print(get("Next action") || "(not set)");
  ui.print();
  ui.print(ui.bold(`Open or blocked issues (${issues.length})`));
  for (const i of issues) ui.print(i);
  if (!issues.length) ui.print("(none)");
  ui.print();
  ui.print(ui.bold("Latest changes"));
  for (const c of changes) ui.print(c);
  if (!changes.length) ui.print("(none logged yet)");
  const counts = checklistCounts(root);
  if (counts) {
    ui.print();
    ui.print(ui.bold("Checklist") + `: ${counts.done} done · ${counts.open} open · ${counts.blocked} blocked`);
  }
  const handoff = path.join(root, "HANDOFF.md");
  if (exists(handoff)) {
    const updated = read(handoff).match(/^Updated: .*/m)?.[0];
    if (updated && !updated.includes("<")) ui.print(ui.dim(`HANDOFF.md ${updated}`));
  }
  const stale = staleness(root);
  if (stale?.behind > 0) {
    ui.print();
    ui.print(ui.yellow(`! ${stale.behind} commit(s) since SESSION.md was last committed. Check git log for unrecorded work.`));
  }
  return { ok: true, issues: issues.length };
}

// ---------- log / next / handoff ----------

function insertionIndex(body) {
  // First top-level list item outside HTML comments, or -1.
  const re = /^- /gm;
  let m;
  while ((m = re.exec(body))) {
    const before = body.slice(0, m.index);
    const opened = (before.match(/<!--/g) ?? []).length;
    const closed = (before.match(/-->/g) ?? []).length;
    if (opened === closed) return m.index;
  }
  return -1;
}

export function logEntry(root, { kind = "change", text, agent } = {}, ui = createUI()) {
  const title = LOG_KINDS[kind];
  if (!title) throw new Error(`Unknown kind "${kind}". Use: ${Object.keys(LOG_KINDS).join(", ")}`);
  if (!text || !String(text).trim()) throw new Error("Entry text is required.");
  const file = requireFile(root, "SESSION.md");
  const doc = splitSections(read(file));
  let section = doc.sections.find((s) => s.title === title);
  if (!section) {
    section = { title, body: "\n" };
    doc.sections.push(section);
  }
  const who = agent ? ` · **${agent}**` : "";
  const clean = String(text).trim().replace(/\n+/g, " ");
  const entry = kind === "issue" ? `- [ ] ${clean} (${today()}${agent ? `, ${agent}` : ""})` : `- ${today()}${who} · ${clean}`;

  let body = section.body.replace("- [ ] ...\n", "");
  const idx = kind === "change" ? insertionIndex(body) : -1;
  if (idx >= 0) body = `${body.slice(0, idx)}${entry}\n${body.slice(idx)}`;
  else body = `${body.replace(/\s*$/, "")}\n\n${entry}\n\n`;
  section.body = body.replace(/^\n+/, "\n");

  fs.writeFileSync(file, joinSections(doc).replace(/\s*$/, "\n"));
  ui.print(`Logged to SESSION.md › ${title}:`);
  ui.print(entry);
  return { ok: true, entry };
}

export function setNext(root, text, ui = createUI()) {
  if (!text || !String(text).trim()) throw new Error("Next action text is required.");
  const file = requireFile(root, "SESSION.md");
  const doc = splitSections(read(file));
  let section = doc.sections.find((s) => s.title === "Next action");
  if (!section) doc.sections.push((section = { title: "Next action", body: "" }));
  section.body = `\n${String(text).trim()}\n`;
  fs.writeFileSync(file, joinSections(doc).replace(/\s*$/, "\n"));
  ui.print("Updated SESSION.md › Next action:");
  ui.print(String(text).trim());
  return { ok: true };
}

export function writeHandoff(root, h = {}, ui = createUI()) {
  for (const k of ["state", "next"]) if (!h[k]) throw new Error(`Handoff field "${k}" is required.`);
  const list = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => `- ${String(x).trim()}`).join("\n") || "- (none)";
  const md = `# Handoff

Updated: ${today()} · From: ${h.from || "agent"} · To: ${h.to || "next agent"}

## Objective and current state

${String(h.state).trim()}

## Relevant files and decisions

${list(h.files)}

## Remaining issues and verification gaps

${list(h.remaining)}

## Next action

${String(h.next).trim()}
`;
  const file = path.join(root, "HANDOFF.md");
  if (exists(file)) {
    const dest = path.join(root, ".harness", "backup", `HANDOFF.md.${stamp()}`);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(file, dest);
  }
  fs.writeFileSync(file, md);
  ui.print("Wrote HANDOFF.md (previous version backed up to .harness/backup/).");
  return { ok: true };
}

// ---------- archive ----------

export function archive(root, opts = {}, ui = createUI()) {
  const dryRun = Boolean(opts.dryRun);
  const sessionFile = requireFile(root, "SESSION.md");
  const original = read(sessionFile);
  const archiveDir = path.join(root, ".harness", "archive");
  let dest = path.join(archiveDir, `SESSION-${today()}.md`);
  for (let i = 2; exists(dest); i++) dest = path.join(archiveDir, `SESSION-${today()}-${i}.md`);
  const relDest = path.relative(root, dest).split(path.sep).join("/");

  const byTitle = new Map(splitSections(original).sections.map((s) => [s.title, s.body]));
  const fresh = splitSections(template("SESSION.md"));
  fresh.sections = fresh.sections.map(({ title, body }) => {
    if (CARRY_OVER.has(title) && byTitle.has(title)) return { title, body: byTitle.get(title) };
    if (title === "Changes") return { title, body: `\nEarlier entries: \`${relDest}\`\n\n` };
    return { title, body };
  });
  fresh.head = fresh.head.replace(/Started: .*/, `Started: ${today()} (continues ${relDest})`);

  if (!dryRun) {
    fs.mkdirSync(archiveDir, { recursive: true });
    fs.writeFileSync(dest, original);
    fs.writeFileSync(sessionFile, joinSections(fresh));
  }
  ui.print(ui.bold(`harness-kit archive → ${root}`));
  ui.print();
  ui.print(`  ${ui.green("+ create ")} ${relDest}`);
  ui.print(`  ${ui.yellow("~ replace")} SESSION.md`);
  ui.print(ui.dim("\n  Kept: Current objective, Issues and review list, Next action."));
  if (dryRun) ui.print(ui.yellow("\n  Dry run: nothing was written."));
  return { ok: true, archived: relDest };
}

// ---------- skills / prompts as data (for MCP) ----------

export function listSkills() {
  return fs
    .readdirSync(SKILLS)
    .filter((d) => exists(path.join(SKILLS, d, "SKILL.md")))
    .map((name) => {
      const raw = read(path.join(SKILLS, name, "SKILL.md"));
      const fm = raw.match(/^---\n([\s\S]*?)\n---\n?/);
      const description = fm?.[1].match(/^description:\s*(.*)$/m)?.[1].trim() ?? "";
      return { name, description, body: fm ? raw.slice(fm[0].length).trim() : raw, raw };
    });
}

export function mvpPrompt(args = {}) {
  const md = read(path.join(PROMPTS, "mvp-kickoff.md"));
  let text = md.match(/```text\n([\s\S]*?)```/)?.[1] ?? md;
  const map = {
    product: "[product]",
    user: "[user]",
    outcome: "[main outcome]",
    stack: "[stack]",
    journey: "[steps]",
    exclude: "[out-of-scope features]",
    skills: "[selected skills]",
  };
  for (const [k, ph] of Object.entries(map)) if (args[k]) text = text.replaceAll(ph, args[k]);
  return text.trim();
}
