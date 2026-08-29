'use client'

import { useState } from 'react'

type QType = 'qualitative' | 'quantitative'
type InputKind = 'radio' | 'checkbox' | 'textarea' | 'rank' | 'matrix' | 'number'

interface SurveyQuestion {
  id: number
  type: QType
  inputKind: InputKind
  briefLink: string
  question: string
  options?: string[]
  matrixRows?: string[]
  matrixScale?: string[]
  rationale: string
  signal: string
}

const questions: SurveyQuestion[] = [
  {
    id: 1,
    type: 'quantitative',
    inputKind: 'radio',
    briefLink: 'Q8 — bookmarking vs intent · Q9 — segment differences',
    question:
      'Which of these best describes how you use the wishlist / "Save" feature on Myntra?',
    options: [
      'I save items I genuinely plan to buy within the next few weeks',
      'I save items to compare and decide between them later',
      'I save items for a specific upcoming occasion (wedding, festival, trip, etc.)',
      'I save items for inspiration / aspiration — I may never actually buy them',
      'I save items hoping the price will drop later',
      'I rarely or never use the wishlist feature',
    ],
    rationale:
      'This is the single most important screening + segmentation question. It directly separates genuine purchase intent from pure bookmarking — which is the crux of brief Q8. Without this split, your conversion analysis conflates two completely different behaviors.',
    signal:
      'Segment identification + intent classification. Lets you cut every later answer by intent type and decide which segment to interview in Part 3.',
  },
  {
    id: 2,
    type: 'quantitative',
    inputKind: 'radio',
    briefLink: 'Q2 — what prevents purchase (volume angle)',
    question:
      'Roughly how many items are currently saved in your Myntra wishlist?',
    options: [
      '0 – 5',
      '6 – 15',
      '16 – 30',
      '31 – 50',
      '51 – 100',
      'More than 100',
    ],
    rationale:
      'Bucketed ranges give you a distribution without forcing users to recall an exact number (which they never know). The high-volume bucket (31+) is your "wishlist overwhelm" segment — a hypothesized driver of consideration-stage drop-off from the discovery engine.',
    signal:
      'Identifies the overwhelm segment. Cross-tabbed with Q3, tells you whether high-volume savers convert at lower rates (a key quantitative finding for the deck).',
  },
  {
    id: 3,
    type: 'quantitative',
    inputKind: 'radio',
    briefLink: 'Business metric — direct user-level proxy',
    question:
      'Of the items you have saved to your Myntra wishlist in the last 6 months, roughly what percentage did you actually end up purchasing?',
    options: [
      '0% — none of them',
      '1% – 10%',
      '11% – 25%',
      '26% – 50%',
      '51% – 75%',
      '76% – 100%',
    ],
    rationale:
      'This is the actual conversion behavior at the user level — the closest quantitative proxy to the business metric ("purchase ≥1 item within 30 days"). Self-reported, so treat as directional, but the distribution tells you whether the funnel is leaking at the top (most save nothing) or middle (most convert a few).',
    signal:
      'Direct conversion-rate proxy. Cross-tabbed with Q1 (intent type), reveals whether low conversion is driven by bookmarkers (expected low) or by genuine-intent users failing to convert (the real problem).',
  },
  {
    id: 4,
    type: 'qualitative',
    inputKind: 'textarea',
    briefLink: 'Q1 — why users add to wishlist',
    question:
      'Think about the last 3 items you saved to your Myntra wishlist. For each one, briefly describe what made you save it instead of buying it right away.',
    rationale:
      'Forced recall of specific recent items (not generic "why do you save things?") produces concrete, codeable responses. Generic questions get generic answers; specific-recall questions get verbatims you can actually use in the deck and feed back into the discovery engine.',
    signal:
      'Diversity of saving motivations in the user\'s own words. Feeds Part 4 (root cause) and provides quotable verbatims. Also surfaces whether the same user has multiple distinct saving modes.',
  },
  {
    id: 5,
    type: 'quantitative',
    inputKind: 'rank',
    briefLink: 'Q7 — role of fit, size, styling, price, reviews, occasion, social validation',
    question:
      'When deciding whether to actually BUY a wishlisted item, rank these factors from most to least important to your decision.',
    options: [
      'Fit / size confidence (will it fit me?)',
      'Price (is it worth what it costs?)',
      'Styling (will it look good on me?)',
      'Occasion suitability (does it fit the event I bought it for?)',
      'Reviews and ratings',
      'Photos on real people / social proof',
      'Fabric and material quality',
      'Brand',
      'Return policy / ease of returns',
    ],
    rationale:
      'Ranking forces tradeoffs — which is exactly what users do mentally. A "rate each out of 5" question lets users mark everything as important, which tells you nothing. Ranking reveals the actual priority hierarchy and which confidence gaps dominate the decision.',
    signal:
      'Quantified priority of decision factors. The top-ranked factor across the sample is your strongest candidate for the root cause in Part 4. Segment cuts (from Q1) reveal whether priorities differ by segment.',
  },
  {
    id: 6,
    type: 'quantitative',
    inputKind: 'checkbox',
    briefLink: 'Q2 — what prevents purchase · Q3 — uncertainties remaining',
    question:
      'What usually stops you from actually buying an item you have saved? (Select all that apply)',
    options: [
      'Unsure whether the size will fit me',
      'Unsure how it will look on my body type',
      'Price feels too high / waiting for a sale',
      'Not sure if it suits the occasion I had in mind',
      'Confused between multiple saved options and can\'t decide',
      'Not enough reviews / social proof yet',
      'Worried about the hassle of returning if it doesn\'t work',
      'Forgot about it / lost track of it in the wishlist',
      'Found what felt like a better option elsewhere',
      'None of the above — I usually end up buying what I save',
    ],
    rationale:
      'Multi-select captures the reality that blockers are rarely singular. The frequency of each option across the sample is a direct quantitative ranking of blockers — which should align with (or challenge) what the discovery engine surfaced. Misalignment between the two is itself a finding worth investigating in interviews.',
    signal:
      'Ranked blocker frequency. The top 2–3 blockers here should map to your top 2–3 discovery-engine opportunities. If they don\'t, your engine may be over-indexing on Reddit power users.',
  },
  {
    id: 7,
    type: 'qualitative',
    inputKind: 'textarea',
    briefLink: 'Q6 — what information users seek outside the app · Part 4 — existing workarounds',
    question:
      'Before buying a wishlisted item, what do you usually do OUTSIDE the Myntra app to help you decide? (e.g. ask a friend, check Instagram, visit a physical store, watch a YouTube review, message a sibling, etc. — describe in your own words)',
    rationale:
      'This is the gold question for Part 4. The brief explicitly asks "what happens outside the app before they decide" and "existing user workarounds." Every workaround is a signal of an unmet need inside the app — and a direct input to your MVP design. Open-ended phrasing ("describe in your own words") preserves the actual behavior language.',
    signal:
      'Direct evidence of unmet in-app needs, in the user\'s own words. The most common workarounds become the core features your MVP should replace or replicate.',
  },
  {
    id: 8,
    type: 'quantitative',
    inputKind: 'matrix',
    briefLink: 'Q3 — uncertainties remaining · Q7 — role of each factor',
    question:
      'For an item you have saved but NOT yet bought, how confident do you currently feel about each of the following?',
    matrixRows: [
      'The size will fit me correctly',
      'The style will suit my body type',
      'The quality will match my expectations',
      'The color will match what I see in the photos',
      'I am paying a fair price for it',
      'It is the best option among the ones I have saved',
    ],
    matrixScale: [
      '1 — Not confident at all',
      '2 — Slightly unsure',
      '3 — Neutral',
      '4 — Fairly confident',
      '5 — Very confident',
    ],
    rationale:
      'A matrix lets you measure confidence across six dimensions in one compact question — far more efficient than six separate questions. The dimension with the lowest average confidence is your most quantified blocker signal. This is the closest the survey gets to a true quantitative confidence-gap measurement.',
    signal:
      'Per-dimension confidence scores (averages + distributions). The lowest-scoring row is the strongest single piece of quantitative evidence for the root cause in Part 4.',
  },
  {
    id: 9,
    type: 'qualitative',
    inputKind: 'textarea',
    briefLink: 'Part 3 — what would make them purchase · what information they still need',
    question:
      'Think of ONE specific item currently in your Myntra wishlist that you have not bought. What single piece of information, feature, or reassurance — if it existed — would make you purchase it today?',
    rationale:
      'Forces the respondent to name a specific item and a specific solution, which produces actionable, MVP-shaped responses rather than vague wishes. The phrasing "if it existed" invites feature ideas without leading them toward any particular solution. This is the solution-prompting question that bridges Part 3 and Part 5.',
    signal:
      'Direct feature/input ideas from real users, anchored to real items. Cluster these responses to find the 2–3 solution themes that recur — these become MVP candidates for Part 5.',
  },
  {
    id: 10,
    type: 'qualitative',
    inputKind: 'textarea',
    briefLink: 'Q10 — unmet needs emerging consistently · verbatim capture',
    question:
      'In your own words: what is the single most frustrating thing about deciding whether to buy a fashion item you have saved online?',
    rationale:
      'The most open-ended question in the survey, deliberately placed last so the respondent has built context. "Most frustrating" surfaces emotional, high-salience pain — exactly the verbatims that make a deck slide land. This question exists primarily to generate quotable evidence, not structured data.',
    signal:
      'High-salience verbatims for the deck. The recurring word choices and framings here often become the exact language used in the problem statement (Part 4) and the slide titles.',
  },
]

function TypeBadge({ type }: { type: QType }) {
  if (type === 'qualitative') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
        ● Qualitative
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
      ● Quantitative
    </span>
  )
}

function InputKindBadge({ kind }: { kind: InputKind }) {
  const labels: Record<InputKind, string> = {
    radio: 'Single choice',
    checkbox: 'Multi-select',
    textarea: 'Open text',
    rank: 'Rank order',
    matrix: 'Matrix / grid',
    number: 'Numeric',
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 text-zinc-600 border border-zinc-200">
      {labels[kind]}
    </span>
  )
}

function QuestionCard({ q }: { q: SurveyQuestion }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
      <div className="p-5 sm:p-6">
        {/* Header row */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-zinc-900 text-white text-sm font-bold">
            {q.id}
          </span>
          <TypeBadge type={q.type} />
          <InputKindBadge kind={q.inputKind} />
          <span className="ml-auto text-[11px] font-mono text-zinc-400">
            Maps to: {q.briefLink}
          </span>
        </div>

        {/* Question text */}
        <p className="text-[15px] sm:text-base font-semibold text-zinc-900 leading-relaxed mb-4">
          {q.question}
        </p>

        {/* Answer rendering by input kind */}
        {q.inputKind === 'radio' && q.options && (
          <div className="space-y-2">
            {q.options.map((opt, i) => (
              <label
                key={i}
                className="flex items-start gap-3 p-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 cursor-pointer transition"
              >
                <span className="mt-0.5 w-4 h-4 rounded-full border-2 border-zinc-300 flex-shrink-0" />
                <span className="text-sm text-zinc-700">{opt}</span>
              </label>
            ))}
          </div>
        )}

        {q.inputKind === 'checkbox' && q.options && (
          <div className="space-y-2">
            {q.options.map((opt, i) => (
              <label
                key={i}
                className="flex items-start gap-3 p-2.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 cursor-pointer transition"
              >
                <span className="mt-0.5 w-4 h-4 rounded border-2 border-zinc-300 flex-shrink-0" />
                <span className="text-sm text-zinc-700">{opt}</span>
              </label>
            ))}
          </div>
        )}

        {q.inputKind === 'rank' && q.options && (
          <div className="space-y-2">
            {q.options.map((opt, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-2.5 rounded-lg border border-zinc-200 bg-zinc-50"
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-zinc-200 text-zinc-700 text-xs font-bold flex-shrink-0">
                  {i + 1}
                </span>
                <span className="text-sm text-zinc-700">{opt}</span>
                <span className="ml-auto text-zinc-300 text-xs">⋮⋮ drag</span>
              </div>
            ))}
            <p className="text-[11px] text-zinc-400 mt-1">
              Respondent drags to reorder — 1 = most important.
            </p>
          </div>
        )}

        {q.inputKind === 'matrix' && q.matrixRows && q.matrixScale && (
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-sm border-collapse min-w-[520px]">
              <thead>
                <tr>
                  <th className="text-left p-2 text-xs font-semibold text-zinc-500 w-1/2">
                    Confidence dimension
                  </th>
                  {q.matrixScale.map((s, i) => (
                    <th
                      key={i}
                      className="p-2 text-[10px] font-semibold text-zinc-500 text-center align-bottom"
                    >
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {q.matrixRows.map((row, i) => (
                  <tr key={i} className="border-t border-zinc-100">
                    <td className="p-2 text-zinc-700">{row}</td>
                    {q.matrixScale!.map((_, j) => (
                      <td key={j} className="p-2 text-center">
                        <span className="inline-block w-4 h-4 rounded-full border-2 border-zinc-300" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {q.inputKind === 'textarea' && (
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
            <div className="text-xs text-zinc-400 mb-1">Respondent answer:</div>
            <div className="min-h-[64px] text-sm text-zinc-300 italic">
              (open text response appears here)
            </div>
          </div>
        )}

        {/* Rationale toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition"
        >
          <span
            className="inline-block transition-transform"
            style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}
          >
            ▶
          </span>
          {open ? 'Hide design rationale' : 'Show design rationale'}
        </button>

        {open && (
          <div className="mt-3 grid sm:grid-cols-2 gap-3 pt-3 border-t border-zinc-100">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                Why this question
              </div>
              <p className="text-sm text-zinc-600 leading-relaxed">{q.rationale}</p>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                Signal it produces
              </div>
              <p className="text-sm text-zinc-600 leading-relaxed">{q.signal}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function SurveyView() {
  const qualCount = questions.filter((q) => q.type === 'qualitative').length
  const quantCount = questions.filter((q) => q.type === 'quantitative').length

  return (
    <div className="w-full">
      {/* Intro panel */}
      <div className="bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-xl p-5 sm:p-6 text-white mb-6">
        <h2 className="text-lg sm:text-xl font-bold mb-1">
          User Research Survey — Myntra Wishlist Study
        </h2>
        <p className="text-sm text-zinc-300 mb-4">
          10 questions for Part 3 validation · designed to feed Part 4 (problem definition)
        </p>
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="bg-white/10 rounded-lg px-3 py-2">
            <div className="text-[11px] text-zinc-400 uppercase tracking-wider">Quantitative</div>
            <div className="font-bold">{quantCount} questions</div>
            <div className="text-[11px] text-zinc-400">segment · behavior · confidence scores</div>
          </div>
          <div className="bg-white/10 rounded-lg px-3 py-2">
            <div className="text-[11px] text-zinc-400 uppercase tracking-wider">Qualitative</div>
            <div className="font-bold">{qualCount} questions</div>
            <div className="text-[11px] text-zinc-400">workarounds · verbatims · unmet needs</div>
          </div>
          <div className="bg-white/10 rounded-lg px-3 py-2">
            <div className="text-[11px] text-zinc-400 uppercase tracking-wider">Estimated time</div>
            <div className="font-bold">5–7 min</div>
            <div className="text-[11px] text-zinc-400">screening → interview shortlist</div>
          </div>
        </div>
      </div>

      {/* Screener note */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
        <div className="flex gap-3">
          <span className="text-amber-600 font-bold text-lg leading-none">⚠</span>
          <div>
            <div className="text-sm font-semibold text-amber-900 mb-1">
              Before Q1 — add 3 screener questions (not counted in the 10)
            </div>
            <ul className="text-xs text-amber-800 space-y-0.5 leading-relaxed">
              <li>• <strong>Eligibility:</strong> "Do you use Myntra AND have you saved at least one item in the last 6 months?" (Yes / No — No ends survey)</li>
              <li>• <strong>Age band:</strong> 18–24 / 25–34 / 35–44 / 45+</li>
              <li>• <strong>City tier:</strong> Metro / Tier 2 / Tier 3+ (for segment cuts)</li>
              <li>• <strong>Interview opt-in:</strong> "Would you be open to a 20-min follow-up call? If yes, share your email/WhatsApp." (feeds Part 3 recruiting)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-5">
        {questions.map((q) => (
          <QuestionCard key={q.id} q={q} />
        ))}
      </div>

      {/* Analysis & mapping section */}
      <div className="mt-10 grid sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h3 className="text-base font-bold text-zinc-900 mb-3">
            How this feeds Part 3 &amp; Part 4
          </h3>
          <ul className="space-y-2 text-sm text-zinc-600 leading-relaxed">
            <li className="flex gap-2">
              <span className="text-emerald-600 font-bold">→</span>
              <span><strong className="text-zinc-800">Q1 + Q2</strong> identify the segment to interview (e.g. high-volume occasion shoppers).</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-600 font-bold">→</span>
              <span><strong className="text-zinc-800">Q3 + Q6 + Q8</strong> produce the quantitative evidence that the discovery engine's top opportunity is real.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-600 font-bold">→</span>
              <span><strong className="text-zinc-800">Q4 + Q7 + Q10</strong> generate the verbatims and workarounds that anchor Part 4's "existing user workarounds".</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-600 font-bold">→</span>
              <span><strong className="text-zinc-800">Q9</strong> directly seeds MVP candidates for Part 5.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h3 className="text-base font-bold text-zinc-900 mb-3">
            Coverage of the brief's research questions
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              'Q1 — Why add to wishlist',
              'Q2 — What prevents purchase',
              'Q3 — Uncertainties remaining',
              'Q4 — Causes of postponement',
              'Q5 — How users compare',
              'Q6 — Info sought outside app',
              'Q7 — Role of each factor',
              'Q8 — Bookmarking vs intent',
              'Q9 — Segment differences',
              'Q10 — Unmet needs',
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-900"
              >
                <span className="text-emerald-600">✓</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-zinc-400 mt-3">
            All 10 brief research questions are covered by at least one survey question.
          </p>
        </div>
      </div>

      {/* Distribution note */}
      <div className="mt-6 bg-zinc-100 rounded-xl p-5">
        <h3 className="text-sm font-bold text-zinc-900 mb-2">
          How to use this survey
        </h3>
        <ol className="text-sm text-zinc-600 space-y-1.5 leading-relaxed list-decimal list-inside">
          <li>Recreate these 10 questions (+ 3 screeners) in Google Forms.</li>
          <li>Distribute via Myntra shopper communities, Reddit (r/IndianFashionAddicts), WhatsApp groups, college/alumni networks.</li>
          <li>Target ~50–80 responses to get meaningful segment cuts and quantitative distributions.</li>
          <li>Use Q1 + Q2 to shortlist 5–6 respondents from your target segment for Part 3 interviews.</li>
          <li>Cross-tab Q6 (blockers) × Q1 (segment) to confirm or challenge the discovery engine's top opportunity.</li>
        </ol>
      </div>
    </div>
  )
}
