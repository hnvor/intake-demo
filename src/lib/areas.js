// ─────────────────────────────────────────────────────────────────────────
// CONTRACT — the 8 discovery areas. Canonical order + keys. Reused everywhere
// (discovery map, coverage object, brief sections, pull-quote areas).
// Keys are FROZEN. Do not rename. Order is the canonical display order.
// ─────────────────────────────────────────────────────────────────────────

export const AREAS = [
  {
    key: 'offer',
    label: 'Offer',
    hint: 'What they actually sell — the product, package, or service.',
  },
  {
    key: 'avatar',
    label: 'Audience / Avatar',
    hint: 'Who it is for — the specific person, their situation, their words.',
  },
  {
    key: 'transformation',
    label: 'Transformation',
    hint: 'Before → after. The change the client delivers.',
  },
  {
    key: 'origin',
    label: 'Origin Story',
    hint: 'Why they started, the personal stake, the founding moment.',
  },
  {
    key: 'objections',
    label: 'Objections',
    hint: 'What makes buyers hesitate, doubt, or walk away.',
  },
  {
    key: 'proof',
    label: 'Proof / Results',
    hint: 'Evidence it works — numbers, testimonials, case studies.',
  },
  {
    key: 'voice',
    label: 'Brand Voice',
    hint: 'How they sound — tone, words they love, words they ban.',
  },
  {
    key: 'competitors',
    label: 'Competitors',
    hint: 'The alternatives, and why they are different / better.',
  },
]

// Ordered array of just the keys — handy for iteration & validation.
export const AREA_KEYS = AREAS.map((a) => a.key)

// Lookup: key -> { key, label, hint }
export const AREA_BY_KEY = Object.fromEntries(AREAS.map((a) => [a.key, a]))

// An all-zero coverage object in canonical key order. Use as the starting
// point for a fresh interview.
export function emptyCoverage() {
  return AREA_KEYS.reduce((acc, key) => {
    acc[key] = 0
    return acc
  }, {})
}

export const labelFor = (key) => AREA_BY_KEY[key]?.label ?? key
