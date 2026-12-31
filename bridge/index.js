"use strict";

const protocol = require("./protocol");
const { ModularBridge } = require("./bridge");

function createGeminiBridge(options = {}) {
  const bridge = new ModularBridge(options);
  bridge.registerHandler("ping", async () => ({ ok: true, ts: Date.now() }));
  return bridge;
}

module.exports = {
  ...protocol,
  ModularBridge,
  createGeminiBridge
};
