"use strict";

const assert = require("assert");
const { GeminiMcpServer } = require("../mcp-server/server");

async function run() {
  const server = new GeminiMcpServer({
    fetcher: async ({ prompt }) => ({ text: `ok:${prompt}` })
  });

  const initRaw = await server.handleMessage(JSON.stringify({
    jsonrpc: "2.0", id: "1", method: "initialize"
  }));
  assert.strictEqual(JSON.parse(initRaw).result.serverInfo.name, "gemini-webview-mcp");

  const listRaw = await server.handleMessage(JSON.stringify({
    jsonrpc: "2.0", id: "2", method: "tools/list"
  }));
  assert.strictEqual(JSON.parse(listRaw).result.tools.length, 2);

  const callRaw = await server.handleMessage(JSON.stringify({
    jsonrpc: "2.0", id: "3", method: "tools/call",
    params: { name: "gemini_generate", arguments: { prompt: "halo" } }
  }));
  const callObj = JSON.parse(callRaw);
  const textPayload = JSON.parse(callObj.result.content[0].text);
  assert.strictEqual(textPayload.text, "ok:halo");

  console.log("PASS test_mcp.js");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
