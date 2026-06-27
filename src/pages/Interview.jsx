// ─────────────────────────────────────────────────────────────────────────
// Interview — the live discovery conversation. Route /interview/:id.
// This is the WOW of the demo: the copywriter's client talks in a warm chat,
// the bot digs deeper on thin answers ("digging deeper" probe badges), the
// DiscoveryMap fills as the 8 areas deepen, and the client's exact words get
// "lifted" into the QuoteRail in real time. Finishing synthesizes the brief.
//
// Local React state drives the live UI; every turn is persisted to the store
// (saveTranscript / saveCoverage / saveQuotes) so a refresh keeps everything.
//
// Routes assumed (mapped by the polish agent):
//   /interview/:id  -> this screen
//   /brief/:id      -> generated brief (navigated to after "Finish")
//   /               -> dashboard (back link)
// ─────────────────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  getClient,
  saveTranscript,
  saveCoverage,
  saveQuotes,
  saveBrief,
} from '../store/clients.js'
import { sendMessage, generateBrief } from '../lib/api.js'
import { AREA_KEYS, emptyCoverage } from '../lib/areas.js'
import ChatMessage, { TypingIndicator } from '../components/ChatMessage.jsx'
import DiscoveryMap, { COVERED_AT } from '../components/DiscoveryMap.jsx'
import QuoteRail from '../components/QuoteRail.jsx'

// Strip a stored message down to the wire shape the API expects.
const toWire = (m) => ({ role: m.role, content: m.content })

// Merge freshly captured verbatim strings (tagged with the current area) into
// the running quote list, de-duplicating on text.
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

export default function Interview() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Load once. We then own the conversation in local state.
  const [client] = useState(() => getClient(id))

  const [messages, setMessages] = useState(() => client?.messages ?? [])
  const [coverage, setCoverage] = useState(
    () => client?.coverage ?? emptyCoverage()
  )
  const [quotes, setQuotes] = useState(() => client?.quotes ?? [])
  const [currentArea, setCurrentArea] = useState(null)

  const [pending, setPending] = useState(false) // awaiting a chat reply
  const [error, setError] = useState(null) // last turn failed (inline retry)
  const [generating, setGenerating] = useState(false) // synthesizing the brief
  const [genError, setGenError] = useState(null)

  const [input, setInput] = useState('')

  const quotesRef = useRef(quotes) // avoid stale closure when accumulating
  quotesRef.current = quotes
  const retryHistoryRef = useRef(null) // history to replay on retry
  const kickedOff = useRef(false) // guard the opening turn (StrictMode-safe)
  const scrollEndRef = useRef(null)
  const taRef = useRef(null)

  // ── Drive one interviewer turn ───────────────────────────────────────────
  // `history` already includes the latest user message (or [] for the opener).
  async function runTurn(history) {
    if (!client) return
    retryHistoryRef.current = history
    setPending(true)
    setError(null)
    try {
      const res = await sendMessage(history.map(toWire))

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

      setCurrentArea(res.currentArea ?? null)

      if (Array.isArray(res.capturedQuotes) && res.capturedQuotes.length) {
        const merged = mergeQuotes(
          quotesRef.current,
          res.capturedQuotes,
          res.currentArea
        )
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

  // ── Kick off the interview on first ever load ──────────────────────────────
  useEffect(() => {
    if (!client) return
    if (kickedOff.current) return
    if ((client.messages?.length ?? 0) === 0 && messages.length === 0) {
      kickedOff.current = true
      runTurn([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Auto-scroll to the newest message / typing indicator ───────────────────
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages, pending])

  // ── Send a client answer ───────────────────────────────────────────────────
  function handleSend() {
    const text = input.trim()
    if (!text || pending || generating) return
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
  async function handleFinish() {
    if (generating || pending) return
    setGenerating(true)
    setGenError(null)
    try {
      const brief = await generateBrief(messages.map(toWire))
      saveBrief(id, brief)
      navigate(`/brief/${id}`)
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

  // ── Unknown client ─────────────────────────────────────────────────────────
  if (!client) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-ink">Client not found</h1>
        <p className="mt-3 text-muted">
          This interview may have been deleted, or the link is wrong.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-full bg-honey px-5 py-2.5 font-medium text-card shadow-honey transition-transform hover:-translate-y-0.5"
        >
          Back to clients
        </Link>
      </div>
    )
  }

  // ── Reusable: the signature panels ─────────────────────────────────────────
  const map = <DiscoveryMap coverage={coverage} currentArea={currentArea} />
  const rail = <QuoteRail quotes={quotes} />

  return (
    <div className="lg:flex lg:h-screen lg:flex-col">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 shrink-0 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              className="group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
            >
              <span
                aria-hidden="true"
                className="transition-transform group-hover:-translate-x-0.5"
              >
                ←
              </span>
              <span className="hidden sm:inline">All clients</span>
            </Link>
            <span className="h-4 w-px bg-line" aria-hidden="true" />
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg leading-tight text-ink">
                {client.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs text-muted sm:inline">
              <span className="text-sm font-semibold text-ink tabular-nums">
                {coveredCount}
              </span>
              <span className="text-faint">/8</span> covered
            </span>
            <button
              type="button"
              onClick={handleFinish}
              disabled={generating || pending}
              title={
                ready
                  ? 'Generate the copy brief'
                  : 'You can finish anytime — more coverage makes a richer brief'
              }
              className={
                'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-200 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 ' +
                (ready
                  ? 'bg-honey text-card shadow-honey hover:bg-honey-600 hover:shadow-lift'
                  : 'border border-line bg-card text-ink shadow-soft hover:shadow-lift')
              }
            >
              {generating ? (
                <>
                  <Spinner />
                  Writing the brief…
                </>
              ) : (
                <>
                  Finish &amp; generate brief
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────────────────────── */}
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:grid lg:h-full lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6 lg:px-8">
        {/* Mobile: the signature map, above the chat */}
        <div className="pt-5 lg:hidden">{map}</div>

        {/* Chat column */}
        <div className="flex min-h-0 flex-col pt-5 lg:h-full lg:pt-6">
          <div className="flex-1 space-y-5 overflow-y-auto pb-4 lg:min-h-0">
            {messages.map((m, i) => (
              <ChatMessage
                key={i}
                role={m.role}
                content={m.content}
                isProbe={m.isProbe}
              />
            ))}

            {pending && <TypingIndicator />}

            {error && (
              <ErrorBubble message={error} onRetry={retry} retrying={pending} />
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Composer */}
          <div className="shrink-0 border-t border-line pb-5 pt-3 lg:pb-6">
            {genError && (
              <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-honey-200 bg-honey-50 px-4 py-2.5 text-sm text-honey-700">
                <span>{genError}</span>
                <button
                  onClick={handleFinish}
                  className="shrink-0 font-medium underline-offset-2 hover:underline"
                >
                  Try again
                </button>
              </div>
            )}
            <div className="flex items-end gap-2 rounded-2xl border border-line bg-card p-2 shadow-soft transition focus-within:border-honey-300 focus-within:shadow-lift">
              <textarea
                ref={taRef}
                rows={1}
                value={input}
                onChange={autoGrow}
                onKeyDown={handleKeyDown}
                disabled={generating}
                placeholder={
                  hasConversation
                    ? 'Type your answer…'
                    : 'Answer here to begin…'
                }
                aria-label="Your answer"
                className="max-h-40 flex-1 resize-none bg-transparent px-3 py-2 text-[15px] leading-relaxed text-ink outline-none placeholder:text-faint disabled:opacity-50"
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={!input.trim() || pending || generating}
                aria-label="Send answer"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-honey text-card shadow-honey transition hover:bg-honey-600 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </button>
            </div>
            <p className="mt-2 px-1 font-mono text-[11px] text-faint">
              Enter to send · Shift+Enter for a new line
            </p>
          </div>
        </div>

        {/* Desktop sidebar — the signature element, always in view */}
        <aside className="hidden min-h-0 flex-col gap-5 overflow-y-auto py-6 lg:flex">
          {map}
          {rail}
        </aside>

        {/* Mobile: the quote rail, below the chat */}
        <div className="pb-10 lg:hidden">{rail}</div>
      </div>
    </div>
  )
}

// ── Small bits ───────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <svg
      className="animate-spin"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ animationDuration: '0.8s' }}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
        opacity="0.25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ErrorBubble({ message, onRetry, retrying }) {
  return (
    <div className="flex items-start justify-start gap-3 animate-fade-up">
      <div
        className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-honey-50 text-honey-700"
        aria-hidden="true"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 9v4M12 17h.01" />
          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
        </svg>
      </div>
      <div className="max-w-[82%] rounded-2xl rounded-tl-md border border-honey-200 bg-honey-50 px-4 py-3 sm:max-w-[78%]">
        <p className="text-[15px] leading-relaxed text-ink">{message}</p>
        <button
          onClick={onRetry}
          disabled={retrying}
          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-honey px-3.5 py-1.5 text-sm font-medium text-card shadow-honey transition hover:bg-honey-600 disabled:opacity-50"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Try again
        </button>
      </div>
    </div>
  )
}
