// ─────────────────────────────────────────────────────────────────────────
// POST /api/chat
// Body: { messages: Array<{ role: 'user'|'assistant', content: string }> }
//   - `messages` is the running chat history. User turns = the client's text.
//     Assistant turns = the prior assistant JSON's `reply` string (plain text).
// Prepends INTERVIEWER_SYSTEM, calls OpenRouter, returns the parsed structured
// interview object (see src/prompts/interviewer.js for the exact shape):
//   { reply, coverage{8}, currentArea, isProbe, capturedQuotes[] }
//
// Works as a Vercel function (export default handler(req,res)) and when called
// by dev-server.mjs (Express req/res are compatible; body read from req.body).
// ─────────────────────────────────────────────────────────────────────────

import { callOpenRouter } from './_openrouter.js'
import { INTERVIEWER_SYSTEM } from '../src/prompts/interviewer.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    const body = req.body ?? {}
    const messages = Array.isArray(body.messages) ? body.messages : []

    const chatMessages = [
      { role: 'system', content: INTERVIEWER_SYSTEM },
      ...messages.map((m) => ({ role: m.role, content: String(m.content ?? '') })),
    ]

    const result = await callOpenRouter({ messages: chatMessages })
    res.status(200).json(result)
  } catch (err) {
    console.error('[api/chat] error:', err)
    res.status(500).json({ error: err?.message || 'Internal error' })
  }
}
