// ─────────────────────────────────────────────────────────────────────────
// Shared OpenRouter helper.
// callOpenRouter({ messages, model }) -> POSTs chat/completions, forces
// response_format json_object, and returns the assistant content PARSED AS AN
// OBJECT. Defensive: strips code fences / extracts the first {...} block;
// throws a clear error if the content can't be parsed.
//
// Note: deepseek may add a `reasoning` field on the message — we ignore it and
// only use message.content.
// ─────────────────────────────────────────────────────────────────────────

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'
const DEFAULT_MODEL = 'deepseek/deepseek-v4-flash'

/**
 * Pull a JSON object out of a model's text content, even if it wrapped it in
 * ```json fences or added stray prose around it.
 */
function parseJsonLoose(content) {
  if (typeof content !== 'string') {
    throw new Error('OpenRouter: assistant content was not a string')
  }

  let text = content.trim()

  // Strip ```json ... ``` or ``` ... ``` fences if present.
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
  if (fence) text = fence[1].trim()

  // Fast path: clean JSON.
  try {
    return JSON.parse(text)
  } catch {
    // fall through to extraction
  }

  // Extract the first balanced {...} block.
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start !== -1 && end !== -1 && end > start) {
    const candidate = text.slice(start, end + 1)
    try {
      return JSON.parse(candidate)
    } catch {
      // fall through to throw
    }
  }

  throw new Error(
    `OpenRouter: could not parse JSON from model content. Got: ${text.slice(0, 200)}`,
  )
}

/**
 * @param {{ messages: Array<{role:string, content:string}>, model?: string }} args
 * @returns {Promise<object>} parsed assistant content as an object
 */
export async function callOpenRouter({ messages, model }) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not set in the environment')
  }

  const useModel = model || process.env.MODEL || DEFAULT_MODEL

  const res = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      // Optional attribution headers (harmless if unused by OpenRouter).
      'HTTP-Referer': 'http://localhost:5173',
      'X-Title': 'Intake',
    },
    body: JSON.stringify({
      model: useModel,
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.7,
    }),
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(
      `OpenRouter request failed (${res.status} ${res.statusText}): ${body.slice(0, 300)}`,
    )
  }

  const data = await res.json()
  const message = data?.choices?.[0]?.message
  const content = message?.content

  if (content == null) {
    throw new Error(
      `OpenRouter: no message content in response: ${JSON.stringify(data).slice(0, 300)}`,
    )
  }

  return parseJsonLoose(content)
}

export { DEFAULT_MODEL }
