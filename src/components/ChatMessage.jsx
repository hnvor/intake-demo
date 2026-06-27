// ─────────────────────────────────────────────────────────────────────────
// ChatMessage — one warm chat bubble. Assistant on the left (white card with a
// honey avatar), client on the right (warm honey-tinted bubble). Assistant
// follow-ups that "dig deeper" carry a marigold "digging deeper" badge — the
// visible proof of the smart-probe feature. Also exports <TypingIndicator/>.
// ─────────────────────────────────────────────────────────────────────────

function Avatar() {
  return (
    <div
      className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-honey-300 to-honey-600 text-card shadow-honey"
      aria-hidden="true"
    >
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l1.7 6.1L20 10l-6.3 1.9L12 18l-1.7-6.1L4 10l6.3-1.9L12 2z" />
      </svg>
    </div>
  )
}

function ProbeBadge() {
  return (
    <span className="label-mono mb-1.5 inline-flex items-center gap-1 rounded-full border border-honey-200 bg-honey-50 px-2 py-0.5 text-honey-700">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </svg>
      digging deeper
    </span>
  )
}

export function TypingIndicator() {
  return (
    <div className="flex items-start justify-start gap-3 animate-fade-up">
      <Avatar />
      <div
        className="card flex items-center gap-1.5 rounded-2xl rounded-tl-md px-4 py-4"
        role="status"
        aria-label="Intake is typing"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 rounded-full bg-honey-300"
            style={{
              animation: 'intake-typing 1.2s infinite',
              animationDelay: `${i * 0.16}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

export default function ChatMessage({ role, content, isProbe }) {
  const isUser = role === 'user'

  if (isUser) {
    return (
      <div className="flex justify-end animate-fade-up">
        <div className="max-w-[82%] rounded-2xl rounded-br-md border border-honey-100 bg-honey-50 px-4 py-3 text-ink shadow-soft sm:max-w-[75%]">
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{content}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start justify-start gap-3 animate-fade-up">
      <Avatar />
      <div className="max-w-[82%] sm:max-w-[78%]">
        {isProbe && <ProbeBadge />}
        <div className="card rounded-2xl rounded-tl-md px-4 py-3">
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-ink">
            {content}
          </p>
        </div>
      </div>
    </div>
  )
}
