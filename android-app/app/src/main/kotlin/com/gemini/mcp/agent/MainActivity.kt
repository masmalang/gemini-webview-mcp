package com.gemini.mcp.agent

import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MonochromeAgentTheme {
                AgentWorkspaceScreen()
            }
        }
    }
}

@Composable
private fun MonochromeAgentTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = darkColorScheme(
            primary = Color(0xFFE5E7EB),
            background = Color(0xFF0B0D10),
            surface = Color(0xFF14181F),
            onBackground = Color(0xFFF3F4F6),
            onSurface = Color(0xFFE5E7EB)
        ),
        content = content
    )
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun AgentWorkspaceScreen() {
    val scope = rememberCoroutineScope()
    var endpoint by remember { mutableStateOf("http://127.0.0.1:8787/mcp") }
    var prompt by remember { mutableStateOf("tools/list") }
    var logOutput by remember { mutableStateOf("Ready. Connect to MCP HTTP server.") }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Gemini Web-to-MCP Agent", style = MaterialTheme.typography.titleLarge)

        OutlinedTextField(
            value = endpoint,
            onValueChange = { endpoint = it },
            label = { Text("MCP Endpoint") },
            singleLine = true,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth()
        )

        OutlinedTextField(
            value = prompt,
            onValueChange = { prompt = it },
            label = { Text("Prompt / Method") },
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth()
        )

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(
                shape = RoundedCornerShape(12.dp),
                onClick = {
                    scope.launch {
                        val client = McpHttpClient(endpoint)
                        val payload = if (prompt.trim() == "tools/list") {
                            "{\"jsonrpc\":\"2.0\",\"id\":\"1\",\"method\":\"tools/list\"}"
                        } else {
                            client.buildToolCall("2", "gemini_generate", prompt)
                        }
                        logOutput = runCatching { client.sendJsonRpc(payload) }
                            .getOrElse { "Error: ${it.message}" }
                    }
                }
            ) { Text("Send MCP") }

            OutlinedButton(
                shape = RoundedCornerShape(12.dp),
                onClick = {
                    webViewRef?.evaluateJavascript(
                        "window.__GEMINI_BRIDGE__ && window.__GEMINI_BRIDGE__.version || 'bridge-ready'", null
                    )
                }
            ) { Text("Ping Bridge") }
        }

        Surface(
            shape = RoundedCornerShape(12.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier.weight(1f).fillMaxWidth()
        ) {
            Text(logOutput, modifier = Modifier.padding(12.dp))
        }

        Surface(
            shape = RoundedCornerShape(12.dp),
            color = MaterialTheme.colorScheme.surface,
            modifier = Modifier.height(140.dp).fillMaxWidth()
        ) {
            AndroidView(
                factory = { ctx ->
                    WebView(ctx).apply {
                        settings.javaScriptEnabled = true
                        webViewClient = WebViewClient()
                        addJavascriptInterface(object : Any() {
                            @JavascriptInterface
                            fun postMessage(msg: String): String = msg
                        }, "GeminiNativeBridge")
                        loadDataWithBaseURL(
                            null,
                            "<html><body style='background:#14181F;color:#E5E7EB;font-family:sans-serif'>Bridge WebView Active</body></html>",
                            "text/html",
                            "UTF-8",
                            null
                        )
                        webViewRef = this
                    }
                }
            )
        }
    }
}
