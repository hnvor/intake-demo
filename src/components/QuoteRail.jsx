// ─────────────────────────────────────────────────────────────────────────
// QuoteRail — the client's exact words "lifted" out of the conversation into a
// marigold-highlighted rail, accumulating live. The other half of the signature
// element: it shows, in real time, the copy-ready raw material being captured.
// Newest quotes appear at the top so a new "lift" is immediately visible.
// ─────────────────────────────────────────────────────────────────────────

import { labelFor } from '../lib/areas.js'

function EmptyState() {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-6 text-center">
      <svg
        className="mx-auto mb-2 text-honey-200"
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M7 7h4v6c0 2.2-1.5 3.7-4 4v-2c1.2-.3 2-1 2-2H7V7zm7 0h4v6c0 2.2-1.5 3.7-4 4v-2c1.2-.3 2-1 2-2h-2V7z" />
      </svg>
      <p className="text-sm leading-snug text-muted">
        The client's exact words land here — lifted verbatim, the moment they say
        something worth a headline.
      </p>
    </div>
  )
}

export default function QuoteRail({ quotes = [] }) {
  // Newest first, without mutating the source array.
  const ordered = quotes.slice().reverse()

  return (
    <section className="card p-5" aria-label="Lifted quotes">
      <header className="flex items-center justify-between">
        <span className="label-mono">Lifted quotes</span>
        <span className="font-mono text-xs text-faint tabular-nums">
          {quotes.length}
        </span>
      </header>

      {ordered.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="mt-4 space-y-4">
          {ordered.map((q) => (
            <li
              key={`${q.area}:${q.text}`}
              className="relative animate-fade-up pl-5"
            >
              <span
                className="absolute left-0 top-0 font-display text-2xl leading-none text-honey"
                aria-hidden="true"
              >
                &ldquo;
              </span>
              <p className="font-display text-[15px] leading-snug text-ink">
                <span className="quote-highlight">{q.text}</span>
              </p>
              <div className="label-mono mt-1.5 text-faint">
                {labelFor(q.area)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
