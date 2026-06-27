// ─────────────────────────────────────────────────────────────────────────
// Landing — the front door at /. Explains Intake to a cold visitor in five
// seconds, shows the product's own world (a thin answer getting a "digging
// deeper" follow-up beside the filling discovery map), and routes into the
// live demo. Warm, editorial, disciplined — one honey accent throughout.
// ─────────────────────────────────────────────────────────────────────────

import { Link } from 'react-router-dom'
import { AREAS } from '../lib/areas.js'

const GITHUB_URL = 'https://github.com/hnvor/intake-demo'

function Wordmark() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Intake home">
      <span className="flex h-8 w-8 items-center justify-center rounded-[0.6rem] bg-honey text-card shadow-honey" aria-hidden="true">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5h16M4 10h10M4 15h7" />
          <path d="M15 19l2.5 2.5L22 16" />
        </svg>
      </span>
      <span className="font-display text-xl tracking-tight text-ink">Intake</span>
    </Link>
  )
}

function GitHubLink({ className = '' }) {
  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noreferrer"
      className={'inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink ' + className}
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49l-.01-1.7c-2.78.62-3.37-1.37-3.37-1.37-.46-1.19-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.34 9.34 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9l-.01 2.81c0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2z" />
      </svg>
      <span className="hidden sm:inline">Source</span>
    </a>
  )
}

// The hero's product visual: a thin answer earning a follow-up, next to the
// discovery map starting to fill. The page's one memorable moment.
function HeroVisual() {
  const shown = ['offer', 'avatar', 'transformation', 'origin']
  const cov = { offer: 100, avatar: 35 }
  return (
    <div className="card relative w-full max-w-md p-5 shadow-lift sm:p-6">
      <span className="label-mono">Live interview</span>

      <div className="mt-4 space-y-3">
        {/* assistant question */}
        <Bubble role="assistant">Who is this really for?</Bubble>
        {/* thin client answer */}
        <Bubble role="user">Anyone who wants to grow, I guess.</Bubble>
        {/* the probe */}
        <div className="space-y-1.5">
          <span className="label-mono inline-flex items-center gap-1 rounded-full border border-honey-200 bg-honey-50 px-2 py-0.5 text-honey-700">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            digging deeper
          </span>
          <Bubble role="assistant">
            Let&rsquo;s get specific — picture the last person who paid you. What were they
            stuck on the night before they reached out?
          </Bubble>
        </div>
      </div>

      {/* mini discovery map */}
      <div className="mt-5 rounded-xl border border-line-card bg-paper/60 p-3.5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="label-mono">Discovery map</span>
          <span className="font-mono text-xs text-muted"><span className="font-semibold text-ink">1</span><span className="text-faint">/8</span></span>
        </div>
        <div className="space-y-1.5">
          {shown.map((key) => {
            const a = AREAS.find((x) => x.key === key)
            const v = cov[key] ?? 0
            const done = v >= 60
            return (
              <div key={key} className="flex items-center gap-2.5">
                <span className={`w-28 shrink-0 truncate text-xs ${done ? 'text-ink' : 'text-muted'}`}>{a.label}</span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line-card">
                  <span className={`block h-full rounded-full ${done ? 'bg-sage' : 'bg-honey'}`} style={{ width: `${v}%` }} />
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Bubble({ role, children }) {
  if (role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md border border-honey-100 bg-honey-50 px-3.5 py-2 text-[13.5px] leading-snug text-ink">
          {children}
        </div>
      </div>
    )
  }
  return (
    <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-line-card bg-card px-3.5 py-2 text-[13.5px] leading-snug text-ink shadow-soft">
      {children}
    </div>
  )
}

function PrimaryCta({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2 rounded-full bg-honey px-6 py-3 text-[15px] font-medium text-card shadow-honey transition-all hover:bg-honey-600 hover:shadow-lift active:translate-y-px"
    >
      {children}
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </Link>
  )
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-paper">
      {/* Nav */}
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Wordmark />
          <div className="flex items-center gap-5">
            <GitHubLink />
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium text-ink shadow-soft transition-all hover:shadow-lift"
            >
              Open the demo
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <div className="animate-fade-up">
            <span className="label-mono">An intake interview that runs itself</span>
            <h1 className="mt-4 font-display text-[2.6rem] leading-[1.06] text-ink sm:text-[3.5rem]">
              Stop chasing clients for the details. Let them{' '}
              <span className="quote-highlight">talk it out</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Intake interviews your client in plain conversation, pushes back when an answer is
              vague, and hands you a structured brief — written in their own words — across the
              eight things you need to write the copy.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <PrimaryCta to="/dashboard">See the live demo</PrimaryCta>
              <Link
                to="/brief/seed-coach"
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-medium text-ink transition-colors hover:text-honey-700"
              >
                Read a sample brief
              </Link>
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-line bg-card/40">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <span className="label-mono">How it works</span>
          <div className="mt-7 grid gap-8 sm:grid-cols-3 sm:gap-6">
            {[
              { n: '01', t: 'Send the link', d: 'Name a client, get a link, send it over. No account for them to create.' },
              { n: '02', t: 'They talk, it digs', d: 'A natural conversation — and a sharper follow-up whenever an answer is thin.' },
              { n: '03', t: 'You get the brief', d: 'Eight clean sections plus their exact words, ready to write from.' },
            ].map((s) => (
              <div key={s.n}>
                <span className="font-mono text-sm text-honey-600">{s.n}</span>
                <h3 className="mt-2 font-display text-xl text-ink">{s.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The eight areas */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <span className="label-mono">What it covers</span>
            <h2 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
              The eight things copy actually needs.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Not a generic questionnaire — the discovery a sales page is built from. Each area is
              tracked live and only counts as covered once the answers have real substance.
            </p>
          </div>
          <div className="mt-9 grid gap-px overflow-hidden rounded-2xl border border-line-card bg-line-card sm:grid-cols-2 lg:grid-cols-4">
            {AREAS.map((a, i) => (
              <div key={a.key} className="bg-card p-5">
                <span className="font-mono text-xs text-faint">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-1.5 font-display text-lg text-ink">{a.label}</h3>
                <p className="mt-1.5 text-sm leading-snug text-muted">{a.hint}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The clever bit */}
      <section className="border-t border-line bg-card/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div className="max-w-xl">
            <span className="label-mono">Why it digs instead of marching</span>
            <h2 className="mt-3 font-display text-3xl leading-tight text-ink sm:text-4xl">
              It doesn&rsquo;t run a script. It decides when to push.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Every turn, the model rates how thin each answer was and how covered each area is.
              A vague answer earns a follow-up; a rich one moves on. That same judgment drives the
              live map and lifts the quotes — one structured reply, doing four jobs at once.
            </p>
          </div>
          <pre className="overflow-x-auto rounded-2xl border border-line-card bg-ink/[0.96] p-5 font-mono text-[12.5px] leading-relaxed text-paper/90 shadow-soft">
{`{
  "reply": "Picture the last person who paid you…",
  "coverage": { "offer": 100, "avatar": 35, … },
  "currentArea": "avatar",
  "isProbe": true,            `}<span className="text-honey-200">{`// ← dig deeper`}</span>{`
  "capturedQuotes": [
    "looks like freedom and feels like a cage"
  ]
}`}
          </pre>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16 text-center sm:px-8 sm:py-24">
          <h2 className="mx-auto max-w-2xl font-display text-3xl leading-tight text-ink sm:text-[2.75rem]">
            Try it the way your client would.
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-muted">
            Open the dashboard, start an interview, and give it a vague answer on purpose — watch
            it dig.
          </p>
          <div className="mt-9 flex justify-center">
            <PrimaryCta to="/dashboard">Open the live demo</PrimaryCta>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-7 sm:px-8">
          <Wordmark />
          <span className="label-mono normal-case tracking-normal text-faint">
            A demo · runs on a live model · data stays in your browser
          </span>
          <GitHubLink />
        </div>
      </footer>
    </div>
  )
}
