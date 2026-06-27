# Intake

A conversational intake tool for copywriters. It interviews your client in plain
language, pushes back when an answer is vague, lifts their best phrases out of the
chat, and hands you a structured brief you can write sales copy from.

## What it gives a copywriter

Onboarding a client usually means a long call and a pile of half-answers you have to
chase down later. Intake does the interview for you:

- **It runs the discovery call.** The client answers eight areas in a natural back-and-forth —
  no form to fill, no blank-page intimidation.
- **It digs when answers are thin.** "I help people be better" doesn't pass. The interviewer
  asks a sharper follow-up that forces a specific person, a real number, the actual words —
  the material you actually need to write copy.
- **It captures their voice verbatim.** The exact phrases worth a headline get lifted out of
  the conversation into a quote rail, tagged to the area they belong to. You write in the
  client's own words, not a paraphrase.
- **It produces a brief, not a transcript.** Eight sections — Offer, Audience / Avatar,
  Transformation, Origin Story, Objections, Proof / Results, Brand Voice, Competitors —
  each summarized with bullet points and pull-quotes, ready to copy out.

The **discovery map** fills as the conversation deepens, so both you and the client can see
how complete the brief is in real time.

## Quick start

Requires Node 20+ and an [OpenRouter](https://openrouter.ai) API key (the demo runs on a
cheap model, `deepseek/deepseek-v4-flash`).

```bash
npm install

# Add your key
cp .env.example .env.local
# then edit .env.local and set OPENROUTER_API_KEY=sk-or-...

npm run dev
```

Open http://localhost:5173.

`npm run dev` starts two things at once: the Vite dev server (the UI) and a small local API
server (`dev-server.mjs`) on port 8787 that holds the API key and talks to OpenRouter. Vite
proxies `/api/*` to it, so the key never reaches the browser.

The app seeds two example clients with complete briefs so you can see the finished output
immediately. Click **New interview** to run a live one.

## How the smart follow-up works

The interview is one loop: every client message is sent to the model with a system prompt
(`src/prompts/interviewer.js`) that requires a **single JSON object** back, not free text:

```json
{
  "reply": "One warm question at a time.",
  "coverage": { "offer": 80, "avatar": 40, "transformation": 0, "origin": 0,
                "objections": 0, "proof": 0, "voice": 0, "competitors": 0 },
  "currentArea": "avatar",
  "isProbe": true,
  "capturedQuotes": ["a memory they forgot they had"]
}
```

That structure is what makes the UI work:

- **`coverage`** — a cumulative 0–100 score per discovery area. The model raises the areas the
  latest answer touched (a thin answer nudges up ~10; a rich, specific one jumps 35–50) and
  carries the rest forward. This drives the discovery map's fill and the "covered N/8" count.
- **`isProbe`** — the model silently judges each answer as rich or thin. A thin answer gets a
  follow-up that demands specifics, and `isProbe: true` renders the **"digging deeper"** badge.
  A rich answer advances to the next under-covered area. This is the core behavior: the tool
  decides when to push and when to move on, instead of marching through a fixed script.
- **`capturedQuotes`** — verbatim phrases worth lifting. Each is tagged with `currentArea` and
  rendered with the marigold highlight in the quote rail.

When the copywriter clicks **Finish & generate brief**, the full transcript is sent to a second
prompt (`src/prompts/synthesizer.js`) that returns the eight-section brief plus pull-quotes —
again as a fixed JSON shape the Brief screen renders directly.

Both endpoints defensively parse the model's output (strip code fences, extract the first JSON
object) because cheap models occasionally wrap or drift on field names.

## Project layout

```
api/            serverless functions: chat.js (interview turn), brief.js (synthesis)
dev-server.mjs  local Express server that runs those functions and holds the key
src/prompts/    the two system prompts (the JSON contracts live here)
src/pages/      Dashboard, Interview, Brief
src/components/ DiscoveryMap, QuoteRail, ChatMessage, ClientCard, BriefSection, ...
src/store/      client state, persisted to localStorage (no backend/database)
src/lib/        the 8 areas, API wrappers
```

Client state lives in `localStorage` — there's no database. Each browser keeps its own clients.

## Deploy to Vercel

The `api/*.js` files are written as Vercel serverless functions, so they deploy with no extra
config.

1. Import the repo into Vercel (it auto-detects Vite; build output is `dist/`).
2. Set one environment variable: **`OPENROUTER_API_KEY`**. Optionally set `MODEL` to override
   the default.
3. Deploy.

`vercel.json` rewrites non-`/api` paths to `index.html` so the client-side routes
(`/interview/:id`, `/brief/:id`) survive a hard refresh, while `/api/*` still hits the functions.

## Tech

React 18 + Vite, react-router-dom v7, Tailwind CSS v4. Fonts: Fraunces (display), Geist (body),
Geist Mono (labels). One model call per turn; OpenRouter as the provider.
