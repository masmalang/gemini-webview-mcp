"use strict";

const PROTOCOL_VERSION = "1.0.0";

function createRequest(id, method, params = {}) {
  if (!method || typeof method !== "string") {
    throw new Error("method must be a non-empty string");
  }
  return {
    jsonrpc: "2.0",
    version: PROTOCOL_VERSION,
    id: String(id),
    method,
    params
  };
}

function createResponse(id, result) {
  return {
    jsonrpc: "2.0",
    version: PROTOCOL_VERSION,
    id: String(id),
    result
  };
}

function createError(id, code, message, data = null) {
  return {
    jsonrpc: "2.0",
    version: PROTOCOL_VERSION,
    id: id === null || id === undefined ? null : String(id),
    error: { code, message, data }
  };
}

function parseMessage(raw) {
  const payload = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!payload || typeof payload !== "object" || payload.jsonrpc !== "2.0") {
    throw new Error("Invalid JSON-RPC 2.0 payload");
  }
  return payload;
}

module.exports = {
  PROTOCOL_VERSION,
  createRequest,
  createResponse,
  createError,
  parseMessage
};
