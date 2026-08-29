'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard, Target, MessageSquare, Users, Sparkles,
  Zap, TrendingUp, AlertTriangle, Lightbulb, Search,
  ArrowRight, RefreshCw, ExternalLink, ChevronRight,
  CheckCircle2, Clock, Database, Filter, Plus, Play,
  Radio, Github, Calendar, Activity
} from 'lucide-react'
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, ReferenceArea
} from 'recharts'

// ============================================================================
// Types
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
interface Review {
  id: string; reviewText: string; title: string | null; rating: number | null;
  source: string; sourceLabel: string; authorName: string | null; reviewDate: string;
  sentiment: string | null; sentimentConfidence: number | null; category: string | null;
  priority: string | null; summary: string | null; funnelStage: string | null;
  userSegment: string | null; intentType: string | null; blockerType: string | null;
  workaround: string | null; opportunity: string | null; keyPhrases: string | null;
  metricRelevant: boolean;
}
interface ChatMsg { id?: string; role: string; content: string; sources?: any[] }

// ============================================================================
// BOLD DARK THEME constants (Myntra pink as power accent, NOT girly)
// ============================================================================
const C = {
  bg: '#0A0B0F',        // near-black background
  card: '#13151B',      // card background
  cardHover: '#181A22', // card hover
  border: '#1F222B',    // subtle borders
  borderActive: '#2A2D38',
  text: '#FFFFFF',      // primary text
  textSec: '#9CA3AF',   // secondary text
  textDim: '#6B7280',   // dim text
  pink: '#FF3E6C',      // Myntra signature pink — used BOLDLY
  pinkDim: '#E91E63',   // darker pink for hovers
  pinkGlow: 'rgba(255, 62, 108, 0.15)',
  emerald: '#10B981',
  amber: '#F59E0B',
  red: '#EF4444',
  blue: '#3B82F6',
  purple: '#8B5CF6',
}

const SENTIMENT_COLORS: Record<string, string> = {
  positive: C.emerald, negative: C.red, neutral: C.textSec, mixed: C.amber,
}
const SOURCE_COLORS = [C.pink, C.blue, C.amber, C.purple, C.emerald]
const SOURCE_LABELS: Record<string, string> = {
  app_store: 'App Store', google_play: 'Google Play', reddit: 'Reddit',
  youtube: 'YouTube', quora: 'Quora', trustpilot: 'Trustpilot',
}
const SEGMENT_LABELS: Record<string, string> = {
  occasion_shopper: 'Occasion Shopper', casual_browser: 'Casual Browser',
  trend_driven: 'Trend Driven', bargain_hunter: 'Bargain Hunter',
  premium_seeker: 'Premium Seeker', gift_buyer: 'Gift Buyer',
}
const FUNNEL_LABELS: Record<string, string> = {
  discovery: 'Discovery', consideration: 'Consideration', wishlist_add: 'Wishlist Add',
  wishlist_revisit: 'Wishlist Revisit', decision: 'Decision',
  checkout: 'Checkout', post_purchase: 'Post-Purchase',
}
function prettify(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

// ============================================================================
// MAIN
// ============================================================================
type View = 'dashboard' | 'opportunities' | 'sources' | 'reviews' | 'askai' | 'segments'

export default function Home() {
  const [view, setView] = useState<View>('dashboard')
  const [data, setData] = useState<InsightsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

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

  const handleProcess = async () => {
    setProcessing(true)
    try {
      await fetch('/api/process', { method: 'POST' })
      await fetchInsights()
    } catch (e) { console.error(e) }
    finally { setProcessing(false) }
  }

  const navItems: { id: View; label: string; icon: any; desc: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Overview & trends' },
    { id: 'opportunities', label: 'Opportunities', icon: Target, desc: 'Ranked & compared' },
    { id: 'sources', label: 'Sources', icon: Radio, desc: 'Data collectors' },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare, desc: 'Explore feedback' },
    { id: 'askai', label: 'Ask AI', icon: Sparkles, desc: 'Chat with data' },
    { id: 'segments', label: 'Segments', icon: Users, desc: 'User behavior cuts' },
  ]

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: C.bg }}>
      {/* ===== SIDEBAR ===== */}
      <aside className="w-64 fixed h-screen z-20 flex flex-col" style={{ backgroundColor: C.card, borderRight: `1px solid ${C.border}` }}>
        {/* Logo */}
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

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = view === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition text-left relative"
                style={{
                  backgroundColor: active ? C.pinkGlow : 'transparent',
                  borderLeft: active ? `3px solid ${C.pink}` : '3px solid transparent',
                }}
              >
                <Icon className="w-[18px] h-[18px] flex-shrink-0" style={{ color: active ? C.pink : C.textDim }} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium leading-tight" style={{ color: active ? C.text : C.textSec }}>
                    {item.label}
                  </div>
                  <div className="text-[11px] leading-tight mt-0.5" style={{ color: C.textDim }}>{item.desc}</div>
                </div>
              </button>
            )
          })}
        </nav>

        {/* Process button */}
        <div className="p-3" style={{ borderTop: `1px solid ${C.border}` }}>
          <button
            onClick={handleProcess}
            disabled={processing}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-white text-sm font-semibold transition disabled:opacity-60"
            style={{ backgroundColor: C.pink, boxShadow: `0 4px 12px ${C.pinkGlow}` }}
          >
            <RefreshCw className={`w-4 h-4 ${processing ? 'animate-spin' : ''}`} />
            {processing ? 'Processing...' : 'Run AI Pipeline'}
          </button>
          {data?.overview && (
            <div className="mt-2 text-center text-[11px]" style={{ color: C.textDim }}>
              {data.overview.completed}/{data.overview.total} reviews analyzed
            </div>
          )}
        </div>
      </aside>

      {/* ===== MAIN ===== */}
      <main className="flex-1 ml-64 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="px-8 py-4 sticky top-0 z-10" style={{ backgroundColor: C.bg, borderBottom: `1px solid ${C.border}` }}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold capitalize" style={{ color: C.text }}>
                {navItems.find(n => n.id === view)?.label}
              </h1>
              <p className="text-sm" style={{ color: C.textSec }}>
                {view === 'dashboard' && 'Overview of feedback analysis and key metrics'}
                {view === 'opportunities' && 'Ranked opportunity areas — beyond sentiment analysis'}
                {view === 'sources' && 'Data collectors and automated collection schedule'}
                {view === 'reviews' && 'Explore individual reviews with AI-extracted insights'}
                {view === 'askai' && 'Ask questions about the feedback — powered by RAG'}
                {view === 'segments' && 'How behaviors differ across user segments'}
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
                {data.overview.pending > 0 && (
                  <div className="flex items-center gap-1.5" style={{ color: C.amber }}>
                    <Clock className="w-4 h-4" />
                    <span>{data.overview.pending} pending</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 p-8 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} />
            </div>
          ) : (
            <>
              {view === 'dashboard' && <DashboardView data={data} />}
              {view === 'opportunities' && <OpportunitiesView data={data} />}
              {view === 'sources' && <SourcesView onRefresh={fetchInsights} />}
              {view === 'reviews' && <ReviewsView />}
              {view === 'askai' && <AskAIView />}
              {view === 'segments' && <SegmentsView data={data} />}
            </>
          )}
        </div>
      </main>
    </div>
  )
}

// ============================================================================
// DASHBOARD
// ============================================================================
function DashboardView({ data }: { data: InsightsData | null }) {
  if (!data) return null
  const sentimentData = Object.entries(data.sentimentBreakdown).map(([name, value]) => ({ name: prettify(name), value, key: name }))
  const categoryData = Object.entries(data.categoryBreakdown).map(([name, value]) => ({ name: prettify(name), value })).sort((a, b) => b.value - a.value)
  const sourceData = Object.entries(data.sourceBreakdown).map(([name, value]) => ({ name: SOURCE_LABELS[name] || prettify(name), value }))
  const funnelData = Object.entries(data.funnelBreakdown).map(([name, value]) => ({ name: FUNNEL_LABELS[name] || prettify(name), value }))
  const intentData = Object.entries(data.intentBreakdown).map(([name, value]) => ({ name: prettify(name), value, key: name }))
  const topOpp = data.opportunities[0]
  const negCount = data.sentimentBreakdown.negative || 0
  const posCount = data.sentimentBreakdown.positive || 0

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Top opportunity banner — BOLD */}
      {topOpp && (
        <div className="rounded-xl p-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${C.pink} 0%, ${C.pinkDim} 100%)` }}>
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20" style={{ background: 'white', filter: 'blur(60px)', transform: 'translate(30%, -30%)' }} />
          <div className="relative flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-5 h-5 text-white" />
                <span className="text-sm font-medium text-white/90">Top Opportunity — Score {topOpp.compositeScore}/100</span>
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">{topOpp.label}</h2>
              <p className="text-sm text-white/80 mb-3 max-w-2xl">
                {topOpp.reviewCount} reviews · {topOpp.crossSource} sources · {topOpp.topSegment?.pct}% from {SEGMENT_LABELS[topOpp.topSegment?.segment || ''] || prettify(topOpp.topSegment?.segment || '')}
              </p>
              {topOpp.verbatims[0] && (
                <div className="rounded-lg p-3 max-w-2xl" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
                  <p className="text-sm italic text-white">"{topOpp.verbatims[0].text}"</p>
                  <p className="text-xs text-white/60 mt-1">— {topOpp.verbatims[0].sourceLabel}</p>
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-5xl font-black text-white">{topOpp.compositeScore}</div>
              <div className="text-xs text-white/70">/ 100</div>
            </div>
          </div>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard icon={MessageSquare} label="Reviews Analyzed" value={data.overview.completed} sub={`${data.overview.total} total`} color="pink" />
        <StatCard icon={Target} label="Opportunities" value={data.opportunities.length} sub={topOpp ? `Top: ${topOpp.label}` : '—'} color="emerald" />
        <StatCard icon={TrendingUp} label="Positive" value={posCount} sub={`${Math.round((posCount / data.overview.completed) * 100)}% of total`} color="blue" />
        <StatCard icon={AlertTriangle} label="Negative" value={negCount} sub={`${Math.round((negCount / data.overview.completed) * 100)}% of total`} color="amber" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-5">
        <ChartCard title="Feedback by Category" subtitle="What users talk about">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={C.border} />
              <XAxis type="number" tick={{ fontSize: 12, fill: C.textDim }} />
              <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12, fill: C.textSec }} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: C.cardHover }} />
              <Bar dataKey="value" fill={C.pink} radius={[0, 4, 4, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Sentiment Distribution" subtitle="Overall tone">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={sentimentData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} paddingAngle={3} dataKey="value">
                {sentimentData.map((e, i) => <Cell key={i} fill={SENTIMENT_COLORS[e.key] || C.textDim} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            {sentimentData.map((s, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs" style={{ color: C.textSec }}>
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: SENTIMENT_COLORS[s.key] || C.textDim }} />
                {s.name} ({s.value})
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Funnel Stage" subtitle="Where friction lives">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={funnelData} margin={{ left: 0, right: 20, top: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.border} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: C.textDim }} angle={-20} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 12, fill: C.textDim }} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: C.cardHover }} />
              <Bar dataKey="value" fill={C.blue} radius={[4, 4, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Reviews by Source" subtitle="Where feedback comes from">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={sourceData} cx="50%" cy="50%" outerRadius={95} dataKey="value"
                label={({ name, percent }: any) => `${name} ${((percent || 0) * 100).toFixed(0)}%`} labelLine={false}
                style={{ fontSize: 11 }}>
                {sourceData.map((_, i) => <Cell key={i} fill={SOURCE_COLORS[i % SOURCE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Intent type */}
      <ChartCard title="Wishlist Intent Type" subtitle="Genuine purchase intent vs bookmarking">
        <div className="flex gap-3 mt-2">
          {intentData.map((item, i) => {
            const pct = Math.round((item.value / data.overview.completed) * 100)
            const isBookmark = item.key.includes('aspirational') || item.key.includes('bookmark')
            return (
              <div key={i} className="flex-1 rounded-lg p-4" style={{ backgroundColor: isBookmark ? 'rgba(245,158,11,0.08)' : 'rgba(16,185,129,0.08)', border: `1px solid ${isBookmark ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)'}` }}>
                <div className="text-2xl font-bold" style={{ color: C.text }}>{item.value}</div>
                <div className="text-xs mt-0.5" style={{ color: C.textSec }}>{item.name}</div>
                <div className="text-xs font-medium mt-1" style={{ color: isBookmark ? C.amber : C.emerald }}>{pct}%</div>
              </div>
            )
          })}
        </div>
      </ChartCard>
    </div>
  )
}

// ============================================================================
// OPPORTUNITIES (beyond sentiment — the differentiator)
// ============================================================================
function OpportunitiesView({ data }: { data: InsightsData | null }) {
  const [selected, setSelected] = useState<Opportunity | null>(null)
  if (!data || data.opportunities.length === 0)
    return <div className="text-center py-20" style={{ color: C.textDim }}>No opportunities yet. Run the AI pipeline.</div>

  const matrixData = data.opportunities.map(o => ({ name: o.label, x: o.solvability, y: o.impact, z: o.reviewCount, blocker: o.blockerType }))

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Intro */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.pinkGlow }}>
            <Lightbulb className="w-5 h-5" style={{ color: C.pink }} />
          </div>
          <div>
            <h2 className="font-bold mb-1" style={{ color: C.text }}>Beyond Sentiment — Opportunity Ranking</h2>
            <p className="text-sm leading-relaxed" style={{ color: C.textSec }}>
              Each opportunity is scored on a composite of <strong style={{ color: C.text }}>frequency</strong>, <strong style={{ color: C.text }}>funnel specificity</strong>,
              <strong style={{ color: C.text }}> cross-source corroboration</strong>, and <strong style={{ color: C.text }}>metric relevance</strong> — then plotted by
              impact vs. solvability without monetary incentives.
            </p>
          </div>
        </div>
      </div>

      {/* 2x2 Matrix */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Impact × Solvability Matrix</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>Top-right = pursue first (high impact, solvable without money)</p>
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart margin={{ left: 0, right: 30, top: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis type="number" dataKey="x" name="Solvability" domain={[0, 10]} tick={{ fontSize: 12, fill: C.textDim }}
              label={{ value: 'Solvability Without Money →', position: 'insideBottom', offset: -10, style: { fontSize: 12, fill: C.textDim } }} />
            <YAxis type="number" dataKey="y" name="Impact" domain={[0, 100]} tick={{ fontSize: 12, fill: C.textDim }}
              label={{ value: 'Impact Score →', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: C.textDim } }} />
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
          <p className="text-sm mt-0.5" style={{ color: C.textDim }}>{data.opportunities.length} opportunities identified and scored</p>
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
                <tr key={opp.blockerType} onClick={() => setSelected(opp)}
                  className="cursor-pointer transition"
                  style={{
                    borderTop: `1px solid ${C.border}`,
                    backgroundColor: selected?.blockerType === opp.blockerType ? C.pinkGlow : 'transparent',
                  }}
                  onMouseEnter={(e) => { if (selected?.blockerType !== opp.blockerType) e.currentTarget.style.backgroundColor = C.cardHover }}
                  onMouseLeave={(e) => { if (selected?.blockerType !== opp.blockerType) e.currentTarget.style.backgroundColor = 'transparent' }}
                >
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold"
                      style={{ backgroundColor: i === 0 ? C.pink : i < 3 ? C.pinkGlow : C.border, color: i === 0 ? '#fff' : i < 3 ? C.pink : C.textSec }}>
                      {i + 1}
                    </span>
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
                        {SEGMENT_LABELS[opp.topSegment.segment] || prettify(opp.topSegment.segment)}
                        <span className="ml-1" style={{ color: C.textDim }}>({opp.topSegment.pct}%)</span>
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

      {/* Detail */}
      {selected && (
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
            <ScoreTile label="Frequency" value={selected.frequency} max={30} />
            <ScoreTile label="Funnel Spec." value={selected.funnelSpecificity} max={30} />
            <ScoreTile label="Cross-Source" value={selected.crossSource * 5} max={20} />
            <ScoreTile label="Metric Relevance" value={selected.metricRelevance / 5} max={20} />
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
        </div>
      )}
    </div>
  )
}

// ============================================================================
// SOURCES VIEW (new — like reference screenshot)
// ============================================================================
function SourcesView({ onRefresh }: { onRefresh: () => void }) {
  const [sources, setSources] = useState<{ source: string; label: string; count: number }[]>([])
  const [collecting, setCollecting] = useState(false)
  const [collectResult, setCollectResult] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const fetchSources = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/collect')
      const json = await res.json()
      setSources(json.sources || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchSources() }, [fetchSources])

  const handleCollect = async () => {
    setCollecting(true)
    try {
      const res = await fetch('/api/collect', { method: 'POST' })
      const json = await res.json()
      setCollectResult(json)
      await fetchSources()
      onRefresh()
    } catch (e) { console.error(e) }
    finally { setCollecting(false) }
  }

  // Configured collector definitions
  const collectors = [
    { name: 'r/myntra', type: 'Reddit', icon: '🗣️', desc: 'Posts from r/myntra mentioning wishlist, size, fit, returns', queries: 5, enabled: true },
    { name: 'r/IndianFashionAddicts', type: 'Reddit', icon: '👗', desc: 'Fashion discussions referencing Myntra and online shopping', queries: 4, enabled: true },
    { name: 'Myntra App Store', type: 'App Store', icon: '🍎', desc: 'iOS App Store reviews for Myntra', queries: 0, enabled: false },
    { name: 'Myntra Play Store', type: 'Google Play', icon: '🤖', desc: 'Android Play Store reviews for Myntra', queries: 0, enabled: false },
    { name: 'YouTube Comments', type: 'YouTube', icon: '▶️', desc: 'Comments on Myntra haul & review videos', queries: 0, enabled: false },
    { name: 'Quora Q&A', type: 'Quora', icon: '❓', desc: 'Questions about Myntra shopping & sizing', queries: 0, enabled: false },
  ]

  const totalCollected = sources.reduce((sum, s) => sum + s.count, 0)
  const enabledCount = collectors.filter(c => c.enabled).length

  return (
    <div className="max-w-6xl space-y-6">
      {/* Schedule banner */}
      <div className="rounded-xl p-5 flex items-center gap-4" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, borderLeft: `3px solid ${C.pink}` }}>
        <Calendar className="w-6 h-6 flex-shrink-0" style={{ color: C.pink }} />
        <div className="flex-1">
          <div className="font-semibold text-sm" style={{ color: C.text }}>Automated collection runs daily at 10:00 AM IST</div>
          <div className="text-xs mt-0.5" style={{ color: C.textSec }}>
            GitHub Actions workflow · collects fresh Reddit posts, then runs AI extraction pipeline
          </div>
        </div>
        <a href="https://github.com" target="_blank" rel="noopener" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition" style={{ backgroundColor: C.border, color: C.textSec }}>
          <Github className="w-3.5 h-3.5" /> View Workflow
        </a>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard icon={Radio} label="Collectors" value={collectors.length} sub={`${enabledCount} enabled`} color="pink" />
        <StatCard icon={CheckCircle2} label="Enabled" value={enabledCount} sub="Active sources" color="emerald" />
        <StatCard icon={Database} label="Total Collected" value={totalCollected} sub="reviews in DB" color="blue" />
        <StatCard icon={Activity} label="Last Activity" value={collectResult ? 'Just now' : '—'} sub={collectResult ? `+${collectResult.inserted} new` : 'No recent runs'} color="amber" />
      </div>

      {/* Collect button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold" style={{ color: C.text }}>Configured Sources</h3>
          <p className="text-sm" style={{ color: C.textDim }}>Manage data collectors and trigger manual collection</p>
        </div>
        <button
          onClick={handleCollect}
          disabled={collecting}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-white text-sm font-semibold transition disabled:opacity-60"
          style={{ backgroundColor: C.pink, boxShadow: `0 4px 12px ${C.pinkGlow}` }}
        >
          {collecting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          {collecting ? 'Collecting...' : 'Collect Now'}
        </button>
      </div>

      {/* Collect result */}
      {collectResult && (
        <div className="rounded-lg p-4" style={{ backgroundColor: 'rgba(16,185,129,0.08)', border: `1px solid rgba(16,185,129,0.2)` }}>
          <div className="flex items-center gap-2 text-sm" style={{ color: C.emerald }}>
            <CheckCircle2 className="w-4 h-4" />
            <span className="font-medium">Collection complete</span>
          </div>
          <div className="text-xs mt-1" style={{ color: C.textSec }}>
            {collectResult.collected} posts fetched · {collectResult.inserted} new · {collectResult.duplicates} duplicates skipped
          </div>
        </div>
      )}

      {/* Source cards */}
      {loading ? (
        <div className="flex justify-center py-10"><RefreshCw className="w-6 h-6 animate-spin" style={{ color: C.pink }} /></div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {collectors.map((c, i) => {
            const sourceData = sources.find(s => c.name.toLowerCase().includes(s.source) || s.label === c.name || (c.type === 'Reddit' && s.source === 'reddit' && s.label.includes(c.name.split('/')[1])))
            const count = sourceData?.count || 0
            return (
              <div key={i} className="rounded-xl p-5 transition" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl" style={{ backgroundColor: C.bg }}>
                      {c.icon}
                    </div>
                    <div>
                      <div className="font-semibold text-sm" style={{ color: C.text }}>{c.name}</div>
                      <div className="text-xs" style={{ color: C.textDim }}>{c.type}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.enabled ? C.emerald : C.textDim }} />
                    <span className="text-xs font-medium" style={{ color: c.enabled ? C.emerald : C.textDim }}>
                      {c.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
                <p className="text-xs mb-3" style={{ color: C.textSec }}>{c.desc}</p>
                <div className="flex items-center justify-between pt-3" style={{ borderTop: `1px solid ${C.border}` }}>
                  <div>
                    <div className="text-lg font-bold" style={{ color: C.text }}>{count}</div>
                    <div className="text-[11px]" style={{ color: C.textDim }}>collected</div>
                  </div>
                  {c.queries > 0 && (
                    <div className="text-right">
                      <div className="text-sm font-medium" style={{ color: C.textSec }}>{c.queries}</div>
                      <div className="text-[11px]" style={{ color: C.textDim }}>queries</div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* How it works */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-3" style={{ color: C.text }}>How Automated Collection Works</h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            { step: '1', title: 'GitHub Action triggers', desc: 'Cron schedule fires at 10:00 AM IST daily', icon: Calendar },
            { step: '2', title: 'Collects fresh posts', desc: 'Hits /api/collect — pulls new Reddit posts via public JSON API', icon: Radio },
            { step: '3', title: 'AI processes', desc: 'Hits /api/process — runs 13-field extraction on new reviews', icon: Sparkles },
          ].map((s, i) => {
            const Icon = s.icon
            return (
              <div key={i} className="flex gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.pinkGlow }}>
                  <Icon className="w-4 h-4" style={{ color: C.pink }} />
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: C.text }}>{s.step}. {s.title}</div>
                  <div className="text-xs mt-0.5" style={{ color: C.textSec }}>{s.desc}</div>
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
// REVIEWS
// ============================================================================
function ReviewsView() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    fetch('/api/reviews?limit=50').then(r => r.json()).then(json => {
      setReviews(json.reviews || []); setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? reviews
    : filter === 'metric' ? reviews.filter(r => r.metricRelevant)
    : reviews.filter(r => r.sentiment === filter)

  if (loading) return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  const filters = ['all', 'negative', 'positive', 'neutral', 'metric']

  return (
    <div className="max-w-5xl space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4" style={{ color: C.textDim }} />
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition"
            style={{
              backgroundColor: filter === f ? C.pink : C.card,
              color: filter === f ? '#fff' : C.textSec,
              border: `1px solid ${filter === f ? C.pink : C.border}`,
            }}>
            {f === 'all' ? 'All' : f === 'metric' ? 'Metric Relevant' : prettify(f)}
          </button>
        ))}
        <span className="text-xs ml-auto" style={{ color: C.textDim }}>{filtered.length} reviews</span>
      </div>
      <div className="space-y-3">
        {filtered.map(r => <ReviewCard key={r.id} review={r} />)}
      </div>
    </div>
  )
}

function ReviewCard({ review: r }: { review: Review }) {
  const [expanded, setExpanded] = useState(false)
  const sc = r.sentiment ? SENTIMENT_COLORS[r.sentiment] : C.textDim
  return (
    <div className="rounded-xl p-4 transition" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
      <div className="flex items-start gap-3">
        {r.rating && (
          <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold"
            style={{ backgroundColor: r.rating >= 4 ? 'rgba(16,185,129,0.1)' : r.rating <= 2 ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                     color: r.rating >= 4 ? C.emerald : r.rating <= 2 ? C.red : C.amber }}>
            {r.rating}★
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {r.sentiment && <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ backgroundColor: sc + '20', color: sc }}>{prettify(r.sentiment)}</span>}
            {r.category && <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ backgroundColor: C.border, color: C.textSec }}>{prettify(r.category)}</span>}
            {r.blockerType && r.blockerType !== 'none' && <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>{prettify(r.blockerType)}</span>}
            {r.metricRelevant && <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: C.emerald }}>Metric</span>}
            <span className="text-[11px] ml-auto" style={{ color: C.textDim }}>
              {SOURCE_LABELS[r.source] || r.source} · {new Date(r.reviewDate).toLocaleDateString()}
            </span>
          </div>
          {r.title && <div className="text-sm font-medium mb-0.5" style={{ color: C.text }}>{r.title}</div>}
          <p className="text-sm line-clamp-2" style={{ color: C.textSec }}>{r.reviewText}</p>
          {r.summary && (
            <div className="mt-2 text-xs rounded-lg px-3 py-1.5" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>
              <span className="font-medium">AI:</span> {r.summary}
            </div>
          )}
          {expanded && (
            <div className="mt-3 pt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs" style={{ borderTop: `1px solid ${C.border}` }}>
              {r.funnelStage && <Detail label="Funnel Stage" value={FUNNEL_LABELS[r.funnelStage] || prettify(r.funnelStage)} />}
              {r.userSegment && <Detail label="Segment" value={SEGMENT_LABELS[r.userSegment] || prettify(r.userSegment)} />}
              {r.intentType && <Detail label="Intent" value={prettify(r.intentType)} />}
              {r.priority && <Detail label="Priority" value={prettify(r.priority)} />}
              {r.workaround && <Detail label="Workaround" value={r.workaround} />}
              {r.opportunity && <Detail label="Opportunity" value={r.opportunity} />}
            </div>
          )}
          <button onClick={() => setExpanded(!expanded)} className="mt-2 text-xs font-medium" style={{ color: C.pink }}>
            {expanded ? 'Show less' : 'Show AI insights →'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// ASK AI
// ============================================================================
function AskAIView() {
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const suggestedQuestions = [
    "Why do users add items to wishlist but never buy them?",
    "What are the biggest blockers to wishlist conversion?",
    "How do occasion shoppers behave differently?",
    "What do users do outside the app before purchasing?",
  ]

  const ask = async (q: string) => {
    if (!q.trim() || loading) return
    setInput(''); setLoading(true)
    setMessages(prev => [...prev, { role: 'user', content: q }])
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q }) })
      const json = await res.json()
      if (json.success) setMessages(prev => [...prev, { role: 'assistant', content: json.answer, sources: json.sources }])
      else setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not process that.' }])
    } catch { setMessages(prev => [...prev, { role: 'assistant', content: 'An error occurred.' }]) }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4" style={{ backgroundColor: C.pink, boxShadow: `0 0 30px ${C.pinkGlow}` }}>
          <Sparkles className="w-7 h-7 text-white" />
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: C.text }}>What do you want to discover?</h2>
        <p className="text-sm max-w-lg mx-auto" style={{ color: C.textSec }}>
          Ask a question about user feedback on Myntra wishlists. Answers are grounded in real reviews with cited sources.
        </p>
      </div>

      {messages.length === 0 && (
        <div className="space-y-3 mb-6">
          {suggestedQuestions.map((q, i) => (
            <button key={i} onClick={() => ask(q)}
              className="w-full flex items-center gap-3 rounded-xl p-4 text-left transition group"
              style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = C.pink}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = C.border}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.pinkGlow }}>
                <Zap className="w-4 h-4" style={{ color: C.pink }} />
              </div>
              <span className="text-sm font-medium flex-1" style={{ color: C.textSec }}>{q}</span>
              <ArrowRight className="w-4 h-4 transition" style={{ color: C.textDim }} />
            </button>
          ))}
        </div>
      )}

      {messages.length > 0 && (
        <div className="space-y-4 mb-6">
          {messages.map((msg, i) => (
            <div key={i} className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              <div className="max-w-[85%] rounded-2xl px-4 py-3"
                style={{
                  backgroundColor: msg.role === 'user' ? C.pink : C.card,
                  color: msg.role === 'user' ? '#fff' : C.textSec,
                  border: msg.role === 'user' ? 'none' : `1px solid ${C.border}`,
                }}>
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${C.border}` }}>
                    <div className="text-xs font-semibold mb-2" style={{ color: C.textDim }}>Sources ({msg.sources.length})</div>
                    <div className="space-y-1.5">
                      {msg.sources.slice(0, 3).map((s: any, j: number) => (
                        <div key={j} className="text-xs rounded-lg p-2" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                          <div className="flex items-center gap-1.5 mb-1">
                            {s.sentiment && <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: (SENTIMENT_COLORS[s.sentiment] || C.textDim) + '20', color: SENTIMENT_COLORS[s.sentiment] || C.textDim }}>{s.sentiment}</span>}
                            {s.blockerType && <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>{prettify(s.blockerType)}</span>}
                            <span style={{ color: C.textDim }}>{s.sourceLabel}</span>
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

      <div className="sticky bottom-4">
        <div className="rounded-xl flex items-center gap-2 p-2" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <input type="text" value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ask(input)} placeholder="Ask a custom question..."
            className="flex-1 px-3 py-2 text-sm bg-transparent outline-none" style={{ color: C.text }} />
          <button onClick={() => ask(input)} disabled={!input.trim() || loading}
            className="px-4 py-2 rounded-lg text-white text-sm font-medium transition disabled:opacity-50 flex items-center gap-1.5"
            style={{ backgroundColor: C.pink }}>
            <Sparkles className="w-4 h-4" /> Ask AI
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
// SEGMENTS
// ============================================================================
function SegmentsView({ data }: { data: InsightsData | null }) {
  if (!data) return null
  const segmentData = Object.entries(data.segmentBreakdown).map(([k, v]) => ({ segment: SEGMENT_LABELS[k] || prettify(k), key: k, count: v })).sort((a, b) => b.count - a.count)
  const blockerData = Object.entries(data.blockerBreakdown).filter(([k]) => k !== 'none').map(([k, v]) => ({ blocker: prettify(k), count: v })).sort((a, b) => b.count - a.count)

  return (
    <div className="max-w-6xl space-y-6">
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Feedback by User Segment</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>How behaviors differ across user segments</p>
        <div className="grid grid-cols-3 gap-4">
          {segmentData.map((s, i) => (
            <div key={s.key} className="rounded-xl p-4 transition" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
              <div className="flex items-center justify-between mb-2">
                <Users className="w-5 h-5" style={{ color: C.textDim }} />
                <span className="text-2xl font-bold" style={{ color: C.text }}>{s.count}</span>
              </div>
              <div className="text-sm font-medium" style={{ color: C.textSec }}>{s.segment}</div>
              <div className="text-xs mt-0.5" style={{ color: C.textDim }}>{Math.round((s.count / data.overview.completed) * 100)}% of reviews</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Blocker Type Distribution</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>What prevents wishlisted items from being purchased</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={blockerData} layout="vertical" margin={{ left: 20, right: 30, top: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={C.border} />
            <XAxis type="number" tick={{ fontSize: 12, fill: C.textDim }} />
            <YAxis type="category" dataKey="blocker" width={140} tick={{ fontSize: 11, fill: C.textSec }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: C.cardHover }} />
            <Bar dataKey="count" fill={C.pink} radius={[0, 4, 4, 0]} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="p-5" style={{ borderBottom: `1px solid ${C.border}` }}>
          <h3 className="font-bold" style={{ color: C.text }}>Intent Type Breakdown</h3>
          <p className="text-sm mt-0.5" style={{ color: C.textDim }}>Wishlist as genuine intent vs bookmarking</p>
        </div>
        <div className="p-5 space-y-3">
          {Object.entries(data.intentBreakdown).map(([k, v]) => {
            const pct = Math.round((v / data.overview.completed) * 100)
            const isBookmark = k.includes('aspirational') || k.includes('bookmark')
            return (
              <div key={k} className="flex items-center gap-4">
                <div className="w-40 text-sm" style={{ color: C.textSec }}>{prettify(k)}</div>
                <div className="flex-1 h-6 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
                  <div className="h-full rounded-full flex items-center justify-end pr-2"
                    style={{ width: `${pct}%`, backgroundColor: isBookmark ? C.amber : C.emerald }}>
                    <span className="text-xs font-medium text-white">{v}</span>
                  </div>
                </div>
                <div className="w-10 text-right text-xs" style={{ color: C.textDim }}>{pct}%</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Shared components
// ============================================================================
const tooltipStyle = {
  backgroundColor: C.card,
  border: `1px solid ${C.borderActive}`,
  borderRadius: '12px',
  fontSize: '13px',
  color: C.text,
}

function StatCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: any; sub: string; color: string }) {
  const colorMap: Record<string, { bg: string; text: string }> = {
    pink: { bg: C.pinkGlow, text: C.pink },
    emerald: { bg: 'rgba(16,185,129,0.1)', text: C.emerald },
    blue: { bg: 'rgba(59,130,246,0.1)', text: C.blue },
    amber: { bg: 'rgba(245,158,11,0.1)', text: C.amber },
  }
  const c = colorMap[color] || colorMap.pink
  return (
    <div className="rounded-xl p-5 transition" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
      <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: c.bg }}>
        <Icon className="w-5 h-5" style={{ color: c.text }} />
      </div>
      <div className="text-2xl font-bold" style={{ color: C.text }}>{value}</div>
      <div className="text-sm font-medium mt-0.5" style={{ color: C.textSec }}>{label}</div>
      <div className="text-xs mt-1" style={{ color: C.textDim }}>{sub}</div>
    </div>
  )
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
      <h3 className="font-bold text-sm" style={{ color: C.text }}>{title}</h3>
      {subtitle && <p className="text-xs mb-4" style={{ color: C.textDim }}>{subtitle}</p>}
      <div className="mt-3">{children}</div>
    </div>
  )
}

function ScoreTile({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="rounded-lg p-3 text-center" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
      <div className="text-xs mb-1" style={{ color: C.textDim }}>{label}</div>
      <div className="text-lg font-bold" style={{ color: C.text }}>{Math.round(value * 10) / 10}<span className="text-xs" style={{ color: C.textDim }}>/{max}</span></div>
      <div className="w-full h-1.5 rounded-full overflow-hidden mt-2" style={{ backgroundColor: C.border }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: C.pink }} />
      </div>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ color: C.textDim }}>{label}</div>
      <div className="font-medium" style={{ color: C.textSec }}>{value}</div>
    </div>
  )
}
