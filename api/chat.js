// Vercel serverless function: POST /api/chat
// Holds the Gemini key server-side (GEMINI_API_KEY — never prefixed VITE_, so it is
// never inlined into the browser bundle) and builds the persona prompt here, so
// visitors can neither read the key nor rewrite the AI's instructions.
//
// Request:  { message: string, history?: {role: "user"|"assistant", text: string}[], clientTime?: string }
// Response: { reply: string }  |  { error: string } with a 4xx/5xx status

import { dynamicSummaryContext } from "../src/data/siteSummary.js";
import { buildPersonaPrompt } from "../src/lib/persona.js";

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const MAX_MESSAGE_CHARS = 1500;
const MAX_HISTORY_TURNS = 10;
const MAX_TURN_CHARS = 4000;

function clean(body) {
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const history = (Array.isArray(body?.history) ? body.history : [])
    .filter((t) => (t?.role === "user" || t?.role === "assistant") && typeof t.text === "string" && t.text.trim())
    .slice(-MAX_HISTORY_TURNS)
    .map((t) => ({ role: t.role === "assistant" ? "model" : "user", parts: [{ text: t.text.slice(0, MAX_TURN_CHARS) }] }));
  const clientTime = typeof body?.clientTime === "string" && body.clientTime.length <= 100 ? body.clientTime : new Date().toString();
  return { message, history, clientTime };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  // GEMINI_API_KEY is the intended name. VITE_GEMINI_API_KEY is read as a fallback so the
  // chatbot keeps working until the Vercel variable is renamed; reading it here, on the
  // server, does not expose it — only client code referencing import.meta.env does.
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "Chat is not configured" });

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  const { message, history, clientTime } = clean(body);
  if (!message) return res.status(400).json({ error: "Message is required" });
  if (message.length > MAX_MESSAGE_CHARS) return res.status(413).json({ error: "Message is too long" });

  try {
    const upstream = await fetch(GEMINI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildPersonaPrompt(dynamicSummaryContext, clientTime) }] },
        contents: [...history, { role: "user", parts: [{ text: message }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 1500 },
      }),
    });
    if (!upstream.ok) {
      console.error(`[api/chat] Gemini ${upstream.status}:`, (await upstream.text()).slice(0, 500));
      return res.status(502).json({ error: "Upstream model error" });
    }
    const data = await upstream.json();
    const reply = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
    if (!reply) return res.status(502).json({ error: "Empty model response" });
    return res.status(200).json({ reply });
  } catch (err) {
    console.error("[api/chat] request failed:", err);
    return res.status(502).json({ error: "Model request failed" });
  }
}
