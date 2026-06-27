// ─────────────────────────────────────────────────────────────────────────
// BriefQuotes — the "In their own words" rail. Renders brief.pullQuotes
// ({ text, area }) as lifted client phrases with the signature marigold
// highlight — the exact lines a copywriter can paste straight into copy.
// Props: { quotes: Array<{ text, area }> }
// ─────────────────────────────────────────────────────────────────────────

import { labelFor } from '../lib/areas.js'

export default function BriefQuotes({ quotes = [] }) {
  if (!quotes.length) return null

  return (
    <section className="mt-12">
      <div className="flex items-baseline gap-3">
        <span className="label-mono text-honey-600">★</span>
        <h2 className="font-display text-2xl text-ink">In their own words</h2>
      </div>
      <p className="mt-1.5 max-w-prose text-sm text-muted">
        Verbatim phrases lifted from the conversation — ready to drop straight into copy.
      </p>

      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {quotes.map((q, i) => (
          <li
            key={i}
            className="card flex flex-col gap-3 rounded-xl p-5"
          >
            <p className="font-display text-lg leading-snug text-ink">
              <span className="quote-highlight">{q.text}</span>
            </p>
            <span className="label-mono mt-auto text-faint">{labelFor(q.area)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
