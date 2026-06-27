// ─────────────────────────────────────────────────────────────────────────
// Local dev API server (Express 5). Holds the OpenRouter key and runs the same
// Vercel-style handlers used in production. Vite proxies /api/* here.
//   npm run dev:api   ->  node dev-server.mjs
// ─────────────────────────────────────────────────────────────────────────

import 'dotenv/config'
import express from 'express'

// Load .env.local explicitly (dotenv/config only reads .env by default).
import { config as loadEnv } from 'dotenv'
loadEnv({ path: '.env.local' })

const app = express()
app.use(express.json({ limit: '1mb' }))

// Dynamic import so the handlers (which read process.env) load after env is set.
const { default: chatHandler } = await import('./api/chat.js')
const { default: briefHandler } = await import('./api/brief.js')

app.post('/api/chat', (req, res) => chatHandler(req, res))
app.post('/api/brief', (req, res) => briefHandler(req, res))

app.get('/api/health', (req, res) => {
  res.json({ ok: true, model: process.env.MODEL || 'deepseek/deepseek-v4-flash' })
})

const PORT = process.env.PORT || 8787
app.listen(PORT, () => {
  console.log(`[intake] dev API listening on http://localhost:${PORT}`)
})
