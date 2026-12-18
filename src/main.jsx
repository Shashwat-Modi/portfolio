import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import posthog from "posthog-js";
import "./index.css";
import App from "./App.jsx";

// Analytics only start when the key was present at build time (Vite inlines
// VITE_* variables during `vite build`, so a key added on Vercel needs a redeploy).
const posthogKey = import.meta.env.VITE_PUBLIC_POSTHOG_KEY;
if (posthogKey) {
  posthog.init(posthogKey, {
    api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    defaults: "2026-05-30",
  });
} else if (import.meta.env.DEV) {
  console.info("[analytics] VITE_PUBLIC_POSTHOG_KEY is not set; PostHog is off.");
}

// StrictMode is intentionally omitted: its dev-only double-invoked mount
// pass was producing a visible double-flicker through Layout's
// AnimatePresence route transition. It has no effect on production builds.
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
