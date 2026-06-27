// ─────────────────────────────────────────────────────────────────────────
// Interview — the copywriter's own view of a live discovery conversation.
// Route /interview/:id. Same chat engine the client gets (useInterviewSession
// + InterviewChat), wrapped in copywriter chrome: a back link, the covered
// count, the signature DiscoveryMap + QuoteRail, and "Finish & generate brief".
// The client-facing version of this same conversation lives at /i/:id.
// ─────────────────────────────────────────────────────────────────────────

import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useInterviewSession } from '../hooks/useInterviewSession.js'
import InterviewChat from '../components/InterviewChat.jsx'
import DiscoveryMap from '../components/DiscoveryMap.jsx'
import QuoteRail from '../components/QuoteRail.jsx'

export default function Interview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const session = useInterviewSession(id)
  const { client, coverage, currentArea, quotes, coveredCount, ready, generating, pending } = session

  // Kick the opening turn on first load.
  useEffect(() => {
    session.start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFinish = () => session.finish(() => navigate(`/brief/${id}`))

  if (!client) return <NotFound />

  const map = <DiscoveryMap coverage={coverage} currentArea={currentArea} />
  const rail = <QuoteRail quotes={quotes} />

  return (
    <div className="lg:flex lg:h-screen lg:flex-col">
      <header className="sticky top-0 z-30 shrink-0 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/dashboard"
              className="group inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
            >
              <span aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5">←</span>
              <span className="hidden sm:inline">All clients</span>
            </Link>
            <span className="h-4 w-px bg-line" aria-hidden="true" />
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg leading-tight text-ink">{client.name}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs text-muted sm:inline">
              <span className="text-sm font-semibold text-ink tabular-nums">{coveredCount}</span>
              <span className="text-faint">/8</span> covered
            </span>
            <button
              type="button"
              onClick={handleFinish}
              disabled={generating || pending}
              title={ready ? 'Generate the copy brief' : 'You can finish anytime — more coverage makes a richer brief'}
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
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:grid lg:h-full lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6 lg:px-8">
        <div className="pt-5 lg:hidden">{map}</div>

        <InterviewChat session={session} onRetryFinish={handleFinish} />

        <aside className="hidden min-h-0 flex-col gap-5 overflow-y-auto py-6 lg:flex">
          {map}
          {rail}
        </aside>

        <div className="pb-10 lg:hidden">{rail}</div>
      </div>
    </div>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ animationDuration: '0.8s' }}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="font-display text-3xl text-ink">Client not found</h1>
      <p className="mt-3 text-muted">This interview may have been deleted, or the link is wrong.</p>
      <Link
        to="/dashboard"
        className="mt-8 inline-flex rounded-full bg-honey px-5 py-2.5 font-medium text-card shadow-honey transition-transform hover:-translate-y-0.5"
      >
        Back to clients
      </Link>
    </div>
  )
}
