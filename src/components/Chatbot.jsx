import ReactMarkdown from 'react-markdown';
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import posthog from "posthog-js";
import { askGemini } from "../lib/gemini";
import { supabase } from "../supabaseClient";
import { dynamicSummaryContext } from "../data/siteSummary";

const GREETING = {
  role: "assistant",
  text: "Hi, I'm Shashwat's AI persona. Ask me about his journey, projects, or what's on his bookshelf.",
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    const lastUserQuestion = document.getElementById("last-user-question");
    
    if (lastUserQuestion) {
      lastUserQuestion.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, open]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);
    posthog.capture("chatbot_message_sent", { message_length: text.length });

    try {
      const reply = await askGemini(text, messages, dynamicSummaryContext);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);

      // Pipeline A: PostHog Custom Event Logger
      posthog.capture("chatbot_interaction", {
        user_prompt: text,
        ai_response: reply,
      });

      // Pipeline B: Supabase Complete Transcript Vault
      const { error: logError } = await supabase
        .from("private_chat_logs")
        .insert([{ user_prompt: text, ai_response: reply }]);
      if (logError) console.error("Database logging fail-safe trace:", logError);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Something went wrong reaching Gemini. Please try again shortly." },
      ]);
      posthog.capture("chatbot_error", { error_message: String(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 28, x: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, x: 28, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="flex h-[600px] w-[450px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-temple-grey bg-dark-night shadow-2xl shadow-dark-night/30 md:h-[680px] md:w-[520px]"
          >
            <div className="flex items-center justify-between border-b border-temple-grey px-5 py-4">
              <div>
                <p className="font-serif text-sm font-semibold text-snowfall">Shashwat's AI Persona</p>
                <p className="text-xs font-medium text-snowfall/70">Gemini-powered</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="text-snowfall/70 transition-colors hover:text-snowfall"
              >
                ✕
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {messages.map((m, i) => {
                // Identify if this specific element is the absolute last user question message in the current thread array buffer
                const isLastUserMsg = m.role === "user" && i === messages.findLastIndex(msg => msg.role === "user");
                
                return (
                  <div
                    key={i}
                    id={isLastUserMsg ? "last-user-question" : undefined}
                    className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm font-medium leading-relaxed ${
                      m.role === "user" 
                        ? "ml-auto bg-frozen-dew text-dark-night" 
                        : "bg-snowfall/10 text-snowfall selection:bg-snowfall/20"
                    }`}
                  >
                    {m.role === "user" ? (
                      m.text
                    ) : (
                      <ReactMarkdown
                        components={{
                          h3: ({ node, ...props }) => <h3 className="text-sm font-bold text-snowfall mt-4 mb-2 first:mt-0 tracking-wide uppercase font-serif" {...props} />,
                          ul: ({ node, ...props }) => <ul className="list-disc pl-5 space-y-1.5 my-2 text-snowfall/90" {...props} />,
                          li: ({ node, ...props }) => <li className="pl-0.5 text-snowfall/90" {...props} />,
                          p: ({ node, ...props }) => <p className="mb-2.5 last:mb-0 text-snowfall/90" {...props} />,
                          strong: ({ node, ...props }) => <strong className="font-semibold text-frozen-dew" {...props} />
                        }}
                      >
                        {m.text}
                      </ReactMarkdown>
                    )}
                  </div>
                );
              })}
              {loading && (
                <div className="max-w-[85%] rounded-xl bg-snowfall/10 px-3.5 py-2.5 text-sm font-medium text-snowfall/70">
                  Thinking…
                </div>
              )}
            </div>

            <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-temple-grey px-4 py-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask something…"
                className="flex-1 rounded-full border border-temple-grey bg-dark-night px-4 py-2 text-sm font-medium text-snowfall placeholder:text-snowfall/50 focus:border-frozen-dew focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="rounded-full bg-frozen-dew px-4 py-2 text-sm font-semibold text-dark-night transition-opacity disabled:opacity-40"
              >
                Send
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) posthog.capture("chatbot_opened");
        }}
        aria-label={open ? "Close chat" : "Open chat"}
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        className="flex h-14 w-14 items-center justify-center rounded-full border border-temple-grey bg-dark-night text-snowfall shadow-lg shadow-dark-night/30"
      >
        {open ? <span className="text-xl leading-none">✕</span> : <span className="font-serif text-lg leading-none">AI</span>}
      </motion.button>
    </div>
  );
}