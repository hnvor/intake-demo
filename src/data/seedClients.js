// ─────────────────────────────────────────────────────────────────────────
// Seed clients — TWO fully-formed illustrative personas, used to populate the
// dashboard on first load so the demo never looks empty.
//
// Framing: illustrative personas "inspired by a common use case". No real
// company names, no invented real clients. The copy is written to copywriting
// grade so the brief output looks genuinely valuable.
//
// Each conforms to the Client shape in src/store/clients.js:
//   { id, name, status, createdAt, headline, messages[], coverage{8}, quotes[], brief }
// messages: assistant turns hold the interviewer's question text; user turns
// hold the client's answer; follow-up "probe" questions carry isProbe: true.
// ─────────────────────────────────────────────────────────────────────────

const DAY = 24 * 60 * 60 * 1000
const now = Date.now()

// ── Client 1 — Mindset / business coach ────────────────────────────────────
const coach = {
  id: 'seed-coach',
  name: 'Maya R.',
  status: 'brief_ready',
  createdAt: now - 2 * DAY,
  headline:
    'Mindset coach helping burnt-out women founders rebuild confidence and stop running their business on fumes',
  coverage: {
    offer: 95,
    avatar: 100,
    transformation: 95,
    origin: 90,
    objections: 85,
    proof: 90,
    voice: 88,
    competitors: 82,
  },
  messages: [
    {
      role: 'assistant',
      content:
        "Hi Maya — I'm going to ask you a handful of questions so we can build a sharp brief for your copy. Nothing formal, just talk like you would to a friend. To start: what do you actually sell, and to whom?",
    },
    {
      role: 'user',
      content:
        "I'm a mindset coach. I help women founders who are completely fried get their confidence and clarity back so they can lead without burning out.",
    },
    {
      role: 'assistant',
      content:
        '"Completely fried" — say more about that. What does a day in the life of one of these women actually look like right before they come to you?',
      isProbe: true,
    },
    {
      role: 'user',
      content:
        "She's running a business that looks successful from the outside — maybe half a million in revenue — but she's the bottleneck for everything. She wakes up at 5am with her chest tight, checks Slack before she's even out of bed, and snaps at her kids by 8. She told me once, 'I built a business that looks like freedom and feels like a cage.'",
    },
    {
      role: 'assistant',
      content:
        "That line is gold. So what's the actual offer — is this 1:1, a group program, a course? Walk me through the structure.",
    },
    {
      role: 'user',
      content:
        "It's a 12-week 1:1 container called The Steady Founder. Weekly 60-minute calls, a nervous-system regulation toolkit, and Voxer access between sessions so she's never spiraling alone. It's premium — $6,000.",
    },
    {
      role: 'assistant',
      content:
        'And by the end of those 12 weeks, what has concretely changed for her? Paint the after picture.',
    },
    {
      role: 'user',
      content:
        "She makes decisions in minutes instead of agonizing for days. She's taken a real weekend off without checking her phone and the business didn't burn down. One client said she 'got her Sundays back.' The internal shift is she stops outsourcing her self-worth to her revenue.",
    },
    {
      role: 'assistant',
      content:
        "Why this work, for you? What's the personal story underneath it?",
    },
    {
      role: 'user',
      content:
        "I burned out hard in my first company. I was hospitalized for stress-induced heart palpitations at 31 and still answered emails from the ER. That was my rock bottom. I rebuilt myself and my relationship to work from scratch, and now I refuse to let other women get that far.",
    },
    {
      role: 'assistant',
      content:
        "When a woman is on the fence about working with you, what's the hesitation she voices — or the one she doesn't say out loud?",
    },
    {
      role: 'user',
      content:
        "Out loud it's usually 'I don't have time for this' — which is the whole problem. Underneath it's 'mindset stuff feels fluffy and I'm a serious operator.' And the price — $6k feels like a lot until they realize they've spent more than that on a hire who didn't fix the real issue.",
    },
    {
      role: 'assistant',
      content:
        '"Mindset stuff feels fluffy" is a real one. How do you answer it — what makes your approach not fluffy?',
      isProbe: true,
    },
    {
      role: 'user',
      content:
        "Because I'm not doing affirmations. We work on nervous-system regulation, decision frameworks, and actual operating boundaries — it's somatic plus strategic. I have a psychology background, not just a certification I bought online.",
    },
    {
      role: 'assistant',
      content:
        'What proof do you have that it works? Numbers, testimonials, anything concrete.',
    },
    {
      role: 'user',
      content:
        "I've worked with 40+ founders over four years. 9 out of 10 finish the program. A few have doubled revenue while working fewer hours because they finally stopped being the bottleneck. I have a wall of voice notes from clients crying happy tears — one said 'you gave me my marriage back.'",
    },
    {
      role: 'assistant',
      content:
        "How do you want the copy to sound? Are there words you love, or words that make you cringe?",
    },
    {
      role: 'user',
      content:
        "Warm but direct. Like a smart friend who won't let you bullshit yourself. I hate 'boss babe,' 'hustle,' 'crush it,' and anything that sounds like a 22-year-old guru on a yacht. Calm confidence, not hype.",
    },
    {
      role: 'assistant',
      content:
        'Last one — who else might she be considering instead of you, and why are you different?',
    },
    {
      role: 'user',
      content:
        "Business coaches who'd just tell her to scale harder, or therapy, which feels too slow and not built for a founder's reality. I sit in the middle — I get the P&L and the panic attack. Most coaches pick one lane; I work both.",
    },
  ],
  quotes: [
    { text: 'I built a business that looks like freedom and feels like a cage.', area: 'avatar' },
    { text: 'She wakes up at 5am with her chest tight and snaps at her kids by 8.', area: 'avatar' },
    { text: 'She stops outsourcing her self-worth to her revenue.', area: 'transformation' },
    { text: 'She got her Sundays back.', area: 'transformation' },
    { text: 'I was hospitalized at 31 and still answered emails from the ER.', area: 'origin' },
    { text: "Mindset stuff feels fluffy and I'm a serious operator.", area: 'objections' },
    { text: 'I get the P&L and the panic attack.', area: 'competitors' },
    { text: 'You gave me my marriage back.', area: 'proof' },
  ],
  brief: {
    headline:
      'Mindset coach helping burnt-out women founders rebuild confidence and stop running their business on fumes',
    sections: [
      {
        key: 'offer',
        title: 'Offer',
        summary:
          'A premium 12-week 1:1 coaching container, "The Steady Founder," priced at $6,000, blending somatic regulation with founder-grade strategy.',
        bullets: [
          'Name: The Steady Founder — 12-week 1:1 engagement',
          'Weekly 60-minute calls + Voxer access between sessions',
          'Includes a nervous-system regulation toolkit and decision frameworks',
          'Price: $6,000 — positioned as premium, not entry-level',
          'Positioned as "somatic plus strategic," not affirmations',
        ],
      },
      {
        key: 'avatar',
        title: 'Audience / Avatar',
        summary:
          'A successful-on-paper woman founder (~$500k revenue) who is the bottleneck for everything and physically running on stress.',
        bullets: [
          'Woman founder, business looks successful (~$500k revenue)',
          'Is the bottleneck for every decision in the company',
          'Wakes at 5am chest tight, checks Slack before getting up, snaps at kids by 8',
          'Feels trapped by the thing she built: "looks like freedom and feels like a cage"',
        ],
      },
      {
        key: 'transformation',
        title: 'Transformation',
        summary:
          'From agonizing, always-on, self-worth-tied-to-revenue to fast decisions, real time off, and steady internal confidence.',
        bullets: [
          'Before: agonizes over decisions for days; never truly off',
          'After: decides in minutes; took a full weekend off and the business held',
          'Internal shift: stops outsourcing self-worth to revenue',
          'Client quote: "got her Sundays back"',
        ],
      },
      {
        key: 'origin',
        title: 'Origin Story',
        summary:
          "Maya burned out so badly in her first company she was hospitalized at 31 — and answered email from the ER. She rebuilt her relationship to work and now intervenes before others hit that wall.",
        bullets: [
          'Hospitalized at 31 for stress-induced heart palpitations',
          'Answered emails from the ER — her rock bottom',
          'Rebuilt her relationship to work from scratch',
          'Mission: stop other women from getting that far',
        ],
      },
      {
        key: 'objections',
        title: 'Objections',
        summary:
          'Three hesitations: no time, "mindset feels fluffy," and the $6k price — each of which is really a symptom of the problem she solves.',
        bullets: [
          'Stated: "I don\'t have time for this" (the very problem)',
          'Unstated: "mindset stuff feels fluffy and I\'m a serious operator"',
          'Price: $6k feels steep until reframed against a bad hire that didn\'t fix the root issue',
          'Counter: somatic + strategic, backed by a psychology background, not a bought certification',
        ],
      },
      {
        key: 'proof',
        title: 'Proof / Results',
        summary:
          '40+ founders over four years, a 90% completion rate, and revenue growth on fewer hours — plus emotionally powerful testimonials.',
        bullets: [
          '40+ founders coached over four years',
          '9 out of 10 complete the program',
          'Several doubled revenue while working fewer hours (stopped being the bottleneck)',
          'Testimonial: "you gave me my marriage back"',
        ],
      },
      {
        key: 'voice',
        title: 'Brand Voice',
        summary:
          'Warm but direct — a smart friend who won\'t let you bullshit yourself. Calm confidence over hype.',
        bullets: [
          'Tone: warm, direct, grounded; "calm confidence, not hype"',
          'Loves: honest, no-bullshit, steady language',
          'Bans: "boss babe," "hustle," "crush it," guru-on-a-yacht energy',
        ],
      },
      {
        key: 'competitors',
        title: 'Competitors',
        summary:
          'Sits between generic business coaches (who say scale harder) and therapy (too slow, not founder-built). She works both the P&L and the panic.',
        bullets: [
          'Vs. business coaches: they push "scale harder," ignoring the burnout',
          'Vs. therapy: too slow, not built for a founder\'s reality',
          'Differentiator: "I get the P&L and the panic attack" — works both lanes',
        ],
      },
    ],
    pullQuotes: [
      { text: 'I built a business that looks like freedom and feels like a cage.', area: 'avatar' },
      { text: 'She stops outsourcing her self-worth to her revenue.', area: 'transformation' },
      { text: 'I was hospitalized at 31 and still answered emails from the ER.', area: 'origin' },
      { text: "Mindset stuff feels fluffy and I'm a serious operator.", area: 'objections' },
      { text: 'You gave me my marriage back.', area: 'proof' },
      { text: 'I get the P&L and the panic attack.', area: 'competitors' },
    ],
  },
}

// ── Client 2 — B2B SaaS founder ────────────────────────────────────────────
const saas = {
  id: 'seed-saas',
  name: 'Devin K.',
  status: 'brief_ready',
  createdAt: now - 5 * DAY,
  headline:
    'B2B SaaS that turns scattered customer feedback into a ranked product roadmap for overwhelmed PMs',
  coverage: {
    offer: 92,
    avatar: 90,
    transformation: 88,
    origin: 85,
    objections: 90,
    proof: 80,
    voice: 84,
    competitors: 88,
  },
  messages: [
    {
      role: 'assistant',
      content:
        "Hey Devin — quick set of questions so we can write copy that actually sounds like your product. In plain terms, what do you sell and who buys it?",
    },
    {
      role: 'user',
      content:
        "We make a tool that pulls all your scattered customer feedback — support tickets, sales calls, reviews — into one place and tells product teams what to build next. Buyers are heads of product at Series A to B SaaS companies.",
    },
    {
      role: 'assistant',
      content:
        'What\'s the painful "before" — what is that head of product doing today without you?',
    },
    {
      role: 'user',
      content:
        "Drowning. Feedback is in seven tools, a PM spends a whole day a week copy-pasting into a spreadsheet, and the roadmap ends up driven by whoever complained loudest in the last meeting — usually the biggest customer or the CEO.",
    },
    {
      role: 'assistant',
      content:
        '"Whoever complained loudest" — that\'s a sharp pain. What does that cost them when they get the roadmap wrong?',
      isProbe: true,
    },
    {
      role: 'user',
      content:
        "They ship features nobody asked for and watch churn tick up while the thing 200 customers actually wanted sits ignored. One customer told us they'd built a $400k feature for a single loud account that churned anyway three months later.",
    },
    {
      role: 'assistant',
      content:
        'So concretely, what does your product change about that?',
    },
    {
      role: 'user',
      content:
        "We auto-tag every piece of feedback by theme and weight it by revenue and frequency, so the roadmap is ranked by actual demand, not volume of complaints. The PM walks into planning with a defensible list instead of a gut feeling.",
    },
    {
      role: 'assistant',
      content:
        "How's it sold and priced?",
    },
    {
      role: 'user',
      content:
        "Self-serve 14-day trial, then $499/month for the standard plan, usage-based above that. No sales call required to start, which our buyers love.",
    },
    {
      role: 'assistant',
      content:
        'Why did you build this? What\'s the origin?',
    },
    {
      role: 'user',
      content:
        "I was a PM at a fintech and I literally lost a quarter building the wrong roadmap because the loudest enterprise account bullied us into it. We missed our numbers, and I swore I'd never run product on vibes again. I built the tool I wished I'd had.",
    },
    {
      role: 'assistant',
      content:
        'When a head of product is interested but hasn\'t signed up, what stops them?',
    },
    {
      role: 'user',
      content:
        "Two things. 'Can't I just do this in a spreadsheet or Notion?' — and integration fear, like 'this is going to be a three-week setup project I don't have time for.'",
    },
    {
      role: 'assistant',
      content:
        'How do you actually answer the "I\'ll just use a spreadsheet" one?',
      isProbe: true,
    },
    {
      role: 'user',
      content:
        "The spreadsheet is the disease, not the cure — it's the manual day-a-week we delete. And setup is 15 minutes: connect your tools, we backfill 90 days of history automatically, and you see your top themes before you've finished your coffee.",
    },
    {
      role: 'assistant',
      content:
        'What proof do you have so far?',
    },
    {
      role: 'user',
      content:
        "We're early — about 30 paying teams. But the ones who stick cut roadmap-planning prep from a full day to under an hour, and one told us we 'ended the HiPPO problem' on their team. Net revenue retention is sitting around 118%.",
    },
    {
      role: 'assistant',
      content:
        'How should the copy sound — any voice rules?',
    },
    {
      role: 'user',
      content:
        "Sharp, a little opinionated, PM-to-PM. We can be funny but never goofy. No enterprise mush — I never want to read the words 'leverage synergies' or 'end-to-end solution' on our site.",
    },
    {
      role: 'assistant',
      content:
        'Last thing — what are buyers comparing you to, and why are you the better call?',
    },
    {
      role: 'user',
      content:
        "Big clunky feedback suites that cost five figures and need an admin to run them, and DIY spreadsheets. We're the middle: powerful enough to matter, simple enough that a PM sets it up alone in an afternoon.",
    },
  ],
  quotes: [
    { text: 'Feedback is in seven tools and a PM spends a whole day a week copy-pasting.', area: 'avatar' },
    { text: 'The roadmap ends up driven by whoever complained loudest.', area: 'avatar' },
    { text: 'They built a $400k feature for a single loud account that churned anyway.', area: 'transformation' },
    { text: "I swore I'd never run product on vibes again.", area: 'origin' },
    { text: 'The spreadsheet is the disease, not the cure.', area: 'objections' },
    { text: 'You see your top themes before you\'ve finished your coffee.', area: 'offer' },
    { text: 'We ended the HiPPO problem on their team.', area: 'proof' },
    { text: 'Powerful enough to matter, simple enough that a PM sets it up alone in an afternoon.', area: 'competitors' },
  ],
  brief: {
    headline:
      'B2B SaaS that turns scattered customer feedback into a ranked product roadmap for overwhelmed PMs',
    sections: [
      {
        key: 'offer',
        title: 'Offer',
        summary:
          'A self-serve SaaS that consolidates customer feedback from every source and auto-ranks a product roadmap by real demand. $499/month after a 14-day trial.',
        bullets: [
          'Pulls feedback from support tickets, sales calls, and reviews into one place',
          'Auto-tags by theme; weights by revenue and frequency to rank the roadmap',
          'Self-serve: 14-day trial, no sales call to start',
          'Pricing: $499/month standard, usage-based above',
          '15-minute setup; backfills 90 days of history automatically',
        ],
      },
      {
        key: 'avatar',
        title: 'Audience / Avatar',
        summary:
          'Heads of product at Series A–B SaaS companies, drowning in feedback spread across seven tools and losing a day a week to manual triage.',
        bullets: [
          'Head of product at a Series A–B SaaS company',
          'Feedback scattered across ~7 tools',
          'A PM loses a full day per week copy-pasting into spreadsheets',
          'Roadmap hijacked by the loudest voice (biggest customer or CEO)',
        ],
      },
      {
        key: 'transformation',
        title: 'Transformation',
        summary:
          'From gut-feel roadmaps driven by the loudest complainer to a defensible, demand-ranked plan — and from shipping ignored features to building what 200 customers actually want.',
        bullets: [
          'Before: ships features nobody asked for; churn rises',
          'Cautionary example: a $400k feature built for one loud account that churned anyway',
          'After: walks into planning with a ranked, defensible list, not a gut feeling',
          'Roadmap reflects actual demand, not volume of complaints',
        ],
      },
      {
        key: 'origin',
        title: 'Origin Story',
        summary:
          'Devin was a fintech PM who lost a whole quarter building the wrong roadmap after a loud enterprise account bullied the team — and built the tool he wished he\'d had.',
        bullets: [
          'Former PM at a fintech company',
          'Lost a quarter building the wrong roadmap under pressure from one enterprise account',
          'The team missed its numbers',
          'Vowed to "never run product on vibes again"',
        ],
      },
      {
        key: 'objections',
        title: 'Objections',
        summary:
          'Two blockers: "I could just use a spreadsheet/Notion" and fear of a long integration project. Both are answered by reframing and a 15-minute setup.',
        bullets: [
          'Objection: "Can\'t I just do this in a spreadsheet?" → the spreadsheet is the disease, not the cure',
          'Objection: integration fear / multi-week setup → setup is 15 minutes',
          'Connect tools, 90-day history backfills automatically',
          'Value visible "before you\'ve finished your coffee"',
        ],
      },
      {
        key: 'proof',
        title: 'Proof / Results',
        summary:
          'Early but strong: ~30 paying teams, planning prep cut from a day to under an hour, and ~118% net revenue retention.',
        bullets: [
          '~30 paying teams (early stage)',
          'Roadmap-planning prep cut from a full day to under an hour',
          'Net revenue retention ~118%',
          'Testimonial: "ended the HiPPO problem" (highest-paid-person\'s-opinion)',
          'Gap: limited named case studies yet — worth collecting logos/quotes',
        ],
      },
      {
        key: 'voice',
        title: 'Brand Voice',
        summary:
          'Sharp, lightly opinionated, PM-to-PM. Funny but never goofy. Zero enterprise jargon.',
        bullets: [
          'Tone: sharp, opinionated, peer-to-peer (PM-to-PM)',
          'Can be funny, never goofy',
          'Bans: "leverage synergies," "end-to-end solution," enterprise mush',
        ],
      },
      {
        key: 'competitors',
        title: 'Competitors',
        summary:
          'Sits between heavy five-figure feedback suites that need an admin and DIY spreadsheets — powerful enough to matter, simple enough for a PM to run solo.',
        bullets: [
          'Vs. big feedback suites: five-figure, need a dedicated admin',
          'Vs. DIY spreadsheets/Notion: manual and unreliable',
          'Positioning: "powerful enough to matter, simple enough that a PM sets it up alone in an afternoon"',
        ],
      },
    ],
    pullQuotes: [
      { text: 'The roadmap ends up driven by whoever complained loudest.', area: 'avatar' },
      { text: 'They built a $400k feature for a single loud account that churned anyway.', area: 'transformation' },
      { text: "I swore I'd never run product on vibes again.", area: 'origin' },
      { text: 'The spreadsheet is the disease, not the cure.', area: 'objections' },
      { text: 'We ended the HiPPO problem on their team.', area: 'proof' },
      { text: 'Powerful enough to matter, simple enough that a PM sets it up alone in an afternoon.', area: 'competitors' },
    ],
  },
}

export const seedClients = [coach, saas]
export default seedClients
