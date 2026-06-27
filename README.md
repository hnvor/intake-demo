<div align="center">

# Intake

**An intake interview that runs itself — so copywriters stop chasing clients for the details.**

Send a client a link. Intake interviews them in plain conversation, pushes back when an answer
is vague, and hands the writer a clean brief — in the client's own words — across the eight
things you need to write the copy.

[**▶ Live demo**](https://intake-demo-iota.vercel.app) · [Dashboard](https://intake-demo-iota.vercel.app/dashboard) · [Sample brief](https://intake-demo-iota.vercel.app/brief/seed-coach)

![Intake](docs/landing.png)

<sub>React · Vite · Tailwind CSS v4 · serverless API · OpenRouter</sub>

</div>

---

## The problem it solves

Onboarding a copywriting client is a slog: a long call, a half-filled questionnaire, and weeks of
chasing the specifics you actually need — the avatar, the transformation, the objections, the
exact phrases that make copy convert. Most of it arrives vague (*"I help people grow"*) and has to
be dug out by hand.

Intake does the digging. The client talks; the writer gets a structured brief.

| For the copywriter | For their client |
| --- | --- |
| A dashboard of clients, each with a clean brief split into the 8 sections copy needs | One link, no account — just a short conversation |
| The client's exact words lifted out and tagged, ready to drop into copy | A few questions answered like you'd explain it to a friend |
| The full transcript kept, in case you want more context | Takes about five minutes |

---

## What it looks like

**The brief** — eight sections in a fixed order, each with a summary, the extracted facts, and the
client's verbatim phrases pulled out for the writer.

![Brief](docs/brief.png)

**The interview** — a warm conversation with a live discovery map filling as each area gets real
substance, and the client's words lifted into a quote rail as they're said.

![Interview](docs/interview.png)

**It digs when an answer is thin** — a vague reply earns a sharper follow-up instead of moving on.
That "digging deeper" badge is the whole pitch, made visible.

![Digging deeper](docs/client.png)

---

## The interesting part: how it decides to dig

The headline feature — *intelligent follow-ups instead of a fixed script* — isn't a chain of
if-statements. It's one design decision: **every interview turn returns a single structured
object, not free text.**

```jsonc
{
  "reply": "Picture the last person who paid you — what were they stuck on the night before?",
  "coverage": { "offer": 100, "avatar": 35, "transformation": 0, "origin": 0,
                "objections": 0, "proof": 0, "voice": 0, "competitors": 0 },
  "currentArea": "avatar",
  "isProbe": true,                                  // ← thin answer → dig, don't advance
  "capturedQuotes": ["looks like freedom and feels like a cage"]
}
```

The model is told to **rate how thin each answer was and how covered each area is, every turn.**
A vague answer raises `coverage` a little and comes back with a probe (`isProbe: true`); a rich,
specific one jumps the score and moves to the next under-covered area. That single reply drives
four things at once:

- `reply` → the next chat message
- `coverage` → the live discovery map and the *covered N/8* count
- `isProbe` → the **digging deeper** badge
- `capturedQuotes` → the marigold-highlighted quote rail

When the writer (or client) wraps up, the full transcript goes to a second prompt that synthesizes
the eight-section brief — again as a fixed JSON shape the UI renders directly. Both prompts live in
[`src/prompts/`](src/prompts/); that's where the actual product logic is. The model output is parsed
defensively (code-fence stripping, first-object extraction, one silent retry on an empty reply)
because cheap models occasionally drift.

---

## How it fits together

```
 client link  ──►  /api/chat   ──►  OpenRouter ──►  structured turn  ──►  live map + quotes
 (/i/:id)                                                                        │
                                                                          "wrap up"
                                                                                 ▼
 dashboard   ◄──  localStorage  ◄──  brief JSON  ◄──  /api/brief  ◄──  full transcript
```

- **Frontend** — React 18 + Vite + Tailwind v4, three surfaces: a landing page, the copywriter
  dashboard, and the client-facing interview. State lives in `localStorage` — no database, by
  design: every visitor to the demo gets their own clean sandbox.
- **API** — two serverless functions ([`api/chat.js`](api/chat.js), [`api/brief.js`](api/brief.js))
  that hold the key and talk to OpenRouter. The same handlers run locally behind a tiny Express
  dev server, so `/api/*` behaves identically in dev and on Vercel.
- **Model** — `deepseek/deepseek-v4-flash` via OpenRouter (cheap, ~$0.00001/turn). Swappable with
  one env var; the prompts are model-agnostic.

---

## Quick start

Requires Node 20+ and an [OpenRouter](https://openrouter.ai) API key.

```bash
npm install
cp .env.example .env.local        # then set OPENROUTER_API_KEY=sk-or-...
npm run dev                        # Vite + local API server, one command
```

Open <http://localhost:5173>. The app seeds two example clients with complete briefs, so you can
see the finished output immediately — then hit **New interview** to run a live one. Give it a vague
answer on purpose and watch it push back.

`npm run dev` runs the Vite dev server (the UI) and a small Express server (`dev-server.mjs`) on
port 8787 that holds the key and proxies to OpenRouter — the key never reaches the browser.

---

## Deploy to Vercel

The `api/*.js` files are Vercel serverless functions, so it deploys with no extra config.

1. Import the repo into Vercel (it auto-detects Vite; build output is `dist/`).
2. Set one environment variable: **`OPENROUTER_API_KEY`** (optionally `MODEL`).
3. Deploy. `vercel.json` rewrites client routes to `index.html` so `/i/:id` and `/brief/:id`
   survive a hard refresh while `/api/*` still hits the functions.

---

## Project layout

```
api/            serverless functions — chat.js (one interview turn), brief.js (synthesis)
dev-server.mjs  local Express server that runs those functions and holds the key
src/prompts/    the two system prompts — the JSON contracts, and the real product logic
src/hooks/      useInterviewSession — the live-interview engine, shared by both interview views
src/pages/      Landing · Dashboard · Interview (copywriter) · ClientInterview (/i/:id) · Brief
src/components/ DiscoveryMap, QuoteRail, ChatMessage, InterviewChat, ClientCard, BriefSection
src/store/      client state, persisted to localStorage (no backend)
src/lib/        the 8 discovery areas, API wrappers
```

---

## Notes

- The two example clients are illustrative personas, not real people or companies.
- This is a demo: state is per-browser, the API is unauthenticated, and there's a soft message cap
  per interview. For production you'd add a database, auth, per-client share tokens, and a spend
  limit on the key.
