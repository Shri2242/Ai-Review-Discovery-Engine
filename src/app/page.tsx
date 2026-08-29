'use client'

import { useState, useEffect, useCallback } from 'react'

// ============================================================================
// PREMIUM LIGHT THEME — Myntra pink accent on clean white
// ============================================================================
const C = {
  bg: '#F8F9FC',           // page background (cool light gray)
  card: '#FFFFFF',         // card background (pure white)
  cardHover: '#F9FAFB',    // card hover
  border: '#E5E7EB',       // subtle borders
  borderLight: '#F3F4F6',  // very light borders
  borderActive: '#D1D5DB', // active borders
  text: '#111827',         // primary text (charcoal)
  textSec: '#6B7280',      // secondary text (medium gray)
  textDim: '#9CA3AF',      // dim text (light gray)
  pink: '#FF3E6C',         // Myntra signature pink
  pinkLight: '#FFE4EC',    // light pink for backgrounds
  pinkGlow: 'rgba(255, 62, 108, 0.08)',
  emerald: '#10B981',
  amber: '#F59E0B',
  red: '#EF4444',
  blue: '#3B82F6',
  purple: '#8B5CF6',
}

const SENTIMENT_COLORS: Record<string, string> = {
  positive: C.emerald, negative: C.red, neutral: C.textDim, mixed: C.amber,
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
// MAIN — 4 views: Dashboard, Ask Assistant, Sources, Opportunities
// ============================================================================
type View = 'dashboard' | 'askassistant' | 'sources' | 'opportunities'

export default function Home() {
  const [view, setView] = useState<View>('dashboard')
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
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'askassistant', label: 'Ask Assistant', icon: '💬' },
    { id: 'sources', label: 'Sources', icon: '📡' },
    { id: 'opportunities', label: 'Opportunities', icon: '🎯' },
  ]

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: C.bg, fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      {/* ===== SIDEBAR ===== */}
      <aside className="w-60 fixed h-screen z-20 flex flex-col" style={{ backgroundColor: C.card, borderRight: `1px solid ${C.border}` }}>
        {/* Logo */}
        <div className="px-5 py-5" style={{ borderBottom: `1px solid ${C.borderLight}` }}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: C.pink }}>
              <span className="text-white text-sm font-bold">M</span>
            </div>
            <div>
              <div className="font-bold text-sm leading-tight" style={{ color: C.text }}>Discovery Engine</div>
              <div className="text-[11px] leading-tight" style={{ color: C.emerald, fontWeight: 500 }}>Myntra Study</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = view === item.id
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition text-left"
                style={{
                  backgroundColor: active ? C.pinkLight : 'transparent',
                  borderLeft: active ? `3px solid ${C.pink}` : '3px solid transparent',
                }}
              >
                <span className="text-base">{item.icon}</span>
                <span className="text-sm font-medium" style={{ color: active ? C.text : C.textSec }}>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Pipeline status */}
        {data?.overview && (
          <div className="px-5 py-4" style={{ borderTop: `1px solid ${C.borderLight}` }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: C.textDim }}>Pipeline</div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span style={{ color: C.textSec }}>Reviews</span>
              <span className="font-semibold" style={{ color: C.text }}>{data.overview.total}</span>
            </div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span style={{ color: C.textSec }}>Analyzed</span>
              <span className="font-semibold" style={{ color: C.emerald }}>{data.overview.completed}</span>
            </div>
            {data.overview.pending > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: C.textSec }}>Pending</span>
                <span className="font-semibold" style={{ color: C.amber }}>{data.overview.pending}</span>
              </div>
            )}
          </div>
        )}
      </aside>

      {/* ===== MAIN ===== */}
      <main className="flex-1 ml-60 min-h-screen flex flex-col">
        <header className="px-8 py-4 sticky top-0 z-10" style={{ backgroundColor: C.bg, borderBottom: `1px solid ${C.border}` }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold" style={{ color: C.text }}>
                {navItems.find(n => n.id === view)?.label}
              </h1>
              <p className="text-sm" style={{ color: C.textSec }}>
                {view === 'dashboard' && 'Overview of feedback analysis, trends & metrics'}
                {view === 'askassistant' && 'Ask questions about the feedback — powered by RAG'}
                {view === 'sources' && 'Real data collection from 6 public sources'}
                {view === 'opportunities' && 'Ranked, quantified & compared — beyond sentiment analysis'}
              </p>
            </div>
            {data?.overview && (
              <div className="flex items-center gap-4 text-sm">
                <span style={{ color: C.textSec }}>📊 {data.overview.total} reviews</span>
                <span style={{ color: C.emerald, fontWeight: 500 }}>✓ {data.overview.completed} analyzed</span>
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
            <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
              {view === 'dashboard' && <DashboardView data={data} />}
              {view === 'askassistant' && <AskAssistantView />}
              {view === 'sources' && <SourcesView onRefresh={fetchInsights} />}
              {view === 'opportunities' && <OpportunitiesView data={data} />}
            </div>
          )}
        </div>
      </main>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}

// ============================================================================
// VIEW 1: DASHBOARD — all graphs & metrics (NO opportunities ranking)
// ============================================================================
function DashboardView({ data }: { data: InsightsData | null }) {
  const [reviews, setReviews] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/reviews?limit=100').then(r => r.json()).then(json => setReviews(json.reviews || [])).catch(() => {})
  }, [])

  if (!data) return null

  const sentimentData = Object.entries(data.sentimentBreakdown).map(([name, value]) => ({ name: prettify(name), value, key: name }))
  const categoryData = Object.entries(data.categoryBreakdown).map(([name, value]) => ({ name: prettify(name), value })).sort((a, b) => b.value - a.value)
  const sourceData = Object.entries(data.sourceBreakdown).map(([name, value]) => ({ name: SOURCE_LABELS[name] || prettify(name), value, key: name }))
  const funnelData = Object.entries(data.funnelBreakdown).map(([name, value]) => ({ name: prettify(name), value }))
  const intentData = Object.entries(data.intentBreakdown).map(([name, value]) => ({ name: prettify(name), value, key: name }))

  const totalReviews = data.overview.total || 1
  const completedReviews = data.overview.completed || 1
  const negCount = data.sentimentBreakdown.negative || 0
  const posCount = data.sentimentBreakdown.positive || 0
  const metricRelevantPct = Math.round((data.overview.metricRelevantCount / completedReviews) * 100)
  const bookmarkPct = Math.round(((data.intentBreakdown.aspirational_bookmark || 0) / completedReviews) * 100)

  const maxCat = Math.max(...categoryData.map(c => c.value), 1)
  const maxFunnel = Math.max(...funnelData.map(f => f.value), 1)
  const maxSource = Math.max(...sourceData.map(s => s.value), 1)

  return (
    <div className="max-w-5xl space-y-6">
      {/* Beyond Sentiment banner */}
      <div className="rounded-2xl p-6" style={{ background: `linear-gradient(135deg, ${C.pink} 0%, ${C.pink}cc 100%)`, boxShadow: '0 4px 20px rgba(255, 62, 108, 0.15)' }}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-white text-xs font-semibold uppercase tracking-wider opacity-90">Beyond Sentiment Analysis</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Identify, Quantify & Compare Opportunities</h2>
            <p className="text-sm text-white/90 max-w-2xl">
              We go beyond summarizing reviews or sentiment. We extract 13 structured fields per review, quantify opportunity areas with composite scores, and compare them on impact vs. solvability — without monetary incentives.
            </p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-black text-white">{data.overview.completed}</div>
            <div className="text-xs text-white/70">reviews analyzed</div>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Total Reviews" value={data.overview.total} sub="collected" icon="📊" color={C.pink} />
        <KpiCard label="Analyzed" value={data.overview.completed} sub="AI processed" icon="✓" color={C.emerald} />
        <KpiCard label="Metric Relevant" value={`${metricRelevantPct}%`} sub="affects conversion" icon="🎯" color={C.blue} />
        <KpiCard label="Bookmarks" value={`${bookmarkPct}%`} sub="not real intent" icon="🔖" color={C.amber} />
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-2 gap-5">
        {/* Sentiment distribution — donut style */}
        <Card title="Sentiment Distribution" subtitle="Overall tone of feedback">
          <div className="flex items-center gap-4 mt-4">
            {/* CSS Donut chart */}
            <div className="relative w-32 h-32 flex-shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                {(() => {
                  let offset = 0
                  return sentimentData.map((s, i) => {
                    const pct = (s.value / completedReviews) * 100
                    const dash = (pct / 100) * 100
                    const circle = (
                      <circle key={i} cx="18" cy="18" r="15.915" fill="none"
                        stroke={SENTIMENT_COLORS[s.key] || C.textDim}
                        strokeWidth="4"
                        strokeDasharray={`${dash} ${100 - dash}`}
                        strokeDashoffset={-offset}
                      />
                    )
                    offset += dash
                    return circle
                  })
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold" style={{ color: C.text }}>{completedReviews}</span>
                <span className="text-[10px]" style={{ color: C.textDim }}>total</span>
              </div>
            </div>
            {/* Legend */}
            <div className="flex-1 space-y-2">
              {sentimentData.map((s, i) => {
                const pct = Math.round((s.value / completedReviews) * 100)
                return (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded" style={{ backgroundColor: SENTIMENT_COLORS[s.key] || C.textDim }} />
                      <span className="text-xs font-medium" style={{ color: C.text }}>{s.name}</span>
                    </div>
                    <span className="text-xs font-semibold" style={{ color: C.textSec }}>{s.value} · {pct}%</span>
                  </div>
                )
              })}
            </div>
          </div>
        </Card>

        {/* Category breakdown — vertical bar chart */}
        <Card title="Feedback by Category" subtitle="What users talk about">
          <div className="mt-4" style={{ height: '180px' }}>
            <div className="flex items-end justify-between gap-2 h-full pb-6 relative">
              {/* Grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                {[0, 1, 2, 3].map(i => (
                  <div key={i} className="w-full border-t" style={{ borderColor: C.borderLight }} />
                ))}
              </div>
              {/* Bars */}
              {categoryData.slice(0, 7).map((c, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 relative z-10">
                  <span className="text-[10px] font-bold" style={{ color: C.text }}>{c.value}</span>
                  <div className="w-full rounded-t-md transition-all"
                    style={{
                      height: `${(c.value / maxCat) * 120}px`,
                      backgroundColor: C.pink,
                      minHeight: '4px',
                      background: `linear-gradient(180deg, ${C.pink} 0%, ${C.pink}cc 100%)`,
                    }}
                  />
                  <span className="text-[9px] text-center leading-tight absolute bottom-0" style={{ color: C.textDim, transform: 'translateY(20px)' }}>{c.name.slice(0, 8)}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Funnel stage — vertical bar chart */}
        <Card title="Funnel Stage Distribution" subtitle="Where friction lives in the journey">
          <div className="mt-4" style={{ height: '180px' }}>
            <div className="flex items-end justify-between gap-2 h-full pb-6 relative">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                {[0, 1, 2, 3].map(i => (
                  <div key={i} className="w-full border-t" style={{ borderColor: C.borderLight }} />
                ))}
              </div>
              {funnelData.map((f, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 relative z-10">
                  <span className="text-[10px] font-bold" style={{ color: C.text }}>{f.value}</span>
                  <div className="w-full rounded-t-md transition-all"
                    style={{
                      height: `${(f.value / maxFunnel) * 120}px`,
                      backgroundColor: C.blue,
                      minHeight: '4px',
                      background: `linear-gradient(180deg, ${C.blue} 0%, ${C.blue}cc 100%)`,
                    }}
                  />
                  <span className="text-[9px] text-center leading-tight absolute bottom-0" style={{ color: C.textDim, transform: 'translateY(20px)' }}>{f.name.slice(0, 10)}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Source breakdown — vertical bar chart */}
        <Card title="Reviews by Source" subtitle="Where feedback comes from">
          <div className="mt-4" style={{ height: '180px' }}>
            <div className="flex items-end justify-between gap-2 h-full pb-6 relative">
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                {[0, 1, 2, 3].map(i => (
                  <div key={i} className="w-full border-t" style={{ borderColor: C.borderLight }} />
                ))}
              </div>
              {sourceData.map((s, i) => {
                const pct = Math.round((s.value / totalReviews) * 100)
                const colors = [C.pink, C.blue, C.amber, C.purple, C.emerald]
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 relative z-10">
                    <span className="text-[10px] font-bold" style={{ color: C.text }}>{s.value}</span>
                    <div className="w-full rounded-t-md transition-all"
                      style={{
                        height: `${(s.value / maxSource) * 120}px`,
                        backgroundColor: colors[i % 5],
                        minHeight: '4px',
                        background: `linear-gradient(180deg, ${colors[i % 5]} 0%, ${colors[i % 5]}cc 100%)`,
                      }}
                    />
                    <span className="text-[9px] text-center leading-tight absolute bottom-0" style={{ color: C.textDim, transform: 'translateY(20px)' }}>{s.name.slice(0, 8)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </Card>
      </div>

      {/* Intent type */}
      <Card title="Wishlist Intent Type" subtitle="Genuine purchase intent vs bookmarking">
        <div className="flex gap-3 mt-3">
          {intentData.map((item, i) => {
            const pct = Math.round((item.value / completedReviews) * 100)
            const isBookmark = item.key.includes('aspirational') || item.key.includes('bookmark')
            return (
              <div key={i} className="flex-1 rounded-xl p-4" style={{ backgroundColor: isBookmark ? 'rgba(245,158,11,0.06)' : 'rgba(16,185,129,0.06)', border: `1px solid ${isBookmark ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)'}` }}>
                <div className="text-2xl font-bold" style={{ color: C.text }}>{item.value}</div>
                <div className="text-xs mt-0.5" style={{ color: C.textSec }}>{item.name}</div>
                <div className="text-xs font-medium mt-1" style={{ color: isBookmark ? C.amber : C.emerald }}>{pct}%</div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* Recent reviews preview */}
      <Card title="Recent Reviews" subtitle="Latest analyzed feedback">
        <div className="space-y-2 mt-3 max-h-64 overflow-y-auto">
          {reviews.slice(0, 6).map((r, i) => (
            <div key={i} className="rounded-lg p-3" style={{ backgroundColor: C.cardHover, border: `1px solid ${C.borderLight}` }}>
              <div className="flex items-center gap-2 mb-1">
                {r.sentiment && <span className="px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ backgroundColor: (SENTIMENT_COLORS[r.sentiment] || C.textDim) + '20', color: SENTIMENT_COLORS[r.sentiment] || C.textDim }}>{r.sentiment}</span>}
                {r.category && <span className="px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ backgroundColor: C.borderLight, color: C.textSec }}>{prettify(r.category)}</span>}
                <span className="text-[10px] ml-auto" style={{ color: C.textDim }}>{SOURCE_LABELS[r.source] || r.source}</span>
              </div>
              <p className="text-xs line-clamp-2" style={{ color: C.textSec }}>{r.reviewText}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

// ============================================================================
// VIEW 2: ASK ASSISTANT — chat interface matching the reference screenshot
// ============================================================================
function AskAssistantView() {
  const [messages, setMessages] = useState<{ role: string; content: string; sources?: any[] }[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showAllQuestions, setShowAllQuestions] = useState(false)

  const suggestedQuestions = [
    'Why do users add items to wishlist but never buy them?',
    'What are the biggest blockers to wishlist conversion?',
    'How do occasion shoppers behave differently?',
    'What do users do outside the app before purchasing?',
  ]

  const moreQuestions = [
    'What uncertainties remain after users identify a product they like?',
    'What causes users to postpone a purchase?',
    'How do users compare multiple shortlisted products?',
    'What role do fit, size, styling, price and reviews play?',
    'When is wishlist genuine intent vs just a bookmark?',
    'How do behaviors differ across user segments?',
    'What unmet needs emerge consistently across conversations?',
  ]

  const ask = async (q: string) => {
    if (!q.trim() || loading) return
    setInput('')
    setLoading(true)
    setMessages(prev => [...prev, { role: 'user', content: q }])
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      })
      const json = await res.json()
      if (json.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: json.answer, sources: json.sources }])
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not process that.' }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'An error occurred.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4" style={{ backgroundColor: C.pink, boxShadow: '0 4px 20px rgba(255, 62, 108, 0.2)' }}>
          <span className="text-2xl">💬</span>
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: C.text }}>What do you want to discover?</h2>
        <p className="text-sm max-w-lg mx-auto" style={{ color: C.textSec }}>
          Ask a question about user feedback on Myntra wishlists. Answers are grounded in real reviews with cited sources.
        </p>
      </div>

      {/* Suggested questions */}
      {messages.length === 0 && (
        <div className="space-y-3 mb-6">
          {suggestedQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => ask(q)}
              className="w-full flex items-center gap-3 rounded-xl p-4 text-left transition group"
              style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = C.pink; e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 62, 108, 0.08)' }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)' }}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.pinkLight }}>
                <span className="text-sm">⚡</span>
              </div>
              <span className="text-sm font-medium flex-1" style={{ color: C.text }}>{q}</span>
              <span className="text-sm" style={{ color: C.textDim }}>→</span>
            </button>
          ))}

          {/* View More Questions toggle */}
          <button
            onClick={() => setShowAllQuestions(!showAllQuestions)}
            className="w-full flex items-center justify-center gap-2 rounded-xl p-4 transition"
            style={{ backgroundColor: 'transparent', border: `1px dashed ${C.border}`, color: C.emerald }}
          >
            <span className="text-sm font-medium">{showAllQuestions ? '− Show Less' : '+ View More Questions'}</span>
          </button>

          {/* Expanded questions */}
          {showAllQuestions && (
            <div className="space-y-3" style={{ animation: 'fadeIn 0.3s ease-out' }}>
              {moreQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => ask(q)}
                  className="w-full flex items-center gap-3 rounded-xl p-4 text-left transition"
                  style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = C.pink; e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 62, 108, 0.08)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)' }}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.pinkLight }}>
                    <span className="text-sm">⚡</span>
                  </div>
                  <span className="text-sm font-medium flex-1" style={{ color: C.text }}>{q}</span>
                  <span className="text-sm" style={{ color: C.textDim }}>→</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      {messages.length > 0 && (
        <div className="space-y-4 mb-6">
          {messages.map((msg, i) => (
            <div key={i} className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              <div className="max-w-[85%] rounded-2xl px-4 py-3"
                style={{
                  backgroundColor: msg.role === 'user' ? C.pink : C.card,
                  color: msg.role === 'user' ? '#fff' : C.text,
                  border: msg.role === 'user' ? 'none' : `1px solid ${C.border}`,
                  boxShadow: msg.role === 'user' ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
                }}>
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${C.borderLight}` }}>
                    <div className="text-xs font-semibold mb-2" style={{ color: C.textDim }}>Sources ({msg.sources.length})</div>
                    <div className="space-y-1.5">
                      {msg.sources.slice(0, 3).map((s: any, j: number) => (
                        <div key={j} className="text-xs rounded-lg p-2" style={{ backgroundColor: C.cardHover, border: `1px solid ${C.borderLight}` }}>
                          <div className="flex items-center gap-1.5 mb-1">
                            {s.sentiment && <span className="px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ backgroundColor: (SENTIMENT_COLORS[s.sentiment] || C.textDim) + '20', color: SENTIMENT_COLORS[s.sentiment] || C.textDim }}>{s.sentiment}</span>}
                            {s.blockerType && <span className="px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ backgroundColor: C.pinkLight, color: C.pink }}>{prettify(s.blockerType)}</span>}
                            <span className="text-[10px]" style={{ color: C.textDim }}>{s.sourceLabel}</span>
                          </div>
                          <p className="italic" style={{ color: C.textSec }}>"{s.text}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: C.pink, animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: C.pink, animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: C.pink, animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Input */}
      <div className="sticky bottom-4">
        <div className="rounded-xl flex items-center gap-2 p-2" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ask(input)}
            placeholder="Ask a custom question..."
            className="flex-1 px-3 py-2 text-sm bg-transparent outline-none"
            style={{ color: C.text }}
          />
          <button
            onClick={() => ask(input)}
            disabled={!input.trim() || loading}
            className="px-4 py-2 rounded-lg text-white text-sm font-medium transition disabled:opacity-50"
            style={{ backgroundColor: C.pink }}
          >
            Ask AI
          </button>
        </div>
        <p className="text-center text-xs mt-2" style={{ color: C.textDim }}>
          AI-generated responses may contain inaccuracies. Answers are grounded in processed reviews.
        </p>
      </div>
    </div>
  )
}

// ============================================================================
// VIEW 3: SOURCES — real data collection
// ============================================================================
function SourcesView({ onRefresh }: { onRefresh: () => void }) {
  const [collectors, setCollectors] = useState<any[]>([])
  const [collecting, setCollecting] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchSources = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/collect', { cache: 'no-store' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      setCollectors(json.collectors || [])
    } catch (e: any) {
      console.error('Sources fetch error:', e)
      setError(e.message || 'Failed to load sources')
      // Don't crash — keep showing whatever we have
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchSources() }, [fetchSources])

  const handleCollect = async () => {
    setCollecting(true)
    try {
      const res = await fetch('/api/collect', { method: 'POST' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      setResult(json)
      await fetchSources()
      onRefresh()
    } catch (e: any) {
      console.error('Collect error:', e)
      setResult({ success: false, error: e.message || 'Collection failed', collected: 0, inserted: 0, duplicates: 0, bySource: {}, errors: [e.message] })
    } finally {
      setCollecting(false)
    }
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Collectors" value={collectors.length} sub="configured" icon="📡" color={C.pink} />
        <KpiCard label="Enabled" value={collectors.length} sub="all active" icon="✓" color={C.emerald} />
        <KpiCard label="Total Collected" value={collectors.reduce((sum, c) => sum + c.count, 0)} sub="reviews" icon="📊" color={C.blue} />
        <KpiCard label="Last Activity" value={result ? 'Just now' : '—'} sub={result ? `+${result.inserted} new` : 'No recent runs'} icon="⏱" color={C.amber} />
      </div>

      {/* Run All banner */}
      <div className="rounded-2xl p-5 flex items-center justify-between" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: C.pinkLight }}>
            <span className="text-lg">🔄</span>
          </div>
          <div>
            <h2 className="font-bold text-sm" style={{ color: C.text }}>Run All Sources</h2>
            <p className="text-xs" style={{ color: C.textSec }}>Fetch fresh reviews from all 6 sources · linked to Dashboard data</p>
          </div>
        </div>
        <button
          onClick={handleCollect}
          disabled={collecting}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white text-sm font-semibold transition disabled:opacity-60"
          style={{ backgroundColor: C.pink, boxShadow: '0 4px 12px rgba(255, 62, 108, 0.2)' }}
        >
          {collecting ? '⏳ Running...' : '▶ Run All Sources'}
        </button>
      </div>

      {/* Collection result */}
      {result && (
        <div className="rounded-xl p-4" style={{ backgroundColor: 'rgba(16,185,129,0.06)', border: `1px solid rgba(16,185,129,0.2)` }}>
          <div className="text-sm font-medium mb-2" style={{ color: C.emerald }}>✓ Collection complete</div>
          <div className="grid grid-cols-4 gap-3 text-xs">
            <div>
              <div className="font-bold text-lg" style={{ color: C.text }}>{result.collected}</div>
              <div style={{ color: C.textDim }}>fetched</div>
            </div>
            <div>
              <div className="font-bold text-lg" style={{ color: C.emerald }}>{result.inserted}</div>
              <div style={{ color: C.textDim }}>new</div>
            </div>
            <div>
              <div className="font-bold text-lg" style={{ color: C.amber }}>{result.duplicates}</div>
              <div style={{ color: C.textDim }}>duplicates</div>
            </div>
            <div>
              <div className="font-bold text-lg" style={{ color: C.blue }}>{Object.keys(result.bySource || {}).length}</div>
              <div style={{ color: C.textDim }}>sources</div>
            </div>
          </div>
          {result.errors && result.errors.length > 0 && (
            <div className="mt-2 text-xs" style={{ color: C.amber }}>⚠️ {result.errors.length} errors (some sources blocked from sandbox — will work from GitHub Actions)</div>
          )}
        </div>
      )}

      {/* Error state */}
      {error && !loading && collectors.length === 0 && (
        <div className="rounded-2xl p-8 text-center" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <div className="text-3xl mb-3">⚠️</div>
          <div className="text-sm font-medium mb-1" style={{ color: C.text }}>Failed to load sources</div>
          <div className="text-xs mb-4" style={{ color: C.textDim }}>{error}</div>
          <button
            onClick={fetchSources}
            className="px-4 py-2 rounded-lg text-white text-sm font-medium"
            style={{ backgroundColor: C.pink }}
          >
            🔄 Retry
          </button>
        </div>
      )}

      {/* Detailed source cards */}
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 rounded-full animate-spin" style={{ border: `2px solid ${C.border}`, borderTopColor: C.pink }} />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {collectors.map((c, i) => {
            const hasData = c.count > 0
            const lastRunStatus = hasData ? 'SUCCESS' : 'PENDING'
            const lastRunColor = hasData ? C.emerald : C.amber
            const schedule = 'Daily · 10 AM IST'
            return (
              <div key={c.source} className="rounded-2xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl" style={{ backgroundColor: C.cardHover }}>{c.icon}</div>
                    <div>
                      <div className="font-bold text-sm" style={{ color: C.text }}>{c.name}</div>
                      <div className="text-[11px]" style={{ color: C.textDim }}>{c.method}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: C.emerald }} />
                    <span className="text-[10px] font-medium" style={{ color: C.emerald }}>ENABLED</span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs mb-3" style={{ color: C.textSec }}>{c.desc}</p>

                {/* Last run status */}
                <div className="flex items-center justify-between mb-3 py-2 px-3 rounded-lg" style={{ backgroundColor: C.cardHover }}>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: lastRunColor }} />
                    <span className="text-[11px] font-medium" style={{ color: lastRunColor }}>{lastRunStatus}</span>
                  </div>
                  <span className="text-[11px]" style={{ color: C.textDim }}>{hasData ? `${c.count} fetched` : 'Not run yet'}</span>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-2 mb-3 py-3" style={{ borderTop: `1px solid ${C.borderLight}`, borderBottom: `1px solid ${C.borderLight}` }}>
                  <div className="text-center">
                    <div className="text-lg font-bold" style={{ color: C.text }}>{c.count}</div>
                    <div className="text-[10px]" style={{ color: C.textDim }}>collected</div>
                  </div>
                  <div className="text-center">
                    <div className="text-[11px] font-medium" style={{ color: C.textSec }}>{schedule}</div>
                    <div className="text-[10px]" style={{ color: C.textDim }}>schedule</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold" style={{ color: C.blue }}>{hasData ? Math.round((c.count / Math.max(collectors.reduce((s, x) => s + x.count, 0), 1)) * 100) : 0}%</div>
                    <div className="text-[10px]" style={{ color: C.textDim }}>of total</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCollect}
                    disabled={collecting}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition disabled:opacity-50"
                    style={{ backgroundColor: C.pinkLight, color: C.pink }}
                  >
                    ▶ Run Now
                  </button>
                  <button
                    className="px-3 py-2 rounded-lg text-xs font-medium transition"
                    style={{ backgroundColor: C.cardHover, color: C.textSec, border: `1px solid ${C.border}` }}
                  >
                    📋 Logs
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* How it works */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-3 text-sm" style={{ color: C.text }}>How Real Collection Works</h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            { step: '1', title: 'Collect', desc: 'Pull real reviews from 6 public sources', icon: '📡' },
            { step: '2', title: 'AI Process', desc: 'Extract 13 structured fields per review', icon: '✨' },
            { step: '3', title: 'Analyze', desc: 'Quantify & rank opportunities', icon: '🎯' },
          ].map((s, i) => (
            <div key={i} className="flex gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm" style={{ backgroundColor: C.pinkLight }}>{s.icon}</div>
              <div>
                <div className="text-xs font-semibold" style={{ color: C.text }}>{s.step}. {s.title}</div>
                <div className="text-[11px]" style={{ color: C.textSec }}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* GitHub Actions integration note */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.emerald}` }}>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">📅</span>
          <h3 className="font-bold text-sm" style={{ color: C.text }}>Automated Daily Collection</h3>
        </div>
        <p className="text-xs mb-2" style={{ color: C.textSec }}>
          GitHub Actions workflow runs daily at 10:00 AM IST to collect fresh reviews and run AI processing automatically.
        </p>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-1 rounded font-mono" style={{ backgroundColor: C.cardHover, color: C.textSec }}>cron: 30 4 * * *</span>
          <span style={{ color: C.textDim }}>= 10:00 AM IST</span>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// VIEW 4: OPPORTUNITIES — ranked, quantified, compared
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

  return (
    <div className="max-w-5xl space-y-6">
      {/* Intro */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold mb-1" style={{ color: C.text }}>💡 Beyond Sentiment — Opportunity Ranking</h2>
            <p className="text-sm leading-relaxed" style={{ color: C.textSec }}>
              Each opportunity is scored on a composite of <strong style={{ color: C.text }}>frequency</strong>, <strong style={{ color: C.text }}>funnel specificity</strong>,
              <strong style={{ color: C.text }}> cross-source corroboration</strong>, and <strong style={{ color: C.text }}>metric relevance</strong> — then compared on impact vs. solvability without monetary incentives.
            </p>
          </div>
          <button
            onClick={() => { setCompareMode(!compareMode); setCompareSelection([]) }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition flex-shrink-0"
            style={{ backgroundColor: compareMode ? C.pink : C.card, color: compareMode ? '#fff' : C.textSec, border: `1px solid ${compareMode ? C.pink : C.border}` }}
          >
            {compareMode ? '✕ Exit Compare' : '⚖ Compare'}
          </button>
        </div>
      </div>

      {/* 2x2 Matrix (CSS-based) */}
      <Card title="Impact × Solvability Matrix" subtitle="Top-right = pursue first (high impact, solvable without money)">
        <div className="relative mt-3" style={{ height: '320px', backgroundColor: C.cardHover, border: `1px solid ${C.borderLight}`, borderRadius: '12px' }}>
          <div className="absolute top-2 right-3 text-[10px] font-medium" style={{ color: C.pink }}>PURSUE →</div>
          <div className="absolute top-2 left-3 text-[10px] font-medium" style={{ color: C.amber }}>← HARD BUT WORTHY</div>
          <div className="absolute bottom-2 right-3 text-[10px] font-medium" style={{ color: C.emerald }}>QUICK WINS</div>
          <div className="absolute bottom-2 left-3 text-[10px] font-medium" style={{ color: C.textDim }}>DEPRIORITIZE</div>
          <div className="absolute bottom-[-24px] left-1/2 -translate-x-1/2 text-[10px]" style={{ color: C.textDim }}>Solvability Without Money →</div>

          {data.opportunities.map((opp, i) => {
            const left = `${(opp.solvability / 10) * 85 + 8}%`
            const top = `${95 - opp.impact}%`
            const size = Math.max(32, Math.min(70, opp.reviewCount * 7))
            const inPursue = opp.solvability >= 5 && opp.impact >= 50
            const color = inPursue ? C.pink : opp.impact >= 50 ? C.amber : C.textDim
            return (
              <div
                key={opp.blockerType}
                onClick={() => compareMode ? toggleCompare(opp.blockerType) : setSelected(opp)}
                className="absolute rounded-full flex items-center justify-center text-[10px] font-bold cursor-pointer transition hover:scale-110"
                style={{
                  left, top, width: size, height: size, backgroundColor: color, opacity: 0.9,
                  transform: 'translate(-50%, -50%)',
                  border: compareSelection.includes(opp.blockerType) ? '3px solid #111827' : 'none',
                  color: '#fff',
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
      </Card>

      {/* Ranked table */}
      <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div className="p-5" style={{ borderBottom: `1px solid ${C.borderLight}` }}>
          <h3 className="font-bold" style={{ color: C.text }}>Ranked Opportunity Shortlist</h3>
          <p className="text-sm mt-0.5" style={{ color: C.textDim }}>{data.opportunities.length} opportunities · scored & ranked</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: C.cardHover }}>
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
                    borderTop: `1px solid ${C.borderLight}`,
                    backgroundColor: compareMode
                      ? (compareSelection.includes(opp.blockerType) ? C.pinkLight : 'transparent')
                      : (selected?.blockerType === opp.blockerType ? C.pinkLight : 'transparent'),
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
                        style={{ backgroundColor: i === 0 ? C.pink : i < 3 ? C.pinkLight : C.borderLight, color: i === 0 ? '#fff' : i < 3 ? C.pink : C.textSec }}>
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
                      <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.borderLight }}>
                        <div className="h-full rounded-full" style={{ width: `${opp.compositeScore}%`, backgroundColor: i === 0 ? C.pink : i < 3 ? C.pink : C.textDim }} />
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
        <div className="rounded-2xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.pink}`, boxShadow: '0 4px 12px rgba(255, 62, 108, 0.08)' }}>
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
                          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.borderLight }}>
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
        <div className="rounded-2xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.pink}`, boxShadow: '0 4px 12px rgba(255, 62, 108, 0.08)' }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: C.pinkLight, color: C.pink }}>
                  Score: {selected.compositeScore}/100
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: C.borderLight, color: C.textSec }}>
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
                <div key={i} className="rounded-lg p-3 text-center" style={{ backgroundColor: C.cardHover, border: `1px solid ${C.borderLight}` }}>
                  <div className="text-xs mb-1" style={{ color: C.textDim }}>{s.label}</div>
                  <div className="text-lg font-bold" style={{ color: C.text }}>{Math.round(s.value * 10) / 10}<span className="text-xs" style={{ color: C.textDim }}>/{s.max}</span></div>
                  <div className="w-full h-1.5 rounded-full overflow-hidden mt-2" style={{ backgroundColor: C.borderLight }}>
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
                <div key={i} className="rounded-lg p-4" style={{ backgroundColor: C.cardHover, border: `1px solid ${C.borderLight}` }}>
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

// ============================================================================
// SHARED COMPONENTS
// ============================================================================
function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
      <h3 className="font-bold text-sm" style={{ color: C.text }}>{title}</h3>
      {subtitle && <p className="text-xs mb-3" style={{ color: C.textDim }}>{subtitle}</p>}
      <div>{children}</div>
    </div>
  )
}

function KpiCard({ label, value, sub, icon, color }: { label: string; value: any; sub: string; icon: string; color: string }) {
  return (
    <div className="rounded-2xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: color + '15' }}>{icon}</div>
      </div>
      <div className="text-2xl font-bold" style={{ color: C.text }}>{value}</div>
      <div className="text-sm font-medium mt-0.5" style={{ color: C.textSec }}>{label}</div>
      <div className="text-xs mt-1" style={{ color: C.textDim }}>{sub}</div>
    </div>
  )
}
