"use strict";

const https = require("https");

class GeminiClient {
  constructor(options = {}) {
    this.apiKey = options.apiKey || process.env.GEMINI_API_KEY || "";
    this.model = options.model || "gemini-2.5-flash";
    this.fetcher = options.fetcher || null;
  }

  async generateText(prompt) {
    if (!prompt || typeof prompt !== "string") {
      throw new Error("prompt must be a non-empty string");
    }
    if (this.fetcher) {
      return this.fetcher({ model: this.model, prompt });
    }
    if (!this.apiKey) {
      return { text: `[mock-gemini:${this.model}] ${prompt}`, mocked: true };
    }

    const body = JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

    return new Promise((resolve, reject) => {
      const req = https.request(url, { method: "POST", headers: { "Content-Type": "application/json" } }, (res) => {
        let raw = "";
        res.on("data", (chunk) => { raw += chunk; });
        res.on("end", () => {
          try {
            const parsed = JSON.parse(raw);
            const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            resolve({ text, raw: parsed });
          } catch (err) {
            reject(err);
          }
        });
      });
      req.on("error", reject);
      req.write(body);
      req.end();
    });
  }
}

module.exports = { GeminiClient };
