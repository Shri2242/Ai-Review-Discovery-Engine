'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Radio, Target, Search, Sparkles, RefreshCw, Database, Play,
  CheckCircle2, Clock, ArrowRight, Copy, Download, ChevronRight,
  TrendingUp, TrendingDown, Zap, MessageSquare, Users, AlertTriangle,
  ExternalLink, Quote, Filter, X, Hash, Lightbulb, Store
} from 'lucide-react'
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, ReferenceArea
} from 'recharts'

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
const SOURCE_COLORS = [C.pink, C.blue, C.amber, C.purple, C.emerald, C.red]
const SOURCE_LABELS: Record<string, string> = {
  app_store: 'App Store', google_play: 'Google Play', reddit: 'Reddit',
  youtube: 'YouTube', quora: 'Quora', trustpilot: 'Trustpilot',
}

function prettify(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

const tooltipStyle = {
  backgroundColor: C.card, border: `1px solid ${C.borderActive}`,
  borderRadius: '12px', fontSize: '13px', color: C.text,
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
  funnelStages: [string, number][];
}
interface InsightsData {
  overview: Overview; opportunities: Opportunity[];
  sentimentBreakdown: Record<string, number>; categoryBreakdown: Record<string, number>;
  segmentBreakdown: Record<string, number>; funnelBreakdown: Record<string, number>;
  blockerBreakdown: Record<string, number>; intentBreakdown: Record<string, number>;
  sourceBreakdown: Record<string, number>;
}

// ============================================================================
// MAIN APP — 3 simple views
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

  const navItems: { id: View; label: string; icon: any }[] = [
    { id: 'sources', label: 'Sources', icon: Radio },
    { id: 'discovery', label: 'Discovery', icon: Search },
    { id: 'opportunities', label: 'Opportunities', icon: Target },
  ]

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: C.bg }}>
      {/* ===== SIDEBAR ===== */}
      <aside className="w-56 fixed h-screen z-20 flex flex-col" style={{ backgroundColor: C.card, borderRight: `1px solid ${C.border}` }}>
        <div className="p-5" style={{ borderBottom: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: C.pink, boxShadow: `0 0 20px ${C.pinkGlow}` }}>
              <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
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
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-lg transition text-left relative"
                style={{
                  backgroundColor: active ? C.pinkGlow : 'transparent',
                  borderLeft: active ? `3px solid ${C.pink}` : '3px solid transparent',
                }}
              >
                <Icon className="w-[18px] h-[18px] flex-shrink-0" style={{ color: active ? C.pink : C.textDim }} />
                <span className="text-sm font-medium" style={{ color: active ? C.text : C.textSec }}>
                  {item.label}
                </span>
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

      {/* ===== MAIN ===== */}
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
                <div className="flex items-center gap-1.5" style={{ color: C.textSec }}>
                  <Database className="w-4 h-4" />
                  <span>{data.overview.total} reviews</span>
                </div>
                <div className="flex items-center gap-1.5" style={{ color: C.emerald }}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{data.overview.completed} analyzed</span>
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {view === 'sources' && <SourcesView onRefresh={fetchInsights} />}
                {view === 'discovery' && <DiscoveryView data={data} />}
                {view === 'opportunities' && <OpportunitiesView data={data} />}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </main>
    </div>
  )
}

// ============================================================================
// VIEW 1: SOURCES — real data collection from 6 sources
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
      {/* Header */}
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
            {collecting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            {collecting ? 'Collecting...' : 'Collect All'}
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg p-4"
          style={{ backgroundColor: 'rgba(16,185,129,0.08)', border: `1px solid rgba(16,185,129,0.2)` }}
        >
          <div className="flex items-center gap-2 text-sm mb-2" style={{ color: C.emerald }}>
            <CheckCircle2 className="w-4 h-4" />
            <span className="font-medium">Collection complete</span>
          </div>
          <div className="text-xs space-y-1" style={{ color: C.textSec }}>
            <div>📊 Collected: {result.collected} · Inserted: {result.inserted} · Duplicates: {result.duplicates}</div>
            {Object.entries(result.bySource || {}).map(([src, count]) => (
              <div key={src} className="ml-3">— {SOURCE_LABELS[src] || src}: {count as number} reviews</div>
            ))}
          </div>
          {result.errors && result.errors.length > 0 && (
            <div className="mt-2 text-xs" style={{ color: C.amber }}>
              ⚠️ {result.errors.length} errors (some sources may be blocked from this sandbox)
            </div>
          )}
        </motion.div>
      )}

      {/* Source cards */}
      {loading ? (
        <div className="flex justify-center py-10"><RefreshCw className="w-6 h-6 animate-spin" style={{ color: C.pink }} /></div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {collectors.map((c, i) => (
            <motion.div
              key={c.source}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl p-4"
              style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: C.bg }}>
                    {c.icon}
                  </div>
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
            </motion.div>
          ))}
        </div>
      )}

      {/* How it works */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-3 text-sm" style={{ color: C.text }}>How Real Collection Works</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { step: '1', title: 'Collect', desc: 'Pull real reviews from 6 public sources', icon: Radio },
            { step: '2', title: 'AI Process', desc: 'Extract 13 structured fields per review', icon: Sparkles },
            { step: '3', title: 'Analyze', desc: 'Quantify & rank opportunities', icon: Target },
          ].map((s, i) => {
            const Icon = s.icon
            return (
              <div key={i} className="flex gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.pinkGlow }}>
                  <Icon className="w-4 h-4" style={{ color: C.pink }} />
                </div>
                <div>
                  <div className="text-xs font-semibold" style={{ color: C.text }}>{s.step}. {s.title}</div>
                  <div className="text-[11px]" style={{ color: C.textSec }}>{s.desc}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// VIEW 2: DISCOVERY — answers the 10 research questions
// ============================================================================
function DiscoveryView({ data }: { data: InsightsData | null }) {
  // Fetch reviews for verbatim evidence
  const [reviews, setReviews] = useState<any[]>([])
  useEffect(() => {
    fetch('/api/reviews?limit=100').then(r => r.json()).then(json => setReviews(json.reviews || [])).catch(() => {})
  }, [])

  if (!data) return null

  // Helper: find verbatims matching keywords
  const findVerbatims = (keywords: string[], count: number = 3) => {
    const lower = keywords.map(k => k.toLowerCase())
    return reviews
      .filter(r => {
        const text = r.reviewText.toLowerCase()
        return lower.some(k => text.includes(k))
      })
      .slice(0, count)
  }

  // The 10 questions from the brief
  const questions = [
    {
      n: 1,
      q: 'Why do users add fashion products to their wishlist?',
      answer: `${data.intentBreakdown.genuine_intent || 0 + data.intentBreakdown.deliberation || 0} of ${data.overview.completed} users (${Math.round(((data.intentBreakdown.genuine_intent || 0) + (data.intentBreakdown.deliberation || 0)) / data.overview.completed * 100)}%) add items with real purchase intent — to compare, wait for the right moment, or plan a purchase. ${data.intentBreakdown.aspirational_bookmark || 0} (${Math.round((data.intentBreakdown.aspirational_bookmark || 0) / data.overview.completed * 100)}%) use it purely as a bookmark/mood board.`,
      verbatims: findVerbatims(['save', 'wishlist', 'later', 'compare']),
      stat: `${Math.round(((data.intentBreakdown.genuine_intent || 0) + (data.intentBreakdown.deliberation || 0)) / data.overview.completed * 100)}% real intent`,
    },
    {
      n: 2,
      q: 'What prevents wishlisted products from eventually being purchased?',
      answer: `The top blocker is "${prettify(Object.entries(data.blockerBreakdown).filter(([k]) => k !== 'none').sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A')}" with ${Object.entries(data.blockerBreakdown).filter(([k]) => k !== 'none').sort((a, b) => b[1] - a[1])[0]?.[1] || 0} mentions. Users postpone due to sizing uncertainty, styling doubt, and comparison paralysis.`,
      verbatims: findVerbatims(['size', 'fit', 'confused', 'unsure', 'compare']),
      stat: `${Object.entries(data.blockerBreakdown).filter(([k]) => k !== 'none').reduce((a, [, v]) => a + v, 0)} blocker mentions`,
    },
    {
      n: 3,
      q: 'What uncertainties remain after users have identified a product they like?',
      answer: `Fit/size (${data.categoryBreakdown.sizing || 0} mentions), styling/occasion match (${data.categoryBreakdown.styling || 0}), and quality (${data.categoryBreakdown.quality || 0}) are the top uncertainties. Users like the product but can't confirm it will work for them.`,
      verbatims: findVerbatims(['fit', 'size', 'style', 'occasion', 'quality']),
      stat: `${(data.categoryBreakdown.sizing || 0) + (data.categoryBreakdown.styling || 0)} fit+styling mentions`,
    },
    {
      n: 4,
      q: 'What causes users to postpone a purchase?',
      answer: `Postponement is driven by price anxiety (${data.categoryBreakdown.price || 0} mentions waiting for sales), occasion timing (${data.intentBreakdown.occasion_deferred || 0} deferred to events), and decision uncertainty. Users "save for later" but later never comes.`,
      verbatims: findVerbatims(['wait', 'sale', 'later', 'salary', 'occasion']),
      stat: `${data.intentBreakdown.occasion_deferred || 0} occasion-deferred`,
    },
    {
      n: 5,
      q: 'How do users compare multiple shortlisted products?',
      answer: `Users manually compare by scrolling through their wishlist — ${data.blockerBreakdown.comparison_paralysis || 0} mention comparison paralysis. There's no built-in comparison feature, so users either give up or check competitor apps.`,
      verbatims: findVerbatims(['compare', 'between', 'vs', 'which', 'decide']),
      stat: `${data.blockerBreakdown.comparison_paralysis || 0} comparison paralysis`,
    },
    {
      n: 6,
      q: 'What information do users seek outside Myntra before purchasing?',
      answer: `Users visit local stores, check Instagram for real photos, watch YouTube reviews, ask friends/family on WhatsApp, and check competitor apps (Zara, Amazon). Each external action signals an unmet in-app need.`,
      verbatims: findVerbatims(['store', 'instagram', 'youtube', 'friend', 'mom', 'zara', 'amazon']),
      stat: 'See Competitors view',
    },
    {
      n: 7,
      q: 'What role do fit, size, styling, price, reviews, occasion and social validation play?',
      answer: `Sizing is #1 (${data.categoryBreakdown.sizing || 0} mentions), followed by styling (${data.categoryBreakdown.styling || 0}), price (${data.categoryBreakdown.price || 0}), and social proof (${data.categoryBreakdown.social_proof || 0}). These directly block the purchase decision.`,
      verbatims: findVerbatims(['size', 'style', 'price', 'review', 'photo', 'occasion']),
      stat: `${(data.categoryBreakdown.sizing || 0) + (data.categoryBreakdown.styling || 0) + (data.categoryBreakdown.price || 0)} total`,
    },
    {
      n: 8,
      q: 'When do users use the wishlist as genuine purchase intent vs just a bookmarking mechanism?',
      answer: `${data.intentBreakdown.genuine_intent || 0} reviews show genuine intent, ${data.intentBreakdown.deliberation || 0} show active deliberation, but ${data.intentBreakdown.aspirational_bookmark || 0} (${Math.round((data.intentBreakdown.aspirational_bookmark || 0) / data.overview.completed * 100)}%) are pure aspirational bookmarks. This sets a ceiling on achievable conversion.`,
      verbatims: findVerbatims(['inspiration', 'mood', 'someday', 'never', 'dream']),
      stat: `${Math.round((data.intentBreakdown.aspirational_bookmark || 0) / data.overview.completed * 100)}% bookmarks`,
    },
    {
      n: 9,
      q: 'How do these behaviors differ across user segments?',
      answer: `${prettify(Object.entries(data.segmentBreakdown).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A')} is the largest segment (${Object.entries(data.segmentBreakdown).sort((a, b) => b[1] - a[1])[0]?.[1] || 0} reviews). Different segments face different blockers — occasion shoppers struggle with styling, casual browsers face wishlist overwhelm.`,
      verbatims: findVerbatims(['wedding', 'festival', 'office', 'college', 'trend']),
      stat: `${Object.keys(data.segmentBreakdown).length} segments`,
    },
    {
      n: 10,
      q: 'What unmet needs emerge consistently across user conversations?',
      answer: `The top unmet need is confidence — users need to know an item will fit, look good, and suit their occasion before buying. This spans sizing, styling, and social proof. The no-money constraint means solutions must be confidence/utility-based, not discount-based.`,
      verbatims: findVerbatims(['wish', 'need', 'should', 'if only', 'help']),
      stat: 'See Opportunities',
    },
  ]

  return (
    <div className="max-w-4xl space-y-6">
      {/* Intro */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h2 className="font-bold mb-1" style={{ color: C.text }}>10 Research Questions — Answered</h2>
        <p className="text-sm" style={{ color: C.textSec }}>Each answer is backed by real verbatim evidence from {data.overview.completed} analyzed reviews</p>
      </div>

      {/* Questions */}
      <div className="space-y-4">
        {questions.map((q, i) => (
          <motion.div
            key={q.n}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="rounded-xl p-5"
            style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
          >
            <div className="flex items-start gap-3 mb-3">
              <span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ backgroundColor: C.pink, color: '#fff' }}>{q.n}</span>
              <div className="flex-1">
                <h3 className="font-semibold text-sm mb-2" style={{ color: C.text }}>{q.q}</h3>
                <p className="text-sm leading-relaxed" style={{ color: C.textSec }}>{q.answer}</p>
              </div>
              <span className="px-2 py-1 rounded-full text-[10px] font-medium flex-shrink-0" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>
                {q.stat}
              </span>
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
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ============================================================================
// VIEW 3: OPPORTUNITIES — ranked, quantified, compared (BEYOND SENTIMENT)
// ============================================================================
function OpportunitiesView({ data }: { data: InsightsData | null }) {
  const [selected, setSelected] = useState<Opportunity | null>(null)
  const [compareMode, setCompareMode] = useState(false)
  const [compareSelection, setCompareSelection] = useState<string[]>([])

  if (!data || data.opportunities.length === 0)
    return <div className="text-center py-20" style={{ color: C.textDim }}>No opportunities yet. Run the AI pipeline.</div>

  const matrixData = data.opportunities.map(o => ({ name: o.label, x: o.solvability, y: o.impact, z: o.reviewCount, blocker: o.blockerType }))
  const compareOpps = compareSelection.map(b => data.opportunities.find(o => o.blockerType === b)).filter(Boolean) as Opportunity[]

  const toggleCompare = (blocker: string) => {
    setCompareSelection(prev => {
      if (prev.includes(blocker)) return prev.filter(b => b !== blocker)
      if (prev.length >= 2) return [prev[1], blocker]
      return [...prev, blocker]
    })
  }

  // Sentiment baseline (what we're going BEYOND)
  const sentimentData = Object.entries(data.sentimentBreakdown).map(([name, value]) => ({ name: prettify(name), value, key: name }))
  const sentimentTotal = data.overview.completed || 1

  return (
    <div className="max-w-5xl space-y-6">
      {/* Intro: Beyond Sentiment */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Lightbulb className="w-5 h-5" style={{ color: C.pink }} />
              <h2 className="font-bold" style={{ color: C.text }}>Beyond Sentiment Analysis</h2>
            </div>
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
            <Filter className="w-3.5 h-3.5" />
            {compareMode ? 'Exit Compare' : 'Compare'}
          </button>
        </div>
      </div>

      {/* Sentiment Baseline (what we go beyond) */}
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

      {/* 2x2 Matrix */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Impact × Solvability Matrix</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>Top-right = pursue first (high impact, solvable without money)</p>
        <ResponsiveContainer width="100%" height={350}>
          <ScatterChart margin={{ left: 0, right: 30, top: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis type="number" dataKey="x" name="Solvability" domain={[0, 10]} tick={{ fontSize: 12, fill: C.textDim }}
              label={{ value: 'Solvability Without Money →', position: 'insideBottom', offset: -10, style: { fontSize: 12, fill: C.textDim } }} />
            <YAxis type="number" dataKey="y" name="Impact" domain={[0, 100]} tick={{ fontSize: 12, fill: C.textDim }}
              label={{ value: 'Impact →', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: C.textDim } }} />
            <ZAxis type="number" dataKey="z" range={[80, 500]} name="Reviews" />
            <ReferenceArea x1={5} y1={50} x2={10} y2={100} fill={C.pink} fillOpacity={0.08} />
            <Tooltip contentStyle={tooltipStyle} content={({ active, payload }: any) => {
              if (!active || !payload?.length) return null
              const d = payload[0].payload
              return (
                <div className="rounded-lg p-3 text-sm" style={{ backgroundColor: C.card, border: `1px solid ${C.borderActive}`, boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>
                  <div className="font-bold mb-1" style={{ color: C.text }}>{d.name}</div>
                  <div style={{ color: C.textSec }}>Impact: {d.y}/100 · Solvability: {d.x}/10</div>
                  <div className="text-xs mt-1" style={{ color: C.textDim }}>{d.z} reviews</div>
                </div>
              )
            }} />
            <Scatter data={matrixData}>
              {matrixData.map((entry, i) => (
                <Cell key={i} fill={entry.x >= 5 && entry.y >= 50 ? C.pink : entry.y >= 50 ? C.amber : C.textDim} fillOpacity={0.8} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-4 mt-2 text-xs" style={{ color: C.textDim }}>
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
                  <td className="px-5 py-4"><ArrowRight className="w-4 h-4" style={{ color: C.textDim }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compare panel */}
      {compareMode && compareOpps.length === 2 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.pink}` }}>
          <h3 className="font-bold mb-4" style={{ color: C.text }}>Side-by-Side Comparison</h3>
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
              return (
                <div key={idx} className="space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: idx === 0 ? C.pink : C.blue }}>
                    {opp.compositeScore >= other.compositeScore ? '★ ' : ''}{opp.label}
                  </div>
                  <CompareBar value={opp.compositeScore} max={100} win={opp.compositeScore >= other.compositeScore} />
                  <CompareBar value={opp.solvability} max={10} win={opp.solvability >= other.solvability} />
                  <div className="text-sm py-2" style={{ color: C.text }}>{opp.reviewCount}</div>
                  <CompareBar value={opp.funnelSpecificity} max={30} win={opp.funnelSpecificity >= other.funnelSpecificity} />
                  <div className="text-sm py-2" style={{ color: C.text }}>{opp.crossSource}</div>
                  <CompareBar value={opp.metricRelevance} max={100} win={opp.metricRelevance >= other.metricRelevance} suffix="%" />
                </div>
              )
            })}
          </div>
        </motion.div>
      )}

      {/* Detail panel */}
      {selected && !compareMode && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.pink}` }}>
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
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5" style={{ color: C.text }}>
              <MessageSquare className="w-4 h-4" /> Evidence ({selected.verbatims.length} verbatims)
            </h4>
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
        </motion.div>
      )}
    </div>
  )
}

function CompareBar({ value, max, win, suffix = '' }: { value: number; max: number; win: boolean; suffix?: string }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div className="py-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: win ? C.pink : C.textDim }} />
        </div>
        <span className="text-xs font-semibold" style={{ color: win ? C.pink : C.textSec }}>{Math.round(value * 10) / 10}{suffix}</span>
      </div>
    </div>
  )
}
