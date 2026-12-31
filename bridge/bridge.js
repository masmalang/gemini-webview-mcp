"use strict";

const { createRequest, createResponse, createError, parseMessage } = require("./protocol");

class ModularBridge {
  constructor(options = {}) {
    this.nativeChannel = options.nativeChannel || null;
    this.timeoutMs = options.timeoutMs || 10000;
    this.handlers = new Map();
    this.pending = new Map();
    this.seq = 0;
  }

  registerHandler(method, fn) {
    if (typeof fn !== "function") {
      throw new Error(`Handler for ${method} must be a function`);
    }
    this.handlers.set(method, fn);
  }

  setNativeChannel(channel) {
    this.nativeChannel = channel;
  }

  call(method, params = {}) {
    const id = `req_${++this.seq}`;
    const message = createRequest(id, method, params);
    const serialized = JSON.stringify(message);

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Bridge call timeout: ${method}`));
      }, this.timeoutMs);

      this.pending.set(id, { resolve, reject, timer });

      try {
        if (this.nativeChannel && typeof this.nativeChannel.postMessage === "function") {
          this.nativeChannel.postMessage(serialized);
        } else if (typeof this.nativeChannel === "function") {
          this.nativeChannel(serialized);
        } else {
          clearTimeout(timer);
          this.pending.delete(id);
          reject(new Error("Native channel is not configured"));
        }
      } catch (err) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(err);
      }
    });
  }

  async receive(rawMessage) {
    let msg;
    try {
      msg = parseMessage(rawMessage);
    } catch (err) {
      return JSON.stringify(createError(null, -32700, "Parse error", err.message));
    }

    if (Object.prototype.hasOwnProperty.call(msg, "result") || Object.prototype.hasOwnProperty.call(msg, "error")) {
      const entry = this.pending.get(String(msg.id));
      if (entry) {
        clearTimeout(entry.timer);
        this.pending.delete(String(msg.id));
        if (msg.error) {
          entry.reject(new Error(msg.error.message || "Remote bridge error"));
        } else {
          entry.resolve(msg.result);
        }
      }
      return null;
    }

    const handler = this.handlers.get(msg.method);
    if (!handler) {
      return JSON.stringify(createError(msg.id, -32601, `Method not found: ${msg.method}`));
    }

    try {
      const result = await handler(msg.params || {});
      return JSON.stringify(createResponse(msg.id, result));
    } catch (err) {
      return JSON.stringify(createError(msg.id, -32603, err.message || "Internal error"));
    }
  }
}

module.exports = { ModularBridge };
