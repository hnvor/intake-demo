// ─────────────────────────────────────────────────────────────────────────
// BriefSection — one of the 8 discovery areas rendered as an editorial block.
// Eyebrow (mono index + label) · title (Fraunces) · summary · bullets.
// Props: { index, title, summary, bullets, last }
// ─────────────────────────────────────────────────────────────────────────

export default function BriefSection({ index, title, summary, bullets = [], last = false }) {
  const num = String(index + 1).padStart(2, '0')

  return (
    <section
      className={`grid grid-cols-1 gap-x-10 gap-y-3 py-8 sm:grid-cols-[8rem_1fr] ${
        last ? '' : 'border-b border-line'
      }`}
    >
      {/* Eyebrow rail — mono index + area name */}
      <div className="flex items-baseline gap-3 sm:flex-col sm:gap-1.5 sm:pt-1">
        <span className="label-mono text-honey-600">{num}</span>
        <span className="label-mono">{title}</span>
      </div>

      {/* Body — title, summary, bullets */}
      <div>
        <h3 className="font-display text-2xl text-ink">{title}</h3>

        {summary ? (
          <p className="mt-2 max-w-prose text-[1.0625rem] leading-relaxed text-ink/90">
            {summary}
          </p>
        ) : null}

        {bullets.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {bullets.map((b, i) => (
              <li key={i} className="flex gap-3 text-[0.9375rem] leading-relaxed text-muted">
                <span
                  aria-hidden="true"
                  className="mt-[0.55rem] h-1.5 w-1.5 flex-none rounded-full bg-honey-200"
                />
                <span className="text-ink/80">{b}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  )
}
