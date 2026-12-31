"use strict";

const assert = require("assert");
const { PassThrough } = require("stream");
const { GeminiMcpServer } = require("../mcp-server/server");
const { attachStdioTransport } = require("../mcp-server/stdio_transport");
const { createMcpHttpServer } = require("../mcp-server/http_server");

async function run() {
  const mcpServer = new GeminiMcpServer({
    fetcher: async ({ prompt }) => ({ text: `transport:${prompt}` })
  });

  // 1. stdio transport test
  const input = new PassThrough();
  const output = new PassThrough();
  let outData = "";
  output.on("data", (chunk) => { outData += chunk.toString(); });

  attachStdioTransport(mcpServer, input, output);
  input.write(JSON.stringify({ jsonrpc: "2.0", id: "s1", method: "tools/list" }) + "\n");
  input.end();

  await new Promise((r) => setTimeout(r, 40));
  const stdioJson = JSON.parse(outData.trim());
  assert.strictEqual(stdioJson.result.tools.length, 2);

  // 2. HTTP transport test
  const { httpServer } = createMcpHttpServer({ mcpServer, host: "127.0.0.1", port: 0 });
  await new Promise((resolve) => httpServer.listen(0, "127.0.0.1", resolve));
  const addr = httpServer.address();

  const payload = JSON.stringify({
    jsonrpc: "2.0",
    id: "h1",
    method: "tools/call",
    params: { name: "workspace_echo", arguments: { message: "ping-http" } }
  });

  const res = await fetch(`http://127.0.0.1:${addr.port}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload
  });
  const data = await res.json();
  const inner = JSON.parse(data.result.content[0].text);
  assert.strictEqual(inner.echo, "ping-http");

  await new Promise((resolve) => httpServer.close(resolve));
  console.log("PASS test_transports.js");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
