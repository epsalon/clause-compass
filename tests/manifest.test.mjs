import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));

test("agent-manifest.json and .well-known/agent-manifest.json are consistent and relative", () => {
  const manifest = readJson("agent-manifest.json");
  const wellKnown = readJson(".well-known/agent-manifest.json");
  assert.equal(manifest.networks[0].name, "clause_compass");
  assert.equal(manifest.networks[0].front_man, "clause_compass_guide");
  assert.equal(wellKnown.networks[0].name, "clause_compass");
  assert.ok(manifest.networks[0].hocon.startsWith("./"));
  assert.ok(wellKnown.networks[0].hocon.startsWith("../"));
  assert.ok(fs.existsSync(path.join(root, manifest.networks[0].hocon)));
  assert.ok(fs.existsSync(path.join(root, manifest.actions.module)));
  assert.ok(fs.existsSync(path.join(root, manifest.actions.bridge)));
  assert.deepEqual(manifest.actions.agentTools, wellKnown.actions.agentTools);
});

test("network definition declares all agentTools as website_* tools reachable from front_man", () => {
  const manifest = readJson("agent-manifest.json");
  const net = readJson("clause_compass.network.json");
  const byName = new Map(net.tools.map((t) => [t.name, t]));
  assert.ok(byName.has(manifest.networks[0].front_man));

  const visited = new Set();
  const queue = [manifest.networks[0].front_man];
  while (queue.length) {
    const cur = queue.shift();
    if (visited.has(cur)) continue;
    visited.add(cur);
    const node = byName.get(cur);
    if (!node || !Array.isArray(node.tools)) continue;
    for (const ref of node.tools) {
      if (typeof ref === "string") queue.push(ref);
    }
  }

  for (const action of manifest.actions.agentTools) {
    const toolName = `website_${action}`;
    assert.ok(byName.has(toolName), `missing tool definition: ${toolName}`);
    assert.ok(visited.has(toolName), `unreachable tool from front_man: ${toolName}`);
  }
});

test("bridge-actions registers only read-only public actions", async () => {
  const mod = await import("../bridge/bridge-actions.js");
  const registered = [];
  mod.registerActions({ register: (def) => registered.push(def) });
  assert.equal(registered.length, 3);
  for (const def of registered) {
    assert.equal(def.effect, "read", `${def.name} must be read-only on bridge`);
    assert.equal(def.availability, "bridge");
  }
  const listOut = await registered.find((d) => d.name === "list_indexed_services").execute({});
  assert.equal(listOut.ok, true);
  assert.equal(listOut.count, 20);
  const analyzeOut = await registered
    .find((d) => d.name === "analyze_terms_text")
    .execute({ text: "You retain all ownership rights. Automated bots are strictly prohibited. Contact me@example.com." });
  assert.equal(analyzeOut.ok, true);
  assert.equal(analyzeOut.redactedApplied, true);
});
