// ─────────────────────────────────────────────────────────────────────────
// DiscoveryMap — the SIGNATURE element. The 8 discovery areas, each filling as
// the conversation deepens. Honey while in-progress, locking to sage once an
// area is "covered". The current area is gently highlighted. A "covered N/8"
// mono readout gives an at-a-glance pulse.
// ─────────────────────────────────────────────────────────────────────────

import { AREAS } from '../lib/areas.js'

export const COVERED_AT = 60 // an area counts as "covered" at >= 60%

function clampPct(n) {
  const v = Math.round(Number(n) || 0)
  return v < 0 ? 0 : v > 100 ? 100 : v
}

function Check() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}

function AreaRow({ area, pct, isDone, isCurrent }) {
  return (
    <div
      className={`rounded-xl px-3 py-2.5 transition-colors duration-300 ${
        isCurrent ? 'bg-honey-50' : ''
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {isCurrent && (
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-honey-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-honey" />
            </span>
          )}
          <span
            className={`truncate text-sm ${
              isCurrent
                ? 'font-medium text-honey-700'
                : isDone
                ? 'text-ink'
                : 'text-muted'
            }`}
          >
            {area.label}
          </span>
        </div>
        <span
          className={`label-mono shrink-0 tabular-nums ${
            isDone ? 'text-sage' : 'text-faint'
          }`}
        >
          {isDone ? <Check /> : pct > 0 ? `${pct}%` : '·'}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line-card">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${
            isDone ? 'bg-sage' : 'bg-honey'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default function DiscoveryMap({ coverage = {}, currentArea = null }) {
  const rows = AREAS.map((area) => {
    const pct = clampPct(coverage[area.key])
    return { area, pct, isDone: pct >= COVERED_AT, isCurrent: area.key === currentArea }
  })
  const coveredCount = rows.filter((r) => r.isDone).length

  return (
    <section className="card p-5" aria-label="Discovery map">
      <header className="flex items-center justify-between">
        <span className="label-mono">Discovery map</span>
        <span className="font-mono text-xs text-muted">
          <span className="text-sm font-semibold text-ink tabular-nums">
            {coveredCount}
          </span>
          <span className="text-faint">/8</span> covered
        </span>
      </header>

      <div className="mt-4 space-y-0.5">
        {rows.map((r) => (
          <AreaRow
            key={r.area.key}
            area={r.area}
            pct={r.pct}
            isDone={r.isDone}
            isCurrent={r.isCurrent}
          />
        ))}
      </div>
    </section>
  )
}
