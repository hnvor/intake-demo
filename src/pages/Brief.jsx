// ─────────────────────────────────────────────────────────────────────────
// Brief — the clean deliverable a copywriter writes from. Route /brief/:id.
// Two tabs:
//   • Brief        — header (client + headline), the 8 discovery sections in
//                    canonical order, and an "In their own words" quote rail.
//   • Conversation — the full transcript, read-only, with "digging deeper"
//                    follow-ups still marked.
// Plus a back link to the dashboard and a "Copy brief" plain-text affordance.
// If client.brief is null, shows a gentle continue-the-interview state.
// ─────────────────────────────────────────────────────────────────────────

import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getClient } from '../store/clients.js'
import { AREA_KEYS, labelFor } from '../lib/areas.js'
import BriefSection from '../components/BriefSection.jsx'
import BriefQuotes from '../components/BriefQuotes.jsx'
import DiscoveryMap from '../components/DiscoveryMap.jsx'
import QuoteRail from '../components/QuoteRail.jsx'

// Order brief.sections into the frozen canonical order, defensively.
function orderedSections(sections = []) {
  const byKey = Object.fromEntries(sections.map((s) => [s.key, s]))
  return AREA_KEYS.map((key) => byKey[key]).filter(Boolean)
}

// Build a plain-text version of the brief for the clipboard.
function briefToText(client) {
  const b = client.brief
  const lines = []
  lines.push(client.name)
  if (b.headline) lines.push(b.headline)
  lines.push('')

  orderedSections(b.sections).forEach((s) => {
    lines.push((s.title || labelFor(s.key)).toUpperCase())
    if (s.summary) lines.push(s.summary)
    ;(s.bullets || []).forEach((bullet) => lines.push(`  • ${bullet}`))
    lines.push('')
  })

  if (b.pullQuotes?.length) {
    lines.push('IN THEIR OWN WORDS')
    b.pullQuotes.forEach((q) => lines.push(`  "${q.text}"  — ${labelFor(q.area)}`))
    lines.push('')
  }

  return lines.join('\n').trim() + '\n'
}

// ── Small UI bits ──────────────────────────────────────────────────────────

function BackLink() {
  return (
    <Link
      to="/dashboard"
      className="group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
    >
      <span aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5">
        ←
      </span>
      All clients
    </Link>
  )
}

function Tabs({ active, onChange, hasBrief }) {
  const tabs = [
    { key: 'brief', label: 'Brief', enabled: hasBrief },
    { key: 'conversation', label: 'Conversation', enabled: true },
  ]
  return (
    <div role="tablist" aria-label="View" className="inline-flex rounded-full bg-paper p-1 ring-1 ring-line">
      {tabs.map((t) => {
        const isActive = active === t.key
        return (
          <button
            key={t.key}
            role="tab"
            aria-selected={isActive}
            disabled={!t.enabled}
            onClick={() => t.enabled && onChange(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              isActive
                ? 'bg-card text-ink shadow-soft'
                : 'text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

function CopyBriefButton({ client }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(briefToText(client))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard unavailable — silently ignore in a demo */
    }
  }

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium text-ink shadow-soft transition-all hover:shadow-lift active:translate-y-px"
    >
      <span aria-hidden="true" className={copied ? 'text-sage' : 'text-honey-600'}>
        {copied ? '✓' : '⧉'}
      </span>
      {copied ? 'Copied to clipboard' : 'Copy brief'}
    </button>
  )
}

// Read-only transcript bubbles for the Conversation tab.
function Transcript({ messages = [] }) {
  if (!messages.length) {
    return (
      <p className="py-12 text-center text-muted">No conversation recorded yet.</p>
    )
  }
  return (
    <div className="max-w-2xl space-y-5 py-2">
      {messages.map((m, i) => {
        const isAssistant = m.role === 'assistant'
        return (
          <div
            key={i}
            className={`flex flex-col ${isAssistant ? 'items-start' : 'items-end'}`}
          >
            <div className="mb-1 flex items-center gap-2 px-1">
              <span className="label-mono text-faint">
                {isAssistant ? 'Interviewer' : 'Client'}
              </span>
              {m.isProbe ? (
                <span className="label-mono rounded-full bg-honey-50 px-2 py-0.5 text-honey-700">
                  digging deeper
                </span>
              ) : null}
            </div>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-[0.9375rem] leading-relaxed ${
                isAssistant
                  ? `bg-card text-ink shadow-soft ${
                      m.isProbe ? 'border border-honey-200' : 'border border-line-card'
                    }`
                  : 'bg-ink text-paper'
              }`}
            >
              {m.content}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function Brief() {
  const { id } = useParams()
  const client = useMemo(() => getClient(id), [id])
  const hasBrief = !!client?.brief
  const [tab, setTab] = useState(hasBrief ? 'brief' : 'conversation')

  // Unknown id.
  if (!client) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl text-ink">Client not found</h1>
        <p className="mt-3 text-muted">
          This brief may have been deleted, or the link is wrong.
        </p>
        <Link
          to="/dashboard"
          className="mt-8 inline-flex rounded-full bg-honey px-5 py-2.5 font-medium text-card shadow-honey transition-transform hover:-translate-y-0.5"
        >
          Back to clients
        </Link>
      </div>
    )
  }

  const brief = client.brief
  const sections = brief ? orderedSections(brief.sections) : []

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b border-line bg-paper/80 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-4">
          <BackLink />
          <div className="flex items-center gap-3">
            <Tabs active={tab} onChange={setTab} hasBrief={hasBrief} />
            {hasBrief ? <CopyBriefButton client={client} /> : null}
          </div>
        </div>
      </header>

      <main
        className={
          'mx-auto px-5 pb-28 pt-10 ' +
          (tab === 'conversation' ? 'max-w-6xl' : 'max-w-4xl')
        }
      >
        {/* Document header */}
        <div className="animate-fade-up">
          <span className="label-mono text-honey-600">
            {hasBrief ? 'Copywriting brief' : 'Interview in progress'}
          </span>
          <h1 className="mt-3 font-display text-4xl leading-[1.08] text-ink sm:text-5xl">
            {client.name}
          </h1>
          {brief?.headline ? (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
              {brief.headline}
            </p>
          ) : null}
        </div>

        {/* ── BRIEF TAB ── */}
        {tab === 'brief' && hasBrief ? (
          <div className="animate-fade-up mt-10">
            <div className="card rounded-3xl px-6 py-2 shadow-soft sm:px-10">
              {sections.map((s, i) => (
                <BriefSection
                  key={s.key}
                  index={i}
                  title={s.title || labelFor(s.key)}
                  summary={s.summary}
                  bullets={s.bullets}
                  last={i === sections.length - 1}
                />
              ))}
            </div>

            <BriefQuotes quotes={brief.pullQuotes} />
          </div>
        ) : null}

        {/* ── CONVERSATION TAB ── */}
        {tab === 'conversation' ? (
          <div className="animate-fade-up mt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-10">
            <Transcript messages={client.messages} />
            <aside className="mt-10 space-y-5 lg:mt-0 lg:sticky lg:top-24">
              <DiscoveryMap coverage={client.coverage} />
              <QuoteRail quotes={client.quotes} />
            </aside>
          </div>
        ) : null}

        {/* ── No brief yet — gentle nudge (shown under the conversation) ── */}
        {!hasBrief ? (
          <div className="animate-fade-up mt-10">
            <div className="card rounded-3xl p-8 text-center sm:p-10">
              <h2 className="font-display text-2xl text-ink">The brief isn't ready yet</h2>
              <p className="mx-auto mt-3 max-w-md text-muted">
                Keep the conversation going to fill in the eight discovery areas — the brief
                builds itself as {client.name} talks.
              </p>
              <Link
                to={`/interview/${client.id}`}
                className="mt-7 inline-flex rounded-full bg-honey px-5 py-2.5 font-medium text-card shadow-honey transition-transform hover:-translate-y-0.5"
              >
                Continue the interview
              </Link>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  )
}
