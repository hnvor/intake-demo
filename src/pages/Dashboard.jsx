// ─────────────────────────────────────────────────────────────────────────
// Dashboard — the copywriter's workspace. Route /dashboard.
//
// Wordmark (→ landing) + "New interview" · an editorial thesis line · a warm
// grid of ClientCards. "New interview" names a client, then hands back a
// shareable client link (/i/:id) the copywriter sends out — or opens it to try.
// A "Reset demo" control restores the seed clients for the next visitor.
// ─────────────────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useClients, createClient, resetDemo } from '../store/clients.js'
import ClientCard from '../components/ClientCard.jsx'

function clientLink(id) {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}/i/${id}`
}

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

function NewInterviewButton({ onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'inline-flex items-center gap-2 rounded-full bg-honey px-5 py-2.5 text-sm font-medium text-card shadow-honey transition-all duration-200 hover:bg-honey-600 hover:shadow-lift active:translate-y-px ' +
        className
      }
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
      New interview
    </button>
  )
}

// Small reusable "copy this link" control.
function CopyLink({ value, label = 'Copy link', className = '' }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard unavailable — ignore in a demo */
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className={
        'inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors ' +
        (copied ? 'text-sage-600 ' : 'text-honey-700 hover:text-honey-600 ') +
        className
      }
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {copied ? (
          <path d="M20 6L9 17l-5-5" />
        ) : (
          <>
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </>
        )}
      </svg>
      {copied ? 'Copied' : label}
    </button>
  )
}

function NewInterviewModal({ created, onCreate, onOpen, onClose }) {
  const [name, setName] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = (e) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onCreate(trimmed)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/25 px-5 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="New interview"
        className="card w-full max-w-md animate-fade-up p-7 shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        {!created ? (
          <>
            <span className="label-mono">New interview</span>
            <h2 className="mt-2 font-display text-2xl text-ink">Who are we interviewing?</h2>
            <p className="mt-2 text-[15px] text-muted">
              Use your client&rsquo;s name or business. You can rename it later.
            </p>
            <form onSubmit={submit} className="mt-5">
              <input
                ref={inputRef}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Maya R. — mindset coach"
                className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-[15px] text-ink outline-none transition focus:border-honey focus:bg-card"
              />
              <div className="mt-5 flex items-center justify-end gap-2">
                <button type="button" onClick={onClose} className="rounded-full px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-line hover:text-ink">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!name.trim()}
                  className="inline-flex items-center gap-2 rounded-full bg-honey px-5 py-2.5 text-sm font-medium text-card shadow-honey transition hover:bg-honey-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                >
                  Create
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            </form>
          </>
        ) : (
          <>
            <span className="label-mono text-sage-600">Interview ready</span>
            <h2 className="mt-2 font-display text-2xl text-ink">Send {created.name} the link</h2>
            <p className="mt-2 text-[15px] text-muted">
              They open it, answer a few questions, and the brief lands back here. Or open it
              yourself to see what they&rsquo;d get.
            </p>

            <div className="mt-5 flex items-center gap-2 rounded-xl border border-line bg-paper px-3.5 py-3">
              <span className="truncate font-mono text-[13px] text-muted">{clientLink(created.id)}</span>
              <span className="ml-auto" />
              <CopyLink value={clientLink(created.id)} />
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" onClick={onClose} className="rounded-full px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-line hover:text-ink">
                Done
              </button>
              <button
                type="button"
                onClick={() => onOpen(created.id)}
                className="inline-flex items-center gap-2 rounded-full bg-honey px-5 py-2.5 text-sm font-medium text-card shadow-honey transition hover:bg-honey-600"
              >
                Open the interview
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const clients = useClients()
  const navigate = useNavigate()
  const [modalOpen, setModalOpen] = useState(false)
  const [created, setCreated] = useState(null)

  const openModal = () => {
    setCreated(null)
    setModalOpen(true)
  }
  const closeModal = () => {
    setModalOpen(false)
    setCreated(null)
  }
  const handleCreate = (name) => setCreated(createClient({ name }))
  const openInterview = (id) => navigate(`/i/${id}`)

  const readyCount = clients.filter((c) => c.status === 'brief_ready').length

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Wordmark />
          <NewInterviewButton onClick={openModal} />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <section className="animate-fade-up pt-14 pb-12 sm:pt-20">
          <span className="label-mono">Client intake, done talking</span>
          <h1 className="mt-4 max-w-3xl font-display text-[2.5rem] leading-[1.08] text-ink sm:text-[3.25rem]">
            Turn a messy onboarding call into a brief you can{' '}
            <span className="quote-highlight">actually write from</span>.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            Send a client the link. Intake interviews them in plain conversation, digs deeper
            when answers go thin, and lifts their exact words into a clean brief across eight
            discovery areas.
          </p>
        </section>

        <section>
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="font-display text-xl text-ink">Your clients</h2>
            {clients.length > 0 && (
              <span className="label-mono normal-case tracking-normal text-faint">
                {clients.length} total &middot; {readyCount} brief{readyCount === 1 ? '' : 's'} ready
              </span>
            )}
          </div>

          {clients.length === 0 ? (
            <EmptyState onStart={openModal} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {clients.map((c) => (
                <ClientCard key={c.id} client={c} shareLink={clientLink(c.id)} />
              ))}
            </div>
          )}
        </section>
      </main>

      <DemoFooter />

      {modalOpen && (
        <NewInterviewModal
          created={created}
          onCreate={handleCreate}
          onOpen={openInterview}
          onClose={closeModal}
        />
      )}
    </div>
  )
}

function EmptyState({ onStart }) {
  return (
    <div className="card flex flex-col items-center gap-5 px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-honey-50 text-honey-700" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      </span>
      <div>
        <h3 className="font-display text-2xl text-ink">No interviews yet</h3>
        <p className="mx-auto mt-2 max-w-sm text-[15px] text-muted">
          Start your first interview and watch the brief build itself as your client talks.
        </p>
      </div>
      <NewInterviewButton onClick={onStart} />
    </div>
  )
}

// A live public demo accumulates whatever visitors type. This restores the
// original sample clients so the next person lands on a clean slate.
function DemoFooter() {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const t = setTimeout(() => setArmed(false), 3000)
    return () => clearTimeout(t)
  }, [armed])

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <span className="label-mono normal-case tracking-normal text-faint">
          Live demo · runs on a real model · data stays in your browser
        </span>
        <button
          type="button"
          onClick={() => (armed ? (resetDemo(), setArmed(false)) : setArmed(true))}
          className="text-[13px] font-medium text-muted transition-colors hover:text-ink"
        >
          {armed ? 'Click again to reset →' : 'Reset demo data'}
        </button>
      </div>
    </footer>
  )
}
