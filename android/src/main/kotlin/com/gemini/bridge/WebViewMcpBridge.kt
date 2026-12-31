package com.gemini.bridge

import android.webkit.JavascriptInterface
import android.webkit.WebView
import org.json.JSONObject

class WebViewMcpBridge(
    private val webView: WebView,
    private val mcpDispatcher: (String) -> String
) {
    @JavascriptInterface
    fun postMessage(payload: String): String {
        return try {
            mcpDispatcher(payload)
        } catch (ex: Exception) {
            JSONObject().apply {
                put("jsonrpc", "2.0")
                put("id", JSONObject.NULL)
                put("error", JSONObject().apply {
                    put("code", -32603)
                    put("message", ex.message ?: "Bridge dispatch failure")
                })
            }.toString()
        }
    }

    fun dispatchToJs(jsonRpcPayload: String) {
        val escaped = JSONObject.quote(jsonRpcPayload)
        webView.post {
            webView.evaluateJavascript(
                "window.__GEMINI_BRIDGE__ && window.__GEMINI_BRIDGE__.receive($escaped);",
                null
            )
        }
    }
}
