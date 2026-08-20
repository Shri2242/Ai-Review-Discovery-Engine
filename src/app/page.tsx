'use client'

import { useState } from 'react'

interface Frame {
  id: number
  time: string
  title: string
  image: string
  narration: string
  highlight: string
}

const frames: Frame[] = [
  {
    id: 1,
    time: '0:00 – 0:10',
    title: 'Dashboard — The Landing',
    image: '/storyboard/01-dashboard.png',
    narration:
      'This is the Wishlist Discovery Engine. It analyzes over 12,000 real user conversations from 7 public sources to find where wishlist-to-purchase conversion is actually breaking. The output isn\'t sentiment — it\'s a ranked, comparable set of opportunities, each anchored to the business metric.',
    highlight: 'KPIs + the 4-stage pipeline (Ingest → Code → Quantify → Rank)',
  },
  {
    id: 2,
    time: '0:10 – 0:18',
    title: 'Data Ingestion — Multi-Source Collection',
    image: '/storyboard/02-ingestion.png',
    narration:
      'First, ingestion. We pull from Reddit, app stores, YouTube, Quora, and more. Critically, we normalize by source volume so Reddit doesn\'t drown out smaller sources, and we handle Hinglish natively — 41% of the most authentic signal is code-mixed.',
    highlight: '6 sources · Normalized frequency · Hinglish detection (41%)',
  },
  {
    id: 3,
    time: '0:18 – 0:30',
    title: 'LLM Structured Coding — The Core',
    image: '/storyboard/03-llm-coding.png',
    narration:
      'This is the heart of the engine — and where we go beyond sentiment. Each conversation is coded into 9 behavioral dimensions: what behavior the user showed, what need is unmet, where in the funnel the friction lives, what workaround they used, and whether the wishlist was real intent or just a bookmark. This structure is what makes the opportunities comparable later.',
    highlight: 'Raw review → 9-field JSON schema (behavior, need, funnel stage, workaround, intent type…)',
  },
  {
    id: 4,
    time: '0:30 – 0:42',
    title: 'Ranked Opportunity Shortlist',
    image: '/storyboard/04-ranked-opportunities.png',
    narration:
      'Coded conversations cluster into 14 opportunity areas. Eight pass our metric-anchor filter — meaning each has a plausible causal path to the 30-day conversion metric. They\'re ranked by a composite score combining frequency, funnel specificity, cross-source corroboration, and segment skew. Every row is backed by real verbatims — no manufactured insights.',
    highlight: '14 identified → 8 pass metric filter → ranked by composite score',
  },
  {
    id: 5,
    time: '0:42 – 0:52',
    title: 'Impact × Solvability Matrix',
    image: '/storyboard/05-prioritization-matrix.png',
    narration:
      'The prioritization matrix plots every opportunity by impact and — crucially — by solvability without monetary incentives, since the brief forbids discounts. Five opportunities land in the PURSUE quadrant. Opportunity 1, sizing uncertainty, is the clear leader: highest impact, fully solvable through confidence tools.',
    highlight: '2×2: Impact vs Solvability-Without-Money → top-right = PURSUE quadrant',
  },
  {
    id: 6,
    time: '0:52 – 1:00',
    title: 'Final Recommendation — Decision-Ready',
    image: '/storyboard/06-recommendation.png',
    narration:
      'The engine outputs a single, decision-ready recommendation with the full causal chain to the metric, three pieces of verbatim evidence, and the segment most affected. This is what feeds directly into Part 4 — the problem definition — and Part 5, the MVP. Discovery done. Leverage found.',
    highlight: 'Causal path → metric · 3 verbatims · segment skew · Export to Deck',
  },
]

export default function Home() {
  const [activeId, setActiveId] = useState(1)
  const active = frames.find((f) => f.id === activeId)!

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
              AI Discovery Engine — Video Storyboard
            </h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              Myntra Wishlist → Purchase · 6-frame walkthrough · ~60 seconds
            </p>
          </div>
          <div className="text-xs sm:text-sm text-zinc-500 font-mono">
            Frame {active.id} / {frames.length} · {active.time}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Active frame display */}
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="relative bg-zinc-100">
            <img
              src={active.image}
              alt={active.title}
              className="w-full h-auto block"
            />
            {/* Time badge overlay */}
            <div className="absolute top-3 left-3 bg-zinc-900/80 text-white text-xs font-mono px-2.5 py-1 rounded-full backdrop-blur-sm">
              {active.time}
            </div>
          </div>

          {/* Narration + highlight under the image */}
          <div className="p-5 sm:p-6 border-t border-zinc-200">
            <div className="flex items-start justify-between gap-4 mb-3">
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900">
                <span className="text-emerald-600 mr-2">Frame {active.id}.</span>
                {active.title}
              </h2>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Narration
                </div>
                <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-700">
                  {active.narration}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Key Visual
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                  <p className="text-sm text-emerald-900 leading-relaxed">
                    {active.highlight}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Prev / Next controls */}
        <div className="flex items-center justify-between mt-5 gap-3">
          <button
            onClick={() => setActiveId((id) => Math.max(1, id - 1))}
            disabled={activeId === 1}
            className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            ← Previous
          </button>

          <div className="flex items-center gap-1.5">
            {frames.map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveId(f.id)}
                className={`w-2.5 h-2.5 rounded-full transition ${
                  f.id === activeId
                    ? 'bg-emerald-600 w-6'
                    : 'bg-zinc-300 hover:bg-zinc-400'
                }`}
                aria-label={`Go to frame ${f.id}`}
              />
            ))}
          </div>

          <button
            onClick={() => setActiveId((id) => Math.min(frames.length, id + 1))}
            disabled={activeId === frames.length}
            className="px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Next →
          </button>
        </div>

        {/* Thumbnail strip */}
        <div className="mt-8">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
            All Frames — click to jump
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {frames.map((f) => (
              <button
                key={f.id}
                onClick={() => setActiveId(f.id)}
                className={`group text-left rounded-lg overflow-hidden border-2 transition ${
                  f.id === activeId
                    ? 'border-emerald-500 ring-2 ring-emerald-100'
                    : 'border-zinc-200 hover:border-zinc-400'
                }`}
              >
                <div className="aspect-video bg-zinc-100 overflow-hidden">
                  <img
                    src={f.image}
                    alt={f.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-2 bg-white">
                  <div className="text-[11px] font-mono text-zinc-400">{f.time}</div>
                  <div className="text-xs font-medium text-zinc-700 line-clamp-2 mt-0.5">
                    {f.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Summary block */}
        <div className="mt-10 bg-white rounded-xl border border-zinc-200 p-5 sm:p-6">
          <h3 className="text-base font-bold text-zinc-900 mb-3">
            What this storyboard demonstrates
          </h3>
          <ul className="space-y-2 text-sm text-zinc-600 leading-relaxed">
            <li className="flex gap-2">
              <span className="text-emerald-600 font-bold">→</span>
              The engine moves from <strong className="text-zinc-800">signal to leverage</strong> — not a sentiment dashboard, but a ranked set of decision-ready opportunities.
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-600 font-bold">→</span>
              Every opportunity is <strong className="text-zinc-800">anchored to the business metric</strong> via a visible causal path (Frame 6).
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-600 font-bold">→</span>
              The <strong className="text-zinc-800">no-money constraint</strong> is built into the prioritization itself (Frame 5 — solvability axis).
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-600 font-bold">→</span>
              Verbatims are preserved throughout — every ranking is <strong className="text-zinc-800">evidence-backed, not manufactured</strong>.
            </li>
          </ul>
          <p className="text-xs text-zinc-400 mt-4 pt-4 border-t border-zinc-100">
            These are concept mockups (AI-generated) showing the intended look &amp; flow of the discovery engine. They serve as the visual reference for when we build the real thing.
          </p>
        </div>
      </main>

      <footer className="mt-auto border-t bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 text-center text-xs text-zinc-400">
          Product Manager Fellowship · Graduation Project · AI Discovery Engine Storyboard
        </div>
      </footer>
    </div>
  )
}
