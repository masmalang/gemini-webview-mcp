#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
node "$DIR/tests/test_bridge.js"
node "$DIR/tests/test_mcp.js"
node "$DIR/tests/test_transports.js"
