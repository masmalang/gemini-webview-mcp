"use strict";

const { createResponse, createError, parseMessage } = require("../bridge/protocol");
const { GeminiClient } = require("./gemini_client");

class GeminiMcpServer {
  constructor(options = {}) {
    this.gemini = options.gemini || new GeminiClient(options);
    this.tools = new Map();
    this.registerDefaultTools();
  }

  registerDefaultTools() {
    this.tools.set("gemini_generate", async (args = {}) => {
      return this.gemini.generateText(args.prompt || "");
    });
    this.tools.set("workspace_echo", async (args = {}) => {
      return { echo: args.message || "", ok: true };
    });
  }

  listTools() {
    return Array.from(this.tools.keys()).map((name) => ({ name }));
  }

  async handleMessage(raw) {
    let msg;
    try {
      msg = parseMessage(raw);
    } catch (err) {
      return JSON.stringify(createError(null, -32700, "Parse error", err.message));
    }

    if (msg.method === "initialize") {
      return JSON.stringify(createResponse(msg.id, {
        protocolVersion: "2024-11-05",
        serverInfo: { name: "gemini-webview-mcp", version: "1.0.0" }
      }));
    }

    if (msg.method === "tools/list") {
      return JSON.stringify(createResponse(msg.id, { tools: this.listTools() }));
    }

    if (msg.method === "tools/call") {
      const params = msg.params || {};
      const tool = this.tools.get(params.name);
      if (!tool) {
        return JSON.stringify(createError(msg.id, -32601, `Unknown tool: ${params.name}`));
      }
      try {
        const output = await tool(params.arguments || {});
        return JSON.stringify(createResponse(msg.id, {
          content: [{ type: "text", text: JSON.stringify(output) }]
        }));
      } catch (err) {
        return JSON.stringify(createError(msg.id, -32603, err.message));
      }
    }

    return JSON.stringify(createError(msg.id, -32601, `Method not found: ${msg.method}`));
  }
}

module.exports = { GeminiMcpServer };
