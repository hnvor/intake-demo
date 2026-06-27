// ─────────────────────────────────────────────────────────────────────────
// useInterviewSession(id) — all the live-interview state and logic in one hook,
// shared by the copywriter's Interview screen and the client-facing /i/:id flow.
//
// Owns: the conversation, coverage, lifted quotes, the active area, pending /
// error / generating states, the composer input, and a soft demo message cap.
// Every turn is persisted to the store so a refresh keeps everything.
//
// Returns handlers (start, handleSend, retry, finish) plus derived flags
// (coveredCount, ready, hasConversation, capReached). The two screens differ
// only in chrome — not in this logic.
// ─────────────────────────────────────────────────────────────────────────

import { useRef, useState } from 'react'
import {
  getClient,
  saveTranscript,
  saveCoverage,
  saveQuotes,
  saveCurrentArea,
  saveBrief,
} from '../store/clients.js'
import { sendMessage, generateBrief } from '../lib/api.js'
import { AREA_KEYS, emptyCoverage } from '../lib/areas.js'
import { COVERED_AT } from '../components/DiscoveryMap.jsx'

// Soft guard for a public demo: stop a single interview from running forever
// (and quietly burning API credits). Plenty for a full 8-area discovery.
const MESSAGE_CAP = 24

// Strip a stored message down to the wire shape the API expects.
const toWire = (m) => ({ role: m.role, content: m.content })

// Merge freshly captured verbatim strings into the running quote list,
// de-duplicating on text.
function mergeQuotes(existing, capturedStrings, area) {
  const seen = new Set(existing.map((q) => q.text.toLowerCase()))
  const merged = existing.slice()
  for (const raw of capturedStrings) {
    const text = String(raw || '').trim()
    if (!text) continue
    const key = text.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    merged.push({ text, area })
  }
  return merged
}

export function useInterviewSession(id) {
  const [client] = useState(() => getClient(id))

  const [messages, setMessages] = useState(() => client?.messages ?? [])
  const [coverage, setCoverage] = useState(
    () => client?.coverage ?? emptyCoverage()
  )
  const [quotes, setQuotes] = useState(() => client?.quotes ?? [])
  const [currentArea, setCurrentArea] = useState(() => client?.currentArea ?? null)

  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState(null)
  const [input, setInput] = useState('')

  const quotesRef = useRef(quotes)
  quotesRef.current = quotes
  const retryHistoryRef = useRef(null)
  const kickedOff = useRef(false)
  const taRef = useRef(null)

  // ── Drive one interviewer turn ───────────────────────────────────────────
  async function runTurn(history) {
    if (!client) return
    retryHistoryRef.current = history
    setPending(true)
    setError(null)
    try {
      const wire = history.map(toWire)
      let res = await sendMessage(wire)
      // Cheap models occasionally return an empty reply — retry once silently
      // before surfacing it, so a flake never shows as a blank bubble.
      if (!String(res?.reply ?? '').trim()) {
        res = await sendMessage(wire)
      }
      if (!String(res?.reply ?? '').trim()) {
        throw new Error('Empty reply from model')
      }

      const assistantMsg = {
        role: 'assistant',
        content: res.reply,
        isProbe: !!res.isProbe,
      }
      const nextMessages = [...history, assistantMsg]
      setMessages(nextMessages)
      saveTranscript(id, nextMessages)

      if (res.coverage) {
        const nextCoverage = { ...emptyCoverage(), ...res.coverage }
        setCoverage(nextCoverage)
        saveCoverage(id, nextCoverage)
      }

      const area = res.currentArea ?? null
      setCurrentArea(area)
      saveCurrentArea(id, area)

      if (Array.isArray(res.capturedQuotes) && res.capturedQuotes.length) {
        const merged = mergeQuotes(quotesRef.current, res.capturedQuotes, area)
        if (merged.length !== quotesRef.current.length) {
          setQuotes(merged)
          saveQuotes(id, merged)
        }
      }
    } catch {
      setError(
        "That last reply didn't come through. Check the connection and try again."
      )
    } finally {
      setPending(false)
    }
  }

  // Kick the opening turn — no-op if the interview already has messages.
  function start() {
    if (!client || kickedOff.current) return
    kickedOff.current = true
    if ((client.messages?.length ?? 0) === 0 && messages.length === 0) {
      runTurn([])
    }
  }

  function handleSend() {
    const text = input.trim()
    if (!text || pending || generating || capReached) return
    const userMsg = { role: 'user', content: text }
    const next = [...messages, userMsg]
    setMessages(next)
    saveTranscript(id, next)
    setInput('')
    if (taRef.current) taRef.current.style.height = 'auto'
    runTurn(next)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function autoGrow(e) {
    setInput(e.target.value)
    const el = e.target
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 160) + 'px'
  }

  function retry() {
    if (retryHistoryRef.current) runTurn(retryHistoryRef.current)
  }

  // ── Finish & synthesize the brief ──────────────────────────────────────────
  async function finish(onDone) {
    if (generating || pending) return
    setGenerating(true)
    setGenError(null)
    try {
      const brief = await generateBrief(messages.map(toWire))
      saveBrief(id, brief)
      onDone?.(brief)
      return brief
    } catch {
      setGenError(
        "Couldn't generate the brief just now. Give it another try in a moment."
      )
      setGenerating(false)
    }
  }

  // ── Derived ────────────────────────────────────────────────────────────────
  const coveredCount = AREA_KEYS.filter(
    (k) => (coverage[k] || 0) >= COVERED_AT
  ).length
  const ready = coveredCount >= 6
  const hasConversation = messages.some((m) => m.role === 'user')
  const userTurns = messages.filter((m) => m.role === 'user').length
  const capReached = userTurns >= MESSAGE_CAP

  return {
    client,
    messages,
    coverage,
    quotes,
    currentArea,
    pending,
    error,
    generating,
    genError,
    input,
    setInput,
    start,
    handleSend,
    handleKeyDown,
    autoGrow,
    retry,
    finish,
    coveredCount,
    ready,
    hasConversation,
    capReached,
    taRef,
  }
}
