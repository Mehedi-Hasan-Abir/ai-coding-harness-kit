import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "bin", "cli.mjs");
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "harness-mcp-"));

function client({ roots } = {}) {
  const proc = spawn(process.execPath, [CLI, "mcp"], { stdio: ["pipe", "pipe", "inherit"] });
  let buf = "";
  let id = 0;
  const waiting = new Map();
  const stray = [];
  proc.stdout.on("data", (d) => {
    buf += d;
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl);
      buf = buf.slice(nl + 1);
      const msg = JSON.parse(line);
      if (msg.method === "roots/list") {
        proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result: { roots: (roots ?? []).map((r) => ({ uri: pathToFileURL(r).href })) } }) + "\n");
      } else if (waiting.has(msg.id)) {
        waiting.get(msg.id)(msg);
        waiting.delete(msg.id);
      } else stray.push(msg);
    }
  });
  const rpc = (method, params = {}) =>
    new Promise((resolve) => {
      const myId = ++id;
      waiting.set(myId, resolve);
      proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: myId, method, params }) + "\n");
    });
  const notify = (method, params = {}) => proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
  const close = () => proc.stdin.end();
  return { rpc, notify, close, stray };
}

async function start(opts) {
  const c = client(opts);
  const init = await c.rpc("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: opts?.roots ? { roots: { listChanged: true } } : {},
    clientInfo: { name: "test", version: "1" },
  });
  c.notify("notifications/initialized");
  return { c, init };
}
const text = (res) => res.result.content.map((x) => x.text).join("\n");

test("initialize, list tools/prompts/resources", async () => {
  const { c, init } = await start();
  assert.equal(init.result.protocolVersion, "2025-06-18");
  assert.equal(init.result.serverInfo.name, "ai-coding-harness-kit");
  assert.match(init.result.instructions, /harness_status/);
  const tools = (await c.rpc("tools/list")).result.tools.map((t) => t.name);
  for (const t of ["harness_status", "harness_init", "harness_log", "harness_set_next", "harness_handoff", "harness_doctor", "harness_archive"]) assert.ok(tools.includes(t), t);
  const prompts = (await c.rpc("prompts/list")).result.prompts.map((p) => p.name);
  for (const p of ["harness-setup", "harness-resume", "harness-handoff", "mvp-kickoff"]) assert.ok(prompts.includes(p), p);
  const resources = (await c.rpc("resources/list")).result.resources.map((r) => r.uri);
  assert.ok(resources.includes("harness://templates/SESSION.md"));
  const tpl = await c.rpc("resources/read", { uri: "harness://templates/SESSION.md" });
  assert.match(tpl.result.contents[0].text, /## Next action/);
  const mvp = await c.rpc("prompts/get", { name: "mvp-kickoff", arguments: { product: "an invoice app" } });
  assert.match(mvp.result.messages[0].content.text, /Build an MVP for an invoice app/);
  const resume = await c.rpc("prompts/get", { name: "harness-resume" });
  assert.match(resume.result.messages[0].content.text, /# Resume/);
  assert.equal((await c.rpc("nope/method")).error.code, -32601);
  assert.equal((await c.rpc("ping")).result && true, true);
  c.close();
});

test("tools: init → log → set_next → status → handoff → doctor (explicit dir)", async () => {
  const dir = tmp();
  const { c } = await start();
  let r = await c.rpc("tools/call", { name: "harness_status", arguments: { dir } });
  assert.equal(r.result.isError, true);
  assert.match(text(r), /harness_init/);
  r = await c.rpc("tools/call", { name: "harness_init", arguments: { dir, agents: "cursor,windsurf" } });
  assert.match(text(r), /create\s+SESSION\.md/);
  assert.ok(fs.existsSync(path.join(dir, ".agents/skills/harness-setup/SKILL.md")));
  assert.ok(fs.existsSync(path.join(dir, ".windsurf/skills/harness-setup/SKILL.md")));
  r = await c.rpc("tools/call", { name: "harness_log", arguments: { dir, kind: "change", text: "Added upload route", agent: "Windsurf" } });
  assert.match(text(r), /\*\*Windsurf\*\* · Added upload route/);
  r = await c.rpc("tools/call", { name: "harness_log", arguments: { dir, kind: "bogus", text: "x" } });
  assert.equal(r.result.isError, true);
  await c.rpc("tools/call", { name: "harness_set_next", arguments: { dir, text: "Test the upload in the browser" } });
  r = await c.rpc("tools/call", { name: "harness_status", arguments: { dir } });
  assert.match(text(r), /Test the upload in the browser/);
  assert.match(text(r), /Added upload route/);
  r = await c.rpc("tools/call", { name: "harness_handoff", arguments: { dir, from: "Cursor", to: "Codex", state: "Upload works.", files: ["src/upload.ts"], next: "Run e2e." } });
  assert.match(fs.readFileSync(path.join(dir, "HANDOFF.md"), "utf8"), /From: Cursor · To: Codex[\s\S]*- src\/upload\.ts[\s\S]*Run e2e\./);
  r = await c.rpc("tools/call", { name: "harness_doctor", arguments: { dir } });
  assert.match(text(r), /no errors/);
  assert.equal((await c.rpc("tools/call", { name: "nope", arguments: {} })).error.code, -32602);
  c.close();
});

test("uses the client's workspace root when no dir is given", async () => {
  const dir = tmp();
  const { c } = await start({ roots: [dir] });
  const r = await c.rpc("tools/call", { name: "harness_init", arguments: { agents: "codex" } });
  assert.match(text(r), new RegExp(path.basename(dir)));
  assert.ok(fs.existsSync(path.join(dir, "SESSION.md")));
  c.close();
});
