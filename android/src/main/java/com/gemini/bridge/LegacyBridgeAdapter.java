package com.gemini.bridge;

import org.json.JSONException;
import org.json.JSONObject;

public final class LegacyBridgeAdapter {
    private LegacyBridgeAdapter() {}

    public static String buildToolCallRequest(String id, String toolName, JSONObject arguments) throws JSONException {
        JSONObject params = new JSONObject();
        params.put("name", toolName);
        params.put("arguments", arguments != null ? arguments : new JSONObject());

        JSONObject request = new JSONObject();
        request.put("jsonrpc", "2.0");
        request.put("id", id);
        request.put("method", "tools/call");
        request.put("params", params);
        return request.toString();
    }
}
