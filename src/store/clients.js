// ─────────────────────────────────────────────────────────────────────────
// CONTRACT — localStorage-backed client store.
//
// Client shape:
//   {
//     id: string,
//     name: string,
//     status: 'in_progress' | 'brief_ready',
//     createdAt: number,            // ms epoch
//     headline: string,             // one-line business description ('' until set)
//     messages: [{ role:'user'|'assistant', content:string, isProbe?:boolean }],
//     coverage: { offer, avatar, transformation, origin,
//                 objections, proof, voice, competitors },  // each 0–100
//     quotes:  [{ text:string, area:<area key> }],
//     brief:   { sections[], pullQuotes[], headline } | null
//   }
//
// Functions:
//   getClients()                 -> Client[]   (newest first)
//   getClient(id)                -> Client | null
//   createClient({ name })       -> Client     (new, status 'in_progress')
//   saveTranscript(id, messages) -> Client | null
//   saveCoverage(id, coverage)   -> Client | null
//   saveQuotes(id, quotes)       -> Client | null
//   saveCurrentArea(id, area)    -> Client | null   (persists the active area glow)
//   saveBrief(id, brief)         -> Client | null   (also sets status 'brief_ready'
//                                                     + headline from brief)
//   deleteClient(id)             -> void
//   resetDemo()                  -> void            (wipe + restore seed clients)
//
// React helper:
//   useClients() -> Client[]  (re-reads on window focus + storage events)
//
// On first load, if storage is empty, seeds from src/data/seedClients.js.
// ─────────────────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react'
import { emptyCoverage } from '../lib/areas.js'
import { seedClients } from '../data/seedClients.js'

const STORAGE_KEY = 'intake.clients.v1'
const SEEDED_FLAG = 'intake.seeded.v1'

const hasStorage =
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

function genId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function read() {
  if (!hasStorage) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw == null) {
      // First ever load — seed.
      if (!window.localStorage.getItem(SEEDED_FLAG)) {
        write(seedClients)
        window.localStorage.setItem(SEEDED_FLAG, '1')
        return seedClients
      }
      return []
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write(clients) {
  if (!hasStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clients))
    // Notify same-tab listeners (storage event only fires cross-tab).
    window.dispatchEvent(new Event('intake:clients-changed'))
  } catch {
    /* quota / serialization — ignore in a demo */
  }
}

function update(id, patch) {
  const clients = read()
  const idx = clients.findIndex((c) => c.id === id)
  if (idx === -1) return null
  const next = { ...clients[idx], ...patch }
  clients[idx] = next
  write(clients)
  return next
}

// ── Public API ───────────────────────────────────────────────────────────

export function getClients() {
  return read().slice().sort((a, b) => b.createdAt - a.createdAt)
}

export function getClient(id) {
  return read().find((c) => c.id === id) ?? null
}

export function createClient({ name }) {
  const client = {
    id: genId(),
    name: (name || 'Untitled client').trim(),
    status: 'in_progress',
    createdAt: Date.now(),
    headline: '',
    messages: [],
    coverage: emptyCoverage(),
    quotes: [],
    currentArea: null,
    brief: null,
  }
  const clients = read()
  clients.push(client)
  write(clients)
  return client
}

export function saveTranscript(id, messages) {
  return update(id, { messages: Array.isArray(messages) ? messages : [] })
}

export function saveCoverage(id, coverage) {
  return update(id, { coverage: { ...emptyCoverage(), ...(coverage || {}) } })
}

export function saveQuotes(id, quotes) {
  return update(id, { quotes: Array.isArray(quotes) ? quotes : [] })
}

export function saveCurrentArea(id, currentArea) {
  return update(id, { currentArea: currentArea ?? null })
}

export function saveBrief(id, brief) {
  return update(id, {
    brief: brief || null,
    status: brief ? 'brief_ready' : 'in_progress',
    ...(brief?.headline ? { headline: brief.headline } : {}),
  })
}

export function deleteClient(id) {
  write(read().filter((c) => c.id !== id))
}

// Wipe everything and restore the original seed clients. Used by the "Reset
// demo" control so the public demo always looks clean for the next visitor.
export function resetDemo() {
  if (!hasStorage) return
  window.localStorage.removeItem(STORAGE_KEY)
  write(seedClients)
  window.localStorage.setItem(SEEDED_FLAG, '1')
}

// ── React hook ─────────────────────────────────────────────────────────────

export function useClients() {
  const [clients, setClients] = useState(() => getClients())

  useEffect(() => {
    const refresh = () => setClients(getClients())
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', refresh)
    window.addEventListener('intake:clients-changed', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', refresh)
      window.removeEventListener('intake:clients-changed', refresh)
    }
  }, [])

  return clients
}
