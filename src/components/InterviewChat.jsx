// ─────────────────────────────────────────────────────────────────────────
// InterviewChat — the presentational chat column + composer, driven entirely by
// a useInterviewSession() object. Shared by the copywriter Interview screen and
// the client-facing /i/:id flow so both behave identically. Owns nothing but
// scroll position; all state lives in the session hook.
// ─────────────────────────────────────────────────────────────────────────

import { useEffect, useRef } from 'react'
import ChatMessage, { TypingIndicator } from './ChatMessage.jsx'

export default function InterviewChat({ session, onRetryFinish, idlePlaceholder }) {
  const {
    messages,
    pending,
    error,
    retry,
    input,
    autoGrow,
    handleKeyDown,
    handleSend,
    generating,
    genError,
    capReached,
    hasConversation,
    taRef,
  } = session

  const scrollEndRef = useRef(null)
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [messages, pending])

  return (
    <div className="flex min-h-0 flex-col pt-5 lg:h-full lg:pt-6">
      {/* Messages */}
      <div className="flex-1 space-y-5 overflow-y-auto pb-4 lg:min-h-0">
        {messages.map((m, i) => (
          <ChatMessage key={i} role={m.role} content={m.content} isProbe={m.isProbe} />
        ))}

        {pending && <TypingIndicator />}
        {error && <ErrorBubble message={error} onRetry={retry} retrying={pending} />}

        <div ref={scrollEndRef} />
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-line pb-5 pt-3 lg:pb-6">
        {genError && (
          <div className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-honey-200 bg-honey-50 px-4 py-2.5 text-sm text-honey-700">
            <span>{genError}</span>
            <button
              onClick={onRetryFinish}
              className="shrink-0 font-medium underline-offset-2 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {capReached ? (
          <div className="rounded-2xl border border-dashed border-line bg-card px-4 py-3.5 text-center text-sm text-muted">
            That's plenty for this demo run — wrap up to see the brief it built.
          </div>
        ) : (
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
                  : idlePlaceholder || 'Answer here to begin…'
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
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </button>
          </div>
        )}

        {!capReached && (
          <p className="mt-2 px-1 font-mono text-[11px] text-faint">
            Enter to send · Shift+Enter for a new line
          </p>
        )}
      </div>
    </div>
  )
}

function ErrorBubble({ message, onRetry, retrying }) {
  return (
    <div className="flex items-start justify-start gap-3 animate-fade-up">
      <div
        className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-honey-50 text-honey-700"
        aria-hidden="true"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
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
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Try again
        </button>
      </div>
    </div>
  )
}
