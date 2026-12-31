"use strict";

const readline = require("readline");
const { GeminiMcpServer } = require("./server");

function attachStdioTransport(server = new GeminiMcpServer(), input = process.stdin, output = process.stdout) {
  const rl = readline.createInterface({ input, crlfDelay: Infinity });

  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const response = await server.handleMessage(trimmed);
    if (response) {
      output.write(response + "\n");
    }
  });

  return rl;
}

if (require.main === module) {
  attachStdioTransport();
}

module.exports = { attachStdioTransport };
