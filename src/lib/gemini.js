// Client side of the AI persona. The Gemini key and the persona instructions live on
// the server (api/chat.js); the browser only sends the visitor's message, the recent
// conversation and its local time. Any failure falls back to a canned reply.

const SECURE_FALLBACK_RESPONSES = [
  "I am temporarily operating in brief offline mode while refreshing my secure connection pathways. Please ask me about my data science milestones at Cornell, my Springer publication, or my musical arrangements in just a moment.",
  "My real-time API loop is cycling. While it completes, I can confirm that Shashwat holds a Master's in Data Science from Cornell and specializes in engineering advanced predictive pipelines. Ask me again shortly to unlock my full conversational mode.",
];

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

function pickFallback(message) {
  return SECURE_FALLBACK_RESPONSES[Math.abs(hashString(message)) % SECURE_FALLBACK_RESPONSES.length];
}

/**
 * @param {string} message
 * @param {{role: "user" | "assistant", text: string}[]} chatHistory  the visible conversation, greeting first
 */
export async function askGemini(message, chatHistory = []) {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        history: chatHistory.slice(1), // drop the canned greeting
        clientTime: new Date().toString(),
      }),
    });
    if (!response.ok) {
      console.error(`[AI persona] /api/chat returned ${response.status}`);
      return pickFallback(message);
    }
    const data = await response.json();
    return data.reply || pickFallback(message);
  } catch (error) {
    console.error("[AI persona] network error:", error);
    return pickFallback(message);
  }
}
