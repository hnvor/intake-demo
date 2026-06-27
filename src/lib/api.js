// ─────────────────────────────────────────────────────────────────────────
// CONTRACT — thin client-side fetch wrappers around the dev/serverless API.
//
//   sendMessage(messages) -> Promise<{
//     reply, coverage{8}, currentArea, isProbe, capturedQuotes[]
//   }>
//     messages: Array<{ role:'user'|'assistant', content:string }>
//
//   generateBrief(transcript) -> Promise<{ sections[8], pullQuotes[], headline }>
//     transcript: Array<{ role:'user'|'assistant', content:string }>
//
// Both throw an Error on non-200 responses.
// ─────────────────────────────────────────────────────────────────────────

async function postJson(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  let data
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (!res.ok) {
    const msg = data?.error || `${res.status} ${res.statusText}`
    throw new Error(`Request to ${path} failed: ${msg}`)
  }

  return data
}

export function sendMessage(messages) {
  return postJson('/api/chat', { messages })
}

export function generateBrief(transcript) {
  return postJson('/api/brief', { transcript })
}
