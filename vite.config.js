import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Serves the Vercel function api/chat.js during `npm run dev`, so the AI persona works
 * locally without exposing the key. Reads GEMINI_API_KEY from .env (server-side only).
 */
function localApi(env) {
  return {
    name: 'local-api-chat',
    configureServer(server) {
      for (const k of ['GEMINI_API_KEY', 'VITE_GEMINI_API_KEY']) if (env[k] && !process.env[k]) process.env[k] = env[k]
      server.middlewares.use('/api/chat', async (req, res) => {
        let raw = ''
        for await (const chunk of req) raw += chunk
        const shim = {
          setHeader: (k, v) => res.setHeader(k, v),
          status(code) { res.statusCode = code; return shim },
          json(obj) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)) },
        }
        const { default: handler } = await server.ssrLoadModule('/api/chat.js')
        await handler({ method: req.method, body: raw }, shim)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApi(loadEnv(mode, process.cwd(), ''))],
}))
