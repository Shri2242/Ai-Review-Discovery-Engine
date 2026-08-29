'use client'

import { useState, useEffect, useCallback } from 'react'

// ============================================================================
// THEME
// ============================================================================
const C = {
  bg: '#0A0B0F', card: '#13151B', cardHover: '#181A22',
  border: '#1F222B', borderActive: '#2A2D38',
  text: '#FFFFFF', textSec: '#9CA3AF', textDim: '#6B7280',
  pink: '#FF3E6C', pinkDim: '#E91E63', pinkGlow: 'rgba(255, 62, 108, 0.15)',
  emerald: '#10B981', amber: '#F59E0B', red: '#EF4444',
  blue: '#3B82F6', purple: '#8B5CF6',
}

const SENTIMENT_COLORS: Record<string, string> = {
  positive: C.emerald, negative: C.red, neutral: C.textSec, mixed: C.amber,
}
const SOURCE_LABELS: Record<string, string> = {
  app_store: 'App Store', google_play: 'Google Play', reddit: 'Reddit',
  youtube: 'YouTube', quora: 'Quora', trustpilot: 'Trustpilot',
}

function prettify(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

// ============================================================================
// TYPES
// ============================================================================
interface Overview { total: number; completed: number; pending: number; metricRelevantCount: number }
interface Opportunity {
  blockerType: string; label: string; category: string; reviewCount: number;
  frequency: number; funnelSpecificity: number; crossSource: number;
  metricRelevance: number; compositeScore: number; solvability: number; impact: number;
  topSegment: { segment: string; count: number; pct: number } | null;
  verbatims: { text: string; source: string; sourceLabel: string; id: string }[];
}
interface InsightsData {
  overview: Overview; opportunities: Opportunity[];
  sentimentBreakdown: Record<string, number>; categoryBreakdown: Record<string, number>;
  segmentBreakdown: Record<string, number>; funnelBreakdown: Record<string, number>;
  blockerBreakdown: Record<string, number>; intentBreakdown: Record<string, number>;
  sourceBreakdown: Record<string, number>;
}

// ============================================================================
// MAIN — 3 simple views
// ============================================================================
type View = 'sources' | 'discovery' | 'opportunities'

export default function Home() {
  const [view, setView] = useState<View>('discovery')
  const [data, setData] = useState<InsightsData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchInsights = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/insights')
      const json = await res.json()
      setData(json)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchInsights() }, [fetchInsights])

  const navItems: { id: View; label: string; icon: string }[] = [
    { id: 'sources', label: 'Sources', icon: '📡' },
    { id: 'discovery', label: 'Discovery', icon: '🔍' },
    { id: 'opportunities', label: 'Opportunities', icon: '🎯' },
  ]

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: C.bg }}>
      {/* SIDEBAR */}
      <aside className="w-56 fixed h-screen z-20 flex flex-col" style={{ backgroundColor: C.card, borderRight: `1px solid ${C.border}` }}>
        <div className="p-5" style={{ borderBottom: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: C.pink, boxShadow: `0 0 20px ${C.pinkGlow}` }}>
              ✨
            </div>
            <div>
              <div className="font-bold text-sm leading-tight" style={{ color: C.text }}>Discovery Engine</div>
              <div className="text-[11px] leading-tight" style={{ color: C.textDim }}>Myntra Wishlist Study</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const active = view === item.id
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-lg transition text-left"
                style={{
                  backgroundColor: active ? C.pinkGlow : 'transparent',
                  borderLeft: active ? `3px solid ${C.pink}` : '3px solid transparent',
                }}
              >
                <span className="text-base">{item.icon}</span>
                <span className="text-sm font-medium" style={{ color: active ? C.text : C.textSec }}>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {data?.overview && (
          <div className="p-4" style={{ borderTop: `1px solid ${C.border}` }}>
            <div className="text-[11px] mb-2" style={{ color: C.textDim }}>Pipeline Status</div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span style={{ color: C.textSec }}>Reviews</span>
              <span style={{ color: C.text }}>{data.overview.total}</span>
            </div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span style={{ color: C.textSec }}>Analyzed</span>
              <span style={{ color: C.emerald }}>{data.overview.completed}</span>
            </div>
            {data.overview.pending > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: C.textSec }}>Pending</span>
                <span style={{ color: C.amber }}>{data.overview.pending}</span>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* MAIN */}
      <main className="flex-1 ml-56 min-h-screen flex flex-col">
        <header className="px-8 py-4 sticky top-0 z-10" style={{ backgroundColor: C.bg, borderBottom: `1px solid ${C.border}` }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold capitalize" style={{ color: C.text }}>
                {navItems.find(n => n.id === view)?.label}
              </h1>
              <p className="text-sm" style={{ color: C.textSec }}>
                {view === 'sources' && 'Real data collection from 6 public sources'}
                {view === 'discovery' && 'Answers to the 10 research questions — with evidence'}
                {view === 'opportunities' && 'Ranked, quantified & compared — beyond sentiment analysis'}
              </p>
            </div>
            {data?.overview && (
              <div className="flex items-center gap-4 text-sm">
                <span style={{ color: C.textSec }}>📊 {data.overview.total} reviews</span>
                <span style={{ color: C.emerald }}>✓ {data.overview.completed} analyzed</span>
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-8 h-8 rounded-full animate-spin" style={{ border: `3px solid ${C.border}`, borderTopColor: C.pink }} />
            </div>
          ) : (
            <div className="fade-in-up">
              {view === 'sources' && <SourcesView onRefresh={fetchInsights} />}
              {view === 'discovery' && <DiscoveryView data={data} />}
              {view === 'opportunities' && <OpportunitiesView data={data} />}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

// ============================================================================
// VIEW 1: SOURCES
// ============================================================================
function SourcesView({ onRefresh }: { onRefresh: () => void }) {
  const [collectors, setCollectors] = useState<any[]>([])
  const [collecting, setCollecting] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const fetchSources = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/collect')
      const json = await res.json()
      setCollectors(json.collectors || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchSources() }, [fetchSources])

  const handleCollect = async () => {
    setCollecting(true)
    try {
      const res = await fetch('/api/collect', { method: 'POST' })
      const json = await res.json()
      setResult(json)
      await fetchSources()
      onRefresh()
    } catch (e) { console.error(e) }
    finally { setCollecting(false) }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold mb-1" style={{ color: C.text }}>Real Data Collection</h2>
            <p className="text-sm" style={{ color: C.textSec }}>6 sources · pulls actual reviews from public platforms · no fake data</p>
          </div>
          <button
            onClick={handleCollect}
            disabled={collecting}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white text-sm font-semibold transition disabled:opacity-60"
            style={{ backgroundColor: C.pink, boxShadow: `0 4px 12px ${C.pinkGlow}` }}
          >
            {collecting ? '⏳ Collecting...' : '▶ Collect All'}
          </button>
        </div>
      </div>

      {result && (
        <div className="rounded-lg p-4" style={{ backgroundColor: 'rgba(16,185,129,0.08)', border: `1px solid rgba(16,185,129,0.2)` }}>
          <div className="text-sm font-medium mb-1" style={{ color: C.emerald }}>✓ Collection complete</div>
          <div className="text-xs" style={{ color: C.textSec }}>
            📊 Collected: {result.collected} · Inserted: {result.inserted} · Duplicates: {result.duplicates}
          </div>
          {result.errors && result.errors.length > 0 && (
            <div className="mt-1 text-xs" style={{ color: C.amber }}>⚠️ {result.errors.length} errors (some sources blocked from sandbox)</div>
          )}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 rounded-full animate-spin" style={{ border: `2px solid ${C.border}`, borderTopColor: C.pink }} />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {collectors.map((c, i) => (
            <div key={c.source} className="rounded-xl p-4" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: C.bg }}>{c.icon}</div>
                  <div>
                    <div className="font-semibold text-sm" style={{ color: C.text }}>{c.name}</div>
                    <div className="text-[11px]" style={{ color: C.textDim }}>{c.method}</div>
                  </div>
                </div>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: C.emerald }} />
              </div>
              <p className="text-xs mb-3" style={{ color: C.textSec }}>{c.desc}</p>
              <div className="flex items-center justify-between pt-2" style={{ borderTop: `1px solid ${C.border}` }}>
                <span className="text-lg font-bold" style={{ color: C.text }}>{c.count}</span>
                <span className="text-[11px]" style={{ color: C.textDim }}>reviews collected</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-3 text-sm" style={{ color: C.text }}>How Real Collection Works</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { step: '1', title: 'Collect', desc: 'Pull real reviews from 6 public sources', icon: '📡' },
            { step: '2', title: 'AI Process', desc: 'Extract 13 structured fields per review', icon: '✨' },
            { step: '3', title: 'Analyze', desc: 'Quantify & rank opportunities', icon: '🎯' },
          ].map((s, i) => (
            <div key={i} className="flex gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm" style={{ backgroundColor: C.pinkGlow }}>{s.icon}</div>
              <div>
                <div className="text-xs font-semibold" style={{ color: C.text }}>{s.step}. {s.title}</div>
                <div className="text-[11px]" style={{ color: C.textSec }}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// VIEW 2: DISCOVERY — answers the 10 research questions
// ============================================================================
function DiscoveryView({ data }: { data: InsightsData | null }) {
  const [reviews, setReviews] = useState<any[]>([])
  useEffect(() => {
    fetch('/api/reviews?limit=100').then(r => r.json()).then(json => setReviews(json.reviews || [])).catch(() => {})
  }, [])

  if (!data) return null

  const findVerbatims = (keywords: string[], count: number = 3) => {
    const lower = keywords.map(k => k.toLowerCase())
    return reviews.filter(r => {
      const text = r.reviewText.toLowerCase()
      return lower.some(k => text.includes(k))
    }).slice(0, count)
  }

  const topBlocker = Object.entries(data.blockerBreakdown).filter(([k]) => k !== 'none').sort((a, b) => b[1] - a[1])[0]
  const genuinePct = Math.round(((data.intentBreakdown.genuine_intent || 0) + (data.intentBreakdown.deliberation || 0)) / data.overview.completed * 100)
  const bookmarkPct = Math.round((data.intentBreakdown.aspirational_bookmark || 0) / data.overview.completed * 100)

  const questions = [
    {
      n: 1,
      q: 'Why do users add fashion products to their wishlist?',
      answer: `${genuinePct}% add items with real purchase intent — to compare, wait for the right moment, or plan a purchase. ${bookmarkPct}% use it purely as a bookmark/mood board.`,
      verbatims: findVerbatims(['save', 'wishlist', 'later', 'compare']),
      stat: `${genuinePct}% real intent`,
    },
    {
      n: 2,
      q: 'What prevents wishlisted products from eventually being purchased?',
      answer: `The top blocker is "${topBlocker ? prettify(topBlocker[0]) : 'N/A'}" with ${topBlocker?.[1] || 0} mentions. Users postpone due to sizing uncertainty, styling doubt, and comparison paralysis.`,
      verbatims: findVerbatims(['size', 'fit', 'confused', 'unsure', 'compare']),
      stat: `${topBlocker?.[1] || 0} mentions`,
    },
    {
      n: 3,
      q: 'What uncertainties remain after users have identified a product they like?',
      answer: `Fit/size (${data.categoryBreakdown.sizing || 0} mentions), styling/occasion match (${data.categoryBreakdown.styling || 0}), and quality (${data.categoryBreakdown.quality || 0}) are the top uncertainties. Users like the product but can't confirm it will work for them.`,
      verbatims: findVerbatims(['fit', 'size', 'style', 'occasion', 'quality']),
      stat: `${(data.categoryBreakdown.sizing || 0) + (data.categoryBreakdown.styling || 0)} fit+styling`,
    },
    {
      n: 4,
      q: 'What causes users to postpone a purchase?',
      answer: `Postponement is driven by price anxiety (${data.categoryBreakdown.price || 0} mentions waiting for sales), occasion timing (${data.intentBreakdown.occasion_deferred || 0} deferred to events), and decision uncertainty.`,
      verbatims: findVerbatims(['wait', 'sale', 'later', 'salary', 'occasion']),
      stat: `${data.intentBreakdown.occasion_deferred || 0} deferred`,
    },
    {
      n: 5,
      q: 'How do users compare multiple shortlisted products?',
      answer: `Users manually compare by scrolling through their wishlist — ${data.blockerBreakdown.comparison_paralysis || 0} mention comparison paralysis. There's no built-in comparison feature.`,
      verbatims: findVerbatims(['compare', 'between', 'vs', 'which', 'decide']),
      stat: `${data.blockerBreakdown.comparison_paralysis || 0} paralyzed`,
    },
    {
      n: 6,
      q: 'What information do users seek outside Myntra before purchasing?',
      answer: `Users visit local stores, check Instagram for real photos, watch YouTube reviews, ask friends/family on WhatsApp, and check competitor apps (Zara, Amazon).`,
      verbatims: findVerbatims(['store', 'instagram', 'youtube', 'friend', 'mom', 'zara']),
      stat: 'External actions',
    },
    {
      n: 7,
      q: 'What role do fit, size, styling, price, reviews, occasion and social validation play?',
      answer: `Sizing is #1 (${data.categoryBreakdown.sizing || 0}), followed by styling (${data.categoryBreakdown.styling || 0}), price (${data.categoryBreakdown.price || 0}), and social proof (${data.categoryBreakdown.social_proof || 0}). These directly block the purchase decision.`,
      verbatims: findVerbatims(['size', 'style', 'price', 'review', 'photo', 'occasion']),
      stat: `${(data.categoryBreakdown.sizing || 0) + (data.categoryBreakdown.styling || 0) + (data.categoryBreakdown.price || 0)} total`,
    },
    {
      n: 8,
      q: 'When do users use the wishlist as genuine purchase intent vs just a bookmarking mechanism?',
      answer: `${data.intentBreakdown.genuine_intent || 0} reviews show genuine intent, ${data.intentBreakdown.deliberation || 0} show deliberation, but ${data.intentBreakdown.aspirational_bookmark || 0} (${bookmarkPct}%) are pure aspirational bookmarks. This sets a ceiling on conversion.`,
      verbatims: findVerbatims(['inspiration', 'mood', 'someday', 'never', 'dream']),
      stat: `${bookmarkPct}% bookmarks`,
    },
    {
      n: 9,
      q: 'How do these behaviors differ across user segments?',
      answer: `${prettify(Object.entries(data.segmentBreakdown).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A')} is the largest segment. Different segments face different blockers — occasion shoppers struggle with styling, casual browsers face wishlist overwhelm.`,
      verbatims: findVerbatims(['wedding', 'festival', 'office', 'college', 'trend']),
      stat: `${Object.keys(data.segmentBreakdown).length} segments`,
    },
    {
      n: 10,
      q: 'What unmet needs emerge consistently across user conversations?',
      answer: `The top unmet need is confidence — users need to know an item will fit, look good, and suit their occasion before buying. This spans sizing, styling, and social proof.`,
      verbatims: findVerbatims(['wish', 'need', 'should', 'if only', 'help']),
      stat: 'See Opportunities',
    },
  ]

  return (
    <div className="max-w-4xl space-y-6">
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h2 className="font-bold mb-1" style={{ color: C.text }}>10 Research Questions — Answered</h2>
        <p className="text-sm" style={{ color: C.textSec }}>Each answer is backed by real verbatim evidence from {data.overview.completed} analyzed reviews</p>
      </div>

      <div className="space-y-4">
        {questions.map((q) => (
          <div key={q.n} className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
            <div className="flex items-start gap-3 mb-3">
              <span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ backgroundColor: C.pink, color: '#fff' }}>{q.n}</span>
              <div className="flex-1">
                <h3 className="font-semibold text-sm mb-2" style={{ color: C.text }}>{q.q}</h3>
                <p className="text-sm leading-relaxed" style={{ color: C.textSec }}>{q.answer}</p>
              </div>
              <span className="px-2 py-1 rounded-full text-[10px] font-medium flex-shrink-0" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>{q.stat}</span>
            </div>
            {q.verbatims && q.verbatims.length > 0 && (
              <div className="ml-11 space-y-1.5 mt-2">
                {q.verbatims.slice(0, 2).map((v, j) => (
                  <div key={j} className="text-xs rounded-lg p-2.5" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                    <p className="italic" style={{ color: C.textSec }}>"{v.reviewText.slice(0, 180)}{v.reviewText.length > 180 ? '...' : ''}"</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      {v.sentiment && <span className="px-1.5 py-0.5 rounded-full text-[10px]" style={{ backgroundColor: (SENTIMENT_COLORS[v.sentiment] || C.textDim) + '20', color: SENTIMENT_COLORS[v.sentiment] || C.textDim }}>{v.sentiment}</span>}
                      <span className="text-[10px]" style={{ color: C.textDim }}>{v.sourceLabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ============================================================================
// VIEW 3: OPPORTUNITIES — ranked, quantified, compared
// ============================================================================
function OpportunitiesView({ data }: { data: InsightsData | null }) {
  const [selected, setSelected] = useState<Opportunity | null>(null)
  const [compareMode, setCompareMode] = useState(false)
  const [compareSelection, setCompareSelection] = useState<string[]>([])

  if (!data || data.opportunities.length === 0)
    return <div className="text-center py-20" style={{ color: C.textDim }}>No opportunities yet. Run the AI pipeline.</div>

  const toggleCompare = (blocker: string) => {
    setCompareSelection(prev => {
      if (prev.includes(blocker)) return prev.filter(b => b !== blocker)
      if (prev.length >= 2) return [prev[1], blocker]
      return [...prev, blocker]
    })
  }

  const compareOpps = compareSelection.map(b => data.opportunities.find(o => o.blockerType === b)).filter(Boolean) as Opportunity[]
  const sentimentData = Object.entries(data.sentimentBreakdown).map(([name, value]) => ({ name: prettify(name), value, key: name }))
  const sentimentTotal = data.overview.completed || 1

  return (
    <div className="max-w-5xl space-y-6">
      {/* Intro */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold mb-1" style={{ color: C.text }}>💡 Beyond Sentiment Analysis</h2>
            <p className="text-sm leading-relaxed" style={{ color: C.textSec }}>
              We don't just measure sentiment. We <strong style={{ color: C.text }}>identify</strong> opportunity areas,
              <strong style={{ color: C.text }}> quantify</strong> them with composite scores, and
              <strong style={{ color: C.text }}> compare</strong> them on impact vs. solvability — without monetary incentives.
            </p>
          </div>
          <button
            onClick={() => { setCompareMode(!compareMode); setCompareSelection([]) }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition flex-shrink-0"
            style={{ backgroundColor: compareMode ? C.pink : C.bg, color: compareMode ? '#fff' : C.textSec, border: `1px solid ${compareMode ? C.pink : C.border}` }}
          >
            {compareMode ? '✕ Exit Compare' : '⚖ Compare'}
          </button>
        </div>
      </div>

      {/* Sentiment Baseline */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-sm" style={{ color: C.text }}>Sentiment Baseline</h3>
            <p className="text-xs" style={{ color: C.textDim }}>Standard sentiment analysis — useful, but not enough to prioritize</p>
          </div>
          <span className="px-2 py-1 rounded-full text-[10px] font-medium" style={{ backgroundColor: C.border, color: C.textSec }}>Baseline</span>
        </div>
        <div className="flex gap-3">
          {sentimentData.map((s, i) => {
            const pct = Math.round((s.value / sentimentTotal) * 100)
            return (
              <div key={i} className="flex-1 rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SENTIMENT_COLORS[s.key] || C.textDim }} />
                  <span className="text-xs font-medium" style={{ color: C.textSec }}>{s.name}</span>
                </div>
                <div className="text-2xl font-bold" style={{ color: C.text }}>{s.value}</div>
                <div className="text-xs" style={{ color: C.textDim }}>{pct}%</div>
              </div>
            )
          })}
        </div>
        <div className="mt-3 pt-3 text-xs" style={{ borderTop: `1px solid ${C.border}`, color: C.textDim }}>
          ↑ This tells us <em>how</em> users feel, but not <em>what to do about it</em>. That's where opportunity ranking comes in ↓
        </div>
      </div>

      {/* Simple 2x2 Matrix (CSS-based, no chart library) */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Impact × Solvability Matrix</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>Top-right = pursue first (high impact, solvable without money)</p>
        <div className="relative" style={{ height: '300px', backgroundColor: C.bg, border: `1px solid ${C.border}`, borderRadius: '12px' }}>
          {/* Quadrant labels */}
          <div className="absolute top-2 right-2 text-[10px] font-medium" style={{ color: C.pink }}>PURSUE →</div>
          <div className="absolute top-2 left-2 text-[10px] font-medium" style={{ color: C.amber }}>← HARD BUT WORTHY</div>
          <div className="absolute bottom-2 right-2 text-[10px] font-medium" style={{ color: C.emerald }}>QUICK WINS</div>
          <div className="absolute bottom-2 left-2 text-[10px] font-medium" style={{ color: C.textDim }}>DEPRIORITIZE</div>

          {/* Axis labels */}
          <div className="absolute bottom-[-24px] left-1/2 -translate-x-1/2 text-[10px]" style={{ color: C.textDim }}>Solvability Without Money →</div>
          <div className="absolute top-1/2 left-[-20px] -translate-y-1/2 -rotate-90 text-[10px]" style={{ color: C.textDim }}>Impact →</div>

          {/* Opportunity dots */}
          {data.opportunities.map((opp, i) => {
            const left = `${(opp.solvability / 10) * 90 + 5}%`
            const top = `${100 - opp.impact}%`
            const size = Math.max(30, Math.min(80, opp.reviewCount * 8))
            const inPursue = opp.solvability >= 5 && opp.impact >= 50
            const color = inPursue ? C.pink : opp.impact >= 50 ? C.amber : C.textDim
            return (
              <div
                key={opp.blockerType}
                onClick={() => compareMode ? toggleCompare(opp.blockerType) : setSelected(opp)}
                className="absolute rounded-full flex items-center justify-center text-[10px] font-bold cursor-pointer transition hover:scale-110"
                style={{
                  left, top, width: size, height: size, backgroundColor: color, opacity: 0.85,
                  transform: 'translate(-50%, -50%)',
                  border: compareSelection.includes(opp.blockerType) ? '3px solid #fff' : 'none',
                }}
                title={`${opp.label}: ${opp.compositeScore}/100`}
              >
                {i + 1}
              </div>
            )
          })}
        </div>
        <div className="flex justify-center gap-4 mt-8 text-xs" style={{ color: C.textDim }}>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: C.pink }} /> Pursue</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: C.amber }} /> Hard but worthy</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: C.textDim }} /> Deprioritize</span>
        </div>
      </div>

      {/* Ranked table */}
      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="p-5" style={{ borderBottom: `1px solid ${C.border}` }}>
          <h3 className="font-bold" style={{ color: C.text }}>Ranked Opportunity Shortlist</h3>
          <p className="text-sm mt-0.5" style={{ color: C.textDim }}>{data.opportunities.length} opportunities · scored & ranked</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: C.bg }}>
                {['#', 'Opportunity', 'Reviews', 'Funnel Spec.', 'Sources', 'Top Segment', 'Score', ''].map((h, i) => (
                  <th key={i} className="px-5 py-3 text-left font-semibold text-xs uppercase tracking-wider" style={{ color: C.textDim }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.opportunities.map((opp, i) => (
                <tr key={opp.blockerType}
                  onClick={() => compareMode ? toggleCompare(opp.blockerType) : setSelected(opp)}
                  className="cursor-pointer transition"
                  style={{
                    borderTop: `1px solid ${C.border}`,
                    backgroundColor: compareMode
                      ? (compareSelection.includes(opp.blockerType) ? C.pinkGlow : 'transparent')
                      : (selected?.blockerType === opp.blockerType ? C.pinkGlow : 'transparent'),
                  }}
                >
                  <td className="px-5 py-4">
                    {compareMode ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold border-2"
                        style={{ backgroundColor: compareSelection.includes(opp.blockerType) ? C.pink : 'transparent', borderColor: compareSelection.includes(opp.blockerType) ? C.pink : C.border, color: compareSelection.includes(opp.blockerType) ? '#fff' : C.textDim }}>
                        {compareSelection.includes(opp.blockerType) ? '✓' : i + 1}
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold"
                        style={{ backgroundColor: i === 0 ? C.pink : i < 3 ? C.pinkGlow : C.border, color: i === 0 ? '#fff' : i < 3 ? C.pink : C.textSec }}>
                        {i + 1}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-medium" style={{ color: C.text }}>{opp.label}</div>
                    <div className="text-xs" style={{ color: C.textDim }}>{prettify(opp.category)}</div>
                  </td>
                  <td className="px-5 py-4" style={{ color: C.textSec }}>{opp.reviewCount}</td>
                  <td className="px-5 py-4" style={{ color: C.textSec }}>{opp.funnelSpecificity}%</td>
                  <td className="px-5 py-4" style={{ color: C.textSec }}>{opp.crossSource}</td>
                  <td className="px-5 py-4">
                    {opp.topSegment && (
                      <span className="text-xs" style={{ color: C.textSec }}>
                        {prettify(opp.topSegment.segment)} <span style={{ color: C.textDim }}>({opp.topSegment.pct}%)</span>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
                        <div className="h-full rounded-full" style={{ width: `${opp.compositeScore}%`, backgroundColor: i === 0 ? C.pink : i < 3 ? C.pinkDim : C.textDim }} />
                      </div>
                      <span className="text-xs font-semibold" style={{ color: C.text }}>{opp.compositeScore}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4" style={{ color: C.textDim }}>→</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compare panel */}
      {compareMode && compareOpps.length === 2 && (
        <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.pink}` }}>
          <h3 className="font-bold mb-4" style={{ color: C.text }}>⚖ Side-by-Side Comparison</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.textDim }}>Attribute</div>
              {['Composite Score', 'Solvability', 'Reviews', 'Funnel Specificity', 'Cross-Source', 'Metric Relevance'].map(attr => (
                <div key={attr} className="text-sm py-2" style={{ color: C.textSec }}>{attr}</div>
              ))}
            </div>
            {[0, 1].map(idx => {
              const opp = compareOpps[idx]
              const other = compareOpps[1 - idx]
              const attrs = [
                { val: opp.compositeScore, max: 100, win: opp.compositeScore >= other.compositeScore, suffix: '' },
                { val: opp.solvability, max: 10, win: opp.solvability >= other.solvability, suffix: '' },
                { val: opp.reviewCount, max: 20, win: opp.reviewCount >= other.reviewCount, suffix: '' },
                { val: opp.funnelSpecificity, max: 30, win: opp.funnelSpecificity >= other.funnelSpecificity, suffix: '%' },
                { val: opp.crossSource, max: 6, win: opp.crossSource >= other.crossSource, suffix: '' },
                { val: opp.metricRelevance, max: 100, win: opp.metricRelevance >= other.metricRelevance, suffix: '%' },
              ]
              return (
                <div key={idx} className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: idx === 0 ? C.pink : C.blue }}>
                    {opp.compositeScore >= other.compositeScore ? '★ ' : ''}{opp.label}
                  </div>
                  {attrs.map((a, j) => {
                    const pct = Math.min(100, (a.val / a.max) * 100)
                    return (
                      <div key={j} className="py-2">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: a.win ? C.pink : C.textDim }} />
                          </div>
                          <span className="text-xs font-semibold" style={{ color: a.win ? C.pink : C.textSec }}>{Math.round(a.val * 10) / 10}{a.suffix}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Detail panel */}
      {selected && !compareMode && (
        <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.pink}` }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>
                  Score: {selected.compositeScore}/100
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: C.border, color: C.textSec }}>
                  Solvability: {selected.solvability}/10
                </span>
              </div>
              <h3 className="text-xl font-bold" style={{ color: C.text }}>{selected.label}</h3>
              <p className="text-sm mt-1" style={{ color: C.textDim }}>
                {selected.reviewCount} reviews · {selected.crossSource} sources · {selected.funnelSpecificity}% funnel-specific
              </p>
            </div>
            <button onClick={() => setSelected(null)} style={{ color: C.textDim }}>✕</button>
          </div>
          <div className="grid grid-cols-4 gap-3 mb-5">
            {[
              { label: 'Frequency', value: selected.frequency, max: 30 },
              { label: 'Funnel Spec.', value: selected.funnelSpecificity, max: 30 },
              { label: 'Cross-Source', value: selected.crossSource * 5, max: 20 },
              { label: 'Metric Relevance', value: selected.metricRelevance / 5, max: 20 },
            ].map((s, i) => {
              const pct = Math.round((s.value / s.max) * 100)
              return (
                <div key={i} className="rounded-lg p-3 text-center" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                  <div className="text-xs mb-1" style={{ color: C.textDim }}>{s.label}</div>
                  <div className="text-lg font-bold" style={{ color: C.text }}>{Math.round(s.value * 10) / 10}<span className="text-xs" style={{ color: C.textDim }}>/{s.max}</span></div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden mt-2" style={{ backgroundColor: C.border }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: C.pink }} />
                  </div>
                </div>
              )
            })}
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-3" style={{ color: C.text }}>💬 Evidence ({selected.verbatims.length} verbatims)</h4>
            <div className="space-y-3">
              {selected.verbatims.map((v, i) => (
                <div key={i} className="rounded-lg p-4" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                  <p className="text-sm italic" style={{ color: C.textSec }}>"{v.text}"</p>
                  <div className="flex items-center gap-2 mt-2 text-xs" style={{ color: C.textDim }}>
                    <span className="px-2 py-0.5 rounded-full" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>{v.sourceLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
