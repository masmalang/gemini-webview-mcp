"use strict";

const http = require("http");
const { GeminiMcpServer } = require("./server");

function createMcpHttpServer(options = {}) {
  const server = options.mcpServer || new GeminiMcpServer(options);
  const host = options.host || "127.0.0.1";
  const port = options.port || 8787;

  const httpServer = http.createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok", service: "gemini-webview-mcp" }));
      return;
    }

    if (req.method === "POST" && req.url === "/mcp") {
      let body = "";
      req.on("data", (chunk) => { body += chunk; });
      req.on("end", async () => {
        try {
          const response = await server.handleMessage(body);
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(response || "");
        } catch (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
  });

  return { httpServer, host, port, mcpServer: server };
}

if (require.main === module) {
  const { httpServer, host, port } = createMcpHttpServer();
  httpServer.listen(port, host, () => {
    process.stderr.write(`MCP HTTP server listening on http://${host}:${port}/mcp\n`);
  });
}

module.exports = { createMcpHttpServer };
