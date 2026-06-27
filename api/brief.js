// ─────────────────────────────────────────────────────────────────────────
// POST /api/brief
// Body: { transcript }
//   `transcript` is an ARRAY of { role: 'user'|'assistant', content: string }
//   — the full interview history (same shape as /api/chat messages). If a
//   plain string is passed instead, it's accepted and forwarded as a single
//   user message. (Array form is the documented contract.)
// Prepends SYNTHESIZER_SYSTEM, calls OpenRouter, returns the brief object
// (see src/prompts/synthesizer.js):
//   { sections[8], pullQuotes[], headline }
//
// Works as a Vercel function and when called by dev-server.mjs.
// ─────────────────────────────────────────────────────────────────────────

import { callOpenRouter } from './_openrouter.js'
import { SYNTHESIZER_SYSTEM } from '../src/prompts/synthesizer.js'

function transcriptToMessages(transcript) {
  if (typeof transcript === 'string') {
    return [{ role: 'user', content: transcript }]
  }
  if (Array.isArray(transcript)) {
    return transcript.map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content ?? ''),
    }))
  }
  return []
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    const body = req.body ?? {}
    const turns = transcriptToMessages(body.transcript)

    const messages = [
      { role: 'system', content: SYNTHESIZER_SYSTEM },
      {
        role: 'user',
        content:
          'Here is the full discovery interview transcript. Produce the brief JSON as specified.',
      },
      ...turns,
    ]

    const result = await callOpenRouter({ messages })
    res.status(200).json(result)
  } catch (err) {
    console.error('[api/brief] error:', err)
    res.status(500).json({ error: err?.message || 'Internal error' })
  }
}
