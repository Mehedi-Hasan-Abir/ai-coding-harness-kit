// AI Coding Harness Kit MCP server (stdio, newline-delimited JSON-RPC 2.0). Zero dependencies.
// Works in any MCP client: Claude Code/Desktop, Cursor, Windsurf, Antigravity, VS Code Copilot,
// Gemini CLI, Codex, OpenCode, Cline, Zed, Kiro, JetBrains...

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import * as core from "./core.mjs";

const PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

const INSTRUCTIONS = `AI Coding Harness Kit keeps a project's working memory in four Markdown files at the repo root:
AGENTS.md (how to work here), SESSION.md (objective, changes, findings, issues, verification, next action),
CHECKLIST.md (the deliverables or task list; copy a summarized version of your own task list there; done = evidence)
and HANDOFF.md (starting point for the next agent).
At the start of a session call harness_status. After each meaningful change, investigation or decision call harness_log.
Before stopping call harness_set_next, and harness_handoff if work remains. If the files are missing, call harness_init.
Pass "dir" (absolute project path) when the workspace root is not detected automatically.`;

const dirProp = {
  dir: { type: "string", description: "Absolute path of the project root. Optional when the client shares workspace roots." },
};

const TOOLS = [
  {
    name: "harness_status",
    title: "Harness status",
    description:
      "Read the project's harness: current objective, next action, open or blocked issues, latest changes, checklist counts and git drift. Call this first in every session, or when resuming after a break or another agent.",
    inputSchema: { type: "object", properties: { ...dirProp } },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "harness_init",
    title: "Set up the harness",
    description:
      "Add AGENTS.md, SESSION.md, CHECKLIST.md, HANDOFF.md, tool pointer files (CLAUDE.md/GEMINI.md) and skills to a project. Never overwrites existing files: it skips them, or appends the workflow section to an existing AGENTS.md.",
    inputSchema: {
      type: "object",
      properties: {
        ...dirProp,
        agents: {
          type: "string",
          description: `Comma-separated tools to wire up: ${Object.keys(core.AGENTS).join(", ")}, or "all". Default: auto-detect (Claude Code + Codex-style .agents/skills, plus Windsurf/Gemini if their folders exist).`,
        },
        skills: { type: "boolean", description: "Copy the bundled skills (default true)." },
      },
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "harness_log",
    title: "Log to SESSION.md",
    description:
      "Append a dated entry to SESSION.md. kind=change (what changed, where, why, how checked), finding (evidence, decision, or failed attempt), issue (open problem or review item) or verification (a check that was run and its real result). Use after every meaningful step.",
    inputSchema: {
      type: "object",
      properties: {
        ...dirProp,
        kind: { type: "string", enum: Object.keys(core.LOG_KINDS), description: "Which section to log to." },
        text: { type: "string", description: "One concise entry. Include files and how it was checked." },
        agent: { type: "string", description: "Your agent or tool name, e.g. Cursor, Windsurf, Claude Code." },
      },
      required: ["kind", "text"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "harness_set_next",
    title: "Set next action",
    description: "Replace SESSION.md › Next action with the next concrete, checkable step (and any blocker). Call before ending a session.",
    inputSchema: {
      type: "object",
      properties: { ...dirProp, text: { type: "string", description: "The next concrete step and how to tell it worked." } },
      required: ["text"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "harness_handoff",
    title: "Write HANDOFF.md",
    description:
      "Rewrite HANDOFF.md so another agent, a reviewer, or the same person months later can continue within five minutes. The previous handoff is backed up.",
    inputSchema: {
      type: "object",
      properties: {
        ...dirProp,
        from: { type: "string", description: "Who is handing off (agent/tool)." },
        to: { type: "string", description: "Who continues (agent, reviewer, 'future me')." },
        state: { type: "string", description: "Objective and current state: what works, what does not." },
        files: { type: "array", items: { type: "string" }, description: "Relevant files and decisions, one per item." },
        remaining: { type: "array", items: { type: "string" }, description: "Unfinished work, failures, unverified items." },
        next: { type: "string", description: "The first concrete step and how to check its result." },
      },
      required: ["state", "next"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "harness_doctor",
    title: "Check the harness",
    description: "Check for missing files, template placeholders, missing SESSION.md sections, and commits made since SESSION.md was last updated.",
    inputSchema: { type: "object", properties: { ...dirProp } },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "harness_archive",
    title: "Archive SESSION.md",
    description: "Move old SESSION.md entries to .harness/archive/ and keep the objective, open issues and next action. Use when SESSION.md grows past ~400 lines.",
    inputSchema: { type: "object", properties: { ...dirProp } },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
];

export function startMcpServer({ input = process.stdin, output = process.stdout } = {}) {
  let clientCaps = {};
  let roots = [];
  let nextId = 1;
  const pending = new Map();
  const send = (msg) => output.write(JSON.stringify(msg) + "\n");
  const request = (method, params) =>
    new Promise((resolve, reject) => {
      const id = `s${nextId++}`;
      pending.set(id, { resolve, reject });
      send({ jsonrpc: "2.0", id, method, params });
      setTimeout(() => pending.has(id) && (pending.delete(id), reject(new Error("timeout"))), 5000).unref?.();
    });

  let rootsReady = Promise.resolve();
  function refreshRoots() {
    rootsReady = loadRoots();
    return rootsReady;
  }
  async function loadRoots() {
    if (!clientCaps.roots) return;
    try {
      const res = await request("roots/list", {});
      roots = (res?.roots ?? [])
        .map((r) => {
          try {
            return fileURLToPath(r.uri);
          } catch {
            return null;
          }
        })
        .filter(Boolean);
    } catch {
      /* client did not answer; keep previous roots */
    }
  }

  function projectDir(args = {}) {
    if (args.dir) return path.resolve(args.dir);
    if (roots.length) return roots[0];
    if (process.env.HARNESS_PROJECT_DIR) return path.resolve(process.env.HARNESS_PROJECT_DIR);
    return process.cwd();
  }

  function guard(dir, needsFiles) {
    const home = os.homedir();
    const suspicious = dir === home || dir === path.parse(dir).root;
    if (suspicious && !fs.existsSync(path.join(dir, "SESSION.md")))
      throw new Error(
        `Resolved project directory is ${dir}, which looks like a home or drive root rather than a project. Pass "dir" with the absolute project path.`
      );
    if (needsFiles && !fs.existsSync(path.join(dir, "SESSION.md")))
      throw new Error(`No SESSION.md in ${dir}. Call harness_init first, or pass the correct "dir".`);
  }

  function callTool(name, args = {}) {
    const dir = projectDir(args);
    const ui = core.createUI();
    switch (name) {
      case "harness_status":
        guard(dir, true);
        core.status(dir, ui);
        break;
      case "harness_init":
        guard(dir, false);
        core.init(dir, { agents: args.agents, noSkills: args.skills === false }, ui);
        ui.print("\nNext: fill AGENTS.md from the real repo (commands, code map), then set the objective in SESSION.md.");
        break;
      case "harness_log":
        guard(dir, true);
        core.logEntry(dir, { kind: args.kind, text: args.text, agent: args.agent }, ui);
        break;
      case "harness_set_next":
        guard(dir, true);
        core.setNext(dir, args.text, ui);
        break;
      case "harness_handoff":
        guard(dir, false);
        core.writeHandoff(dir, args, ui);
        break;
      case "harness_doctor":
        guard(dir, false);
        core.doctor(dir, ui);
        break;
      case "harness_archive":
        guard(dir, true);
        core.archive(dir, {}, ui);
        break;
      default:
        throw Object.assign(new Error(`Unknown tool: ${name}`), { code: -32602 });
    }
    return ui.text();
  }

  const skills = core.listSkills();
  const PROMPT_LIST = [
    ...skills.map((s) => ({ name: s.name, title: s.name.replace("harness-", "Harness: "), description: s.description })),
    {
      name: "mvp-kickoff",
      title: "MVP kickoff",
      description: "One prompt that starts an MVP build and sets up the harness. All arguments are optional; unfilled ones stay as [brackets].",
      arguments: ["product", "user", "outcome", "stack", "journey", "exclude", "skills"].map((n) => ({ name: n, required: false })),
    },
  ];

  const RESOURCES = [
    ...core.CORE.concat(["CLAUDE.md", "GEMINI.md"]).map((f) => ({
      uri: `harness://templates/${f}`,
      name: `template-${f}`,
      title: `Template: ${f}`,
      mimeType: "text/markdown",
    })),
    ...skills.map((s) => ({ uri: `harness://skills/${s.name}`, name: s.name, title: `Skill: ${s.name}`, description: s.description, mimeType: "text/markdown" })),
  ];

  async function handle(msg) {
    const { method, params = {} } = msg;
    switch (method) {
      case "initialize": {
        clientCaps = params.capabilities ?? {};
        const protocolVersion = PROTOCOLS.includes(params.protocolVersion) ? params.protocolVersion : PROTOCOLS[0];
        return {
          protocolVersion,
          capabilities: { tools: { listChanged: false }, prompts: { listChanged: false }, resources: { listChanged: false } },
          serverInfo: { name: "ai-coding-harness-kit", title: "AI Coding Harness Kit", version: core.PKG.version },
          instructions: INSTRUCTIONS,
        };
      }
      case "ping":
        return {};
      case "tools/list":
        return { tools: TOOLS };
      case "tools/call":
        if (!params.arguments?.dir) await rootsReady;
        try {
          return { content: [{ type: "text", text: callTool(params.name, params.arguments ?? {}) }] };
        } catch (err) {
          if (err.code === -32602) throw err;
          return { content: [{ type: "text", text: `Error: ${err.message}` }], isError: true };
        }
      case "prompts/list":
        return { prompts: PROMPT_LIST };
      case "prompts/get": {
        const skill = skills.find((s) => s.name === params.name);
        let text;
        if (skill) text = skill.body;
        else if (params.name === "mvp-kickoff") text = core.mvpPrompt(params.arguments ?? {});
        else throw Object.assign(new Error(`Unknown prompt: ${params.name}`), { code: -32602 });
        const meta = PROMPT_LIST.find((p) => p.name === params.name);
        return { description: meta.description, messages: [{ role: "user", content: { type: "text", text } }] };
      }
      case "resources/list":
        return { resources: RESOURCES };
      case "resources/templates/list":
        return { resourceTemplates: [] };
      case "resources/read": {
        const uri = String(params.uri ?? "");
        let text;
        if (uri.startsWith("harness://templates/")) {
          const f = uri.slice("harness://templates/".length);
          if (!RESOURCES.some((r) => r.uri === uri)) throw Object.assign(new Error(`Unknown resource: ${uri}`), { code: -32002 });
          text = core.template(f);
        } else if (uri.startsWith("harness://skills/")) {
          const s = skills.find((x) => `harness://skills/${x.name}` === uri);
          if (!s) throw Object.assign(new Error(`Unknown resource: ${uri}`), { code: -32002 });
          text = s.raw;
        } else throw Object.assign(new Error(`Unknown resource: ${uri}`), { code: -32002 });
        return { contents: [{ uri, mimeType: "text/markdown", text }] };
      }
      default:
        throw Object.assign(new Error(`Method not found: ${method}`), { code: -32601 });
    }
  }

  const rl = readline.createInterface({ input, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    if (!line.trim()) return;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
    // Response to a server->client request
    if (msg.method === undefined && msg.id !== undefined && pending.has(msg.id)) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      return msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result);
    }
    // Notifications
    if (msg.id === undefined || msg.id === null) {
      if (msg.method === "notifications/initialized" || msg.method === "notifications/roots/list_changed") refreshRoots();
      return;
    }
    try {
      send({ jsonrpc: "2.0", id: msg.id, result: await handle(msg) });
    } catch (err) {
      send({ jsonrpc: "2.0", id: msg.id, error: { code: err.code ?? -32603, message: err.message } });
    }
  });
  rl.on("close", () => process.exit(0));
}
