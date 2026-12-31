# AGENT_STATE — gemini-webview-mcp

Target: Modern Kotlin Android Web-to-MCP IDE Agent + stdio/HTTP MCP Server + GitHub Actions
Scope: workspace/gemini-webview-mcp/

## Architecture Map
- bridge/: Modular JS bridge (protocol, bridge, index)
- mcp-server/: GeminiClient, GeminiMcpServer, stdio_transport.js, http_server.js
- android-app/: Modern Kotlin Android project (Gradle Kotlin DSL, Compose/Material 3, WebView bridge, HTTP client)
- .github/workflows/android-build.yml: GitHub Actions build & test pipeline
- tests/: Node unit tests (bridge, mcp, transports)

## Checklist
- [x] Inspect workspace/ & existing projects
- [x] Core Bridge.js & GeminiMcpServer
- [x] Write stdio_transport.js & http_server.js + tests
- [x] Write modern Kotlin Android project (android-app/)
- [x] Write GitHub Actions workflow (.github/workflows/android-build.yml)
- [x] Validate syntax, run tests (exitCode=0), and push to jinwofuruda-cloud
