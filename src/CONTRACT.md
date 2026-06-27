# Intake — Foundation Contract

Stable shapes + function signatures the screen agents (Dashboard / Interview /
Brief) build against. Do not change these without coordinating.

## Discovery areas — `src/lib/areas.js`

```js
import { AREAS, AREA_KEYS, AREA_BY_KEY, emptyCoverage, labelFor } from './lib/areas.js'
```

- `AREAS`: ordered array of `{ key, label, hint }`. **Canonical order**:
  `offer, avatar, transformation, origin, objections, proof, voice, competitors`.
- Display labels: Offer · Audience / Avatar · Transformation · Origin Story ·
  Objections · Proof / Results · Brand Voice · Competitors.
- `AREA_KEYS` — `string[]` of just the keys in order.
- `AREA_BY_KEY[key]` → `{ key, label, hint }`.
- `emptyCoverage()` → all-8-keys object set to 0.
- `labelFor(key)` → display label.

## Client shape — `src/store/clients.js`

```ts
{
  id: string,
  name: string,
  status: 'in_progress' | 'brief_ready',
  createdAt: number,                 // ms epoch
  headline: string,                  // '' until a brief is generated
  messages: Array<{ role: 'user'|'assistant', content: string, isProbe?: boolean }>,
  coverage: { offer, avatar, transformation, origin,
              objections, proof, voice, competitors },   // each 0–100
  quotes: Array<{ text: string, area: <area key> }>,
  brief: Brief | null
}
```

Assistant `content` = the interviewer's question/reply text (plain string).
`isProbe: true` marks a dig-deeper follow-up (style it differently if you like).

## Brief shape — returned by `/api/brief`, stored on `client.brief`

```ts
{
  headline: string,                  // one-line business description
  sections: Array<{                  // ALL 8, in canonical order
    key: <area key>,
    title: string,                   // display label
    summary: string,                 // 1–2 sentences
    bullets: string[]
  }>,
  pullQuotes: Array<{ text: string, area: <area key> }>   // 5–8
}
```

## Chat response shape — returned by `/api/chat`

```ts
{
  reply: string,                     // 1–3 sentences, ONE question
  coverage: { ...8 keys },           // cumulative 0–100, never decreases
  currentArea: <area key>,
  isProbe: boolean,                  // true = digging-deeper follow-up
  capturedQuotes: string[]           // verbatim phrases from the latest answer
}
```

> Note the asymmetry: `capturedQuotes` from `/api/chat` is `string[]`.
> `client.quotes` and brief `pullQuotes` are `{ text, area }[]`. When persisting
> live-captured quotes, tag each with the response's `currentArea`.

## Store functions — `src/store/clients.js`

```js
getClients()                  // Client[] (newest first)
getClient(id)                 // Client | null
createClient({ name })        // -> new Client (status 'in_progress')
saveTranscript(id, messages)  // -> Client | null
saveCoverage(id, coverage)    // -> Client | null
saveQuotes(id, quotes)        // [{text, area}] -> Client | null
saveBrief(id, brief)          // -> Client | null (sets status 'brief_ready' + headline)
deleteClient(id)              // -> void
useClients()                  // React hook -> Client[] (re-reads on focus/storage)
```

Seeds two illustrative clients on first load (empty storage).

## API wrappers — `src/lib/api.js`

```js
import { sendMessage, generateBrief } from './lib/api.js'

await sendMessage(messages)     // messages: [{role,content}] -> chat response object
await generateBrief(transcript) // transcript: [{role,content}] -> brief object
```

Both throw `Error` on non-200.

## Prompts (IP) — `src/prompts/`

- `INTERVIEWER_SYSTEM` (interviewer.js) — drives `/api/chat`.
- `SYNTHESIZER_SYSTEM` (synthesizer.js) — drives `/api/brief`.

## Design tokens — `src/index.css`

Tailwind v4 `@theme` colors (use as `bg-paper`, `text-ink`, `text-muted`,
`bg-honey`, `text-sage`, `border-line`, etc.):

- `paper #FAF7F2`, `card #FFFFFF`, `ink #2B2622`, `muted #8A8178`,
  `faint #B8B0A6`, `line #ECE6DD`, `line-card #F0EBE3`
- accent `honey #E5A042` (+ `honey-50..700`), done `sage #7E9A6B`,
  quote wash `highlight #FBE6B8`
- fonts: `font-display` (Fraunces), `font-sans` (Geist), `font-mono` (Geist Mono)
- helpers: `.card`, `.label-mono` (mono small-caps label), `.quote-highlight`
  (marigold highlight for lifted quotes), `.animate-fade-up`
- shadows via theme: `shadow-soft`, `shadow-lift`, `shadow-honey`
