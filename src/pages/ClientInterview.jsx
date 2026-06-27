// ─────────────────────────────────────────────────────────────────────────
// ClientInterview — the client-facing flow at /i/:id. This is what a
// copywriter's client opens from a shared link: a clean, focused interview with
// no dashboard chrome. Three phases — intro → live conversation → thank-you.
// Same engine as the copywriter's Interview (useInterviewSession + InterviewChat);
// finishing synthesizes the brief, which then appears on the copywriter's
// dashboard (same store), demonstrating the full hand-off in one place.
// ─────────────────────────────────────────────────────────────────────────

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useInterviewSession } from '../hooks/useInterviewSession.js'
import InterviewChat from '../components/InterviewChat.jsx'
import { AREAS } from '../lib/areas.js'
import { COVERED_AT } from '../components/DiscoveryMap.jsx'

function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-[0.6rem] bg-honey text-card shadow-honey" aria-hidden="true">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5h16M4 10h10M4 15h7" />
          <path d="M15 19l2.5 2.5L22 16" />
        </svg>
      </span>
      <span className="font-display text-xl tracking-tight text-ink">Intake</span>
    </div>
  )
}

// Compact 8-segment progress — friendlier than the full discovery map for the
// interviewee, but the same idea: the brief filling up as they talk.
function Progress({ coverage }) {
  const covered = AREAS.filter((a) => (coverage?.[a.key] ?? 0) >= COVERED_AT).length
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex items-center gap-1" aria-hidden="true">
        {AREAS.map((a) => {
          const v = coverage?.[a.key] ?? 0
          const cls = v >= COVERED_AT ? 'bg-sage' : v > 0 ? 'bg-honey-300' : 'bg-line'
          return <span key={a.key} className={`h-1.5 w-4 rounded-full transition-colors ${cls}`} />
        })}
      </div>
      <span className="label-mono whitespace-nowrap text-faint">{covered}/8</span>
    </div>
  )
}

export default function ClientInterview() {
  const { id } = useParams()
  const session = useInterviewSession(id)
  const { client, coverage, ready, generating } = session

  // Resume straight into the conversation if it already has messages.
  const resumed = (client?.messages?.length ?? 0) > 0
  const [phase, setPhase] = useState(resumed ? 'live' : 'intro')

  if (!client) return <NotFound />

  function begin() {
    setPhase('live')
    session.start()
  }
  const handleFinish = () => session.finish(() => setPhase('done'))

  if (phase === 'intro') return <Intro name={client.name} onStart={begin} />
  if (phase === 'done') return <ThankYou />
  if (generating) return <Wrapping />

  return (
    <div className="flex h-screen flex-col bg-paper">
      <header className="sticky top-0 z-30 shrink-0 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-5 py-3.5">
          <Wordmark />
          <div className="flex items-center gap-4">
            <Progress coverage={coverage} />
            <button
              type="button"
              onClick={handleFinish}
              disabled={generating}
              className={
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all active:translate-y-px disabled:opacity-60 ' +
                (ready
                  ? 'bg-honey text-card shadow-honey hover:bg-honey-600'
                  : 'text-muted hover:text-ink')
              }
            >
              {generating ? 'Sending…' : ready ? 'Wrap up & send' : 'Finish early'}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5">
        <InterviewChat
          session={session}
          onRetryFinish={handleFinish}
          idlePlaceholder="Type your answer to begin…"
        />
      </div>
    </div>
  )
}

function Intro({ name, onStart }) {
  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line">
        <div className="mx-auto max-w-2xl px-5 py-4">
          <Wordmark />
        </div>
      </header>
      <main className="mx-auto flex max-w-xl flex-col items-start px-5 py-20 sm:py-28">
        <span className="label-mono text-honey-600">A few questions for {name}</span>
        <h1 className="mt-4 font-display text-[2.25rem] leading-[1.1] text-ink sm:text-5xl">
          Let&rsquo;s get the story straight, in your own words.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          Your copywriter sent this so they can write copy that actually sounds like you.
          It&rsquo;s a short conversation — answer like you&rsquo;d explain it to a friend,
          and it turns your answers into a clean brief for them. About five minutes.
        </p>

        <ul className="mt-8 space-y-2.5">
          {[
            'No form to fill — just talk',
            'It asks a follow-up when something’s worth digging into',
            'Stop whenever you like; nothing is shared until you wrap up',
          ].map((line) => (
            <li key={line} className="flex items-start gap-3 text-[15px] text-ink/80">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-honey" aria-hidden="true" />
              {line}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onStart}
          className="mt-10 inline-flex items-center gap-2 rounded-full bg-honey px-6 py-3 text-[15px] font-medium text-card shadow-honey transition-all hover:bg-honey-600 hover:shadow-lift active:translate-y-px"
        >
          Start
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </main>
    </div>
  )
}

function Wrapping() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-5">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center text-honey" aria-hidden="true">
          <svg className="animate-spin" width="34" height="34" viewBox="0 0 24 24" fill="none" style={{ animationDuration: '0.9s' }}>
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.6" opacity="0.2" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </span>
        <h1 className="mt-6 font-display text-3xl text-ink">Putting your brief together…</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Turning the conversation into a clean brief for your copywriter. Just a few seconds.
        </p>
      </div>
    </div>
  )
}

function ThankYou() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-5">
      <div className="w-full max-w-md text-center animate-fade-up">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sage-100 text-sage-600" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </span>
        <h1 className="mt-7 font-display text-4xl text-ink">All set — thank you.</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Your answers are in, and your copywriter now has a clean brief to write from —
          in your own words. You can close this tab.
        </p>
      </div>
    </div>
  )
}

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="font-display text-3xl text-ink">Interview not found</h1>
      <p className="mt-3 text-muted">This link may be wrong, or the interview was removed.</p>
      <Link
        to="/"
        className="mt-8 inline-flex rounded-full bg-honey px-5 py-2.5 font-medium text-card shadow-honey transition-transform hover:-translate-y-0.5"
      >
        Go to Intake
      </Link>
    </div>
  )
}
