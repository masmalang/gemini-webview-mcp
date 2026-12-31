"use strict";

const assert = require("assert");
const { createGeminiBridge } = require("../bridge/index");

async function run() {
  const sent = [];
  const bridge = createGeminiBridge({
    timeoutMs: 1000,
    nativeChannel: (payload) => sent.push(JSON.parse(payload))
  });

  const callPromise = bridge.call("tools/list", {});
  assert.strictEqual(sent.length, 1);
  assert.strictEqual(sent[0].method, "tools/list");

  const response = JSON.stringify({
    jsonrpc: "2.0",
    version: "1.0.0",
    id: sent[0].id,
    result: { tools: ["gemini_generate"] }
  });
  await bridge.receive(response);
  const res = await callPromise;
  assert.deepStrictEqual(res, { tools: ["gemini_generate"] });

  const pingRaw = await bridge.receive(JSON.stringify({
    jsonrpc: "2.0",
    version: "1.0.0",
    id: "p1",
    method: "ping"
  }));
  const pingObj = JSON.parse(pingRaw);
  assert.strictEqual(pingObj.result.ok, true);

  console.log("PASS test_bridge.js");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
