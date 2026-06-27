// ─────────────────────────────────────────────────────────────────────────
// ClientCard — one client on the copywriter's dashboard.
//
// Shows: name, brief.headline (or "Interview in progress"), a status pill
// (sage = brief ready, marigold = in progress), a mini "discovery map"
// coverage indicator echoing the signature element, and a relative timestamp.
//
// Clicking the card routes to /brief/:id (brief_ready) or /interview/:id.
// ─────────────────────────────────────────────────────────────────────────

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AREAS } from '../lib/areas.js'

// An area counts as "covered" once the interview has dug in enough.
const COVERED_AT = 60

function initials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '·'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function timeAgo(ts) {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? 's' : ''} ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  return new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

// Mini discovery map — 8 segments that fill as the conversation deepens.
function CoverageMeter({ coverage }) {
  const covered = AREAS.filter((a) => (coverage?.[a.key] ?? 0) >= COVERED_AT)
    .length

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1" aria-hidden="true">
        {AREAS.map((a) => {
          const v = coverage?.[a.key] ?? 0
          const cls =
            v >= COVERED_AT
              ? 'bg-sage'
              : v > 0
                ? 'bg-honey-200'
                : 'bg-line'
          return (
            <span
              key={a.key}
              title={`${a.label} · ${v}%`}
              className={`h-1.5 flex-1 rounded-full transition-colors ${cls}`}
            />
          )
        })}
      </div>
      <span className="label-mono">{covered}/8 covered</span>
    </div>
  )
}

function StatusPill({ status }) {
  const ready = status === 'brief_ready'
  return (
    <span
      className={
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide ' +
        (ready
          ? 'bg-sage-100 text-sage-600'
          : 'bg-honey-50 text-honey-700')
      }
    >
      <span
        className={
          'h-1.5 w-1.5 rounded-full ' + (ready ? 'bg-sage' : 'bg-honey')
        }
      />
      {ready ? 'Brief ready' : 'In progress'}
    </span>
  )
}

// Inline "copy the client link" — stops propagation so it doesn't open the card.
function CardCopyLink({ value }) {
  const [copied, setCopied] = useState(false)
  const copy = async (e) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* ignore in a demo */
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={
        'inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors ' +
        (copied ? 'text-sage-600' : 'text-muted hover:text-honey-700')
      }
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {copied ? (
          <path d="M20 6L9 17l-5-5" />
        ) : (
          <>
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </>
        )}
      </svg>
      {copied ? 'Copied' : 'Copy link'}
    </button>
  )
}

export default function ClientCard({ client, shareLink }) {
  const navigate = useNavigate()
  const ready = client.status === 'brief_ready'
  const dest = ready ? `/brief/${client.id}` : `/interview/${client.id}`

  const go = () => navigate(dest)
  const onKey = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      go()
    }
  }

  const title = ready
    ? client.headline || client.brief?.headline || 'Brief ready'
    : 'Interview in progress'

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={go}
      onKeyDown={onKey}
      className="card group flex cursor-pointer flex-col gap-5 p-6 text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-lift"
    >
      {/* top row: avatar + name, status pill */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-honey-50 font-mono text-xs font-semibold tracking-wide text-honey-700"
            aria-hidden="true"
          >
            {initials(client.name)}
          </span>
          <h3 className="font-display text-lg leading-tight text-ink">
            {client.name}
          </h3>
        </div>
        <StatusPill status={client.status} />
      </div>

      {/* headline / progress line */}
      <p
        className={
          'min-h-[2.8em] text-[15px] leading-snug ' +
          (ready ? 'text-ink/80' : 'italic text-muted')
        }
      >
        {title}
      </p>

      {/* coverage meter */}
      <CoverageMeter coverage={client.coverage} />

      {/* footer */}
      <div className="flex items-center justify-between border-t border-line-card pt-4">
        {!ready && shareLink ? (
          <CardCopyLink value={shareLink} />
        ) : (
          <span className="label-mono normal-case tracking-normal text-faint">
            {timeAgo(client.createdAt)}
          </span>
        )}
        <span className="flex items-center gap-1 text-[13px] font-medium text-honey-700 opacity-0 transition-opacity group-hover:opacity-100">
          {ready ? 'View brief' : 'Continue'}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </div>
  )
}
