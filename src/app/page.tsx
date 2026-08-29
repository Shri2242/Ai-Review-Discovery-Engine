'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard, Target, MessageSquare, Users, Sparkles,
  Zap, TrendingUp, AlertTriangle, Lightbulb, Search,
  ArrowRight, RefreshCw, ExternalLink, ChevronRight,
  CheckCircle2, Clock, Database, Filter
} from 'lucide-react'
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ScatterChart, Scatter, ZAxis, ReferenceArea
} from 'recharts'

// ============================================================================
// Types
// ============================================================================
interface Overview {
  total: number
  completed: number
  pending: number
  metricRelevantCount: number
}
interface Opportunity {
  blockerType: string
  label: string
  category: string
  reviewCount: number
  frequency: number
  funnelSpecificity: number
  crossSource: number
  metricRelevance: number
  compositeScore: number
  solvability: number
  impact: number
  topSegment: { segment: string; count: number; pct: number } | null
  verbatims: { text: string; source: string; sourceLabel: string; id: string }[]
  funnelStages: [string, number][]
}
interface InsightsData {
  overview: Overview
  opportunities: Opportunity[]
  sentimentBreakdown: Record<string, number>
  categoryBreakdown: Record<string, number>
  segmentBreakdown: Record<string, number>
  funnelBreakdown: Record<string, number>
  blockerBreakdown: Record<string, number>
  intentBreakdown: Record<string, number>
  sourceBreakdown: Record<string, number>
}
interface Review {
  id: string
  reviewText: string
  title: string | null
  rating: number | null
  source: string
  sourceLabel: string
  authorName: string | null
  reviewDate: string
  sentiment: string | null
  sentimentConfidence: number | null
  category: string | null
  priority: string | null
  summary: string | null
  funnelStage: string | null
  userSegment: string | null
  intentType: string | null
  blockerType: string | null
  workaround: string | null
  opportunity: string | null
  keyPhrases: string | null
  metricRelevant: boolean
}
interface ChatMsg {
  id?: string
  role: string
  content: string
  sources?: any[]
}

// ============================================================================
// Constants & helpers
// ============================================================================
const COLORS = {
  pink: '#FF3E6C',
  pinkLight: '#FFE4EC',
  pinkDark: '#E91E63',
  emerald: '#10B981',
  amber: '#F59E0B',
  red: '#EF4444',
  gray: '#6B7280',
  blue: '#3B82F6',
  purple: '#8B5CF6',
}

const SENTIMENT_COLORS: Record<string, string> = {
  positive: COLORS.emerald,
  negative: COLORS.red,
  neutral: COLORS.gray,
  mixed: COLORS.amber,
}

const CATEGORY_COLORS = [
  COLORS.pink, COLORS.blue, COLORS.amber, COLORS.emerald,
  COLORS.purple, COLORS.red, COLORS.gray, COLORS.pinkDark,
]

const SOURCE_LABELS: Record<string, string> = {
  app_store: 'App Store',
  google_play: 'Google Play',
  reddit: 'Reddit',
  youtube: 'YouTube',
  quora: 'Quora',
  trustpilot: 'Trustpilot',
}

const SEGMENT_LABELS: Record<string, string> = {
  occasion_shopper: 'Occasion Shopper',
  casual_browser: 'Casual Browser',
  trend_driven: 'Trend Driven',
  bargain_hunter: 'Bargain Hunter',
  premium_seeker: 'Premium Seeker',
  gift_buyer: 'Gift Buyer',
}

const FUNNEL_LABELS: Record<string, string> = {
  discovery: 'Discovery',
  consideration: 'Consideration',
  wishlist_add: 'Wishlist Add',
  wishlist_revisit: 'Wishlist Revisit',
  decision: 'Decision',
  checkout: 'Checkout',
  post_purchase: 'Post-Purchase',
}

function prettify(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

// ============================================================================
// Main Component
// ============================================================================
type View = 'dashboard' | 'opportunities' | 'reviews' | 'askai' | 'segments'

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
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchInsights()
  }, [fetchInsights])

  const handleProcess = async () => {
    setProcessing(true)
    try {
      await fetch('/api/process', { method: 'POST' })
      await fetchInsights()
    } catch (e) {
      console.error(e)
    } finally {
      setProcessing(false)
    }
  }

  const navItems: { id: View; label: string; icon: any; desc: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Overview & trends' },
    { id: 'opportunities', label: 'Opportunities', icon: Target, desc: 'Ranked & compared' },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare, desc: 'Explore feedback' },
    { id: 'askai', label: 'Ask AI', icon: Sparkles, desc: 'Chat with data' },
    { id: 'segments', label: 'Segments', icon: Users, desc: 'User behavior cuts' },
  ]

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-screen z-20">
        {/* Logo */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-bold text-gray-900 text-sm leading-tight">Discovery Engine</div>
              <div className="text-[11px] text-gray-500 leading-tight">Myntra Wishlist Study</div>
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
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition text-left ${
                  active
                    ? 'bg-pink-50 text-pink-700 border border-pink-200'
                    : 'text-gray-600 hover:bg-gray-50 border border-transparent'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-pink-600' : 'text-gray-400'}`} />
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium leading-tight ${active ? 'text-pink-700' : 'text-gray-700'}`}>
                    {item.label}
                  </div>
                  <div className="text-[11px] text-gray-400 leading-tight mt-0.5">{item.desc}</div>
                </div>
                {active && <ChevronRight className="w-4 h-4 text-pink-400" />}
              </button>
            )
          })}
        </nav>

        {/* Process button */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleProcess}
            disabled={processing}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-pink-600 text-white text-sm font-medium hover:bg-pink-700 disabled:opacity-60 transition shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${processing ? 'animate-spin' : ''}`} />
            {processing ? 'Processing...' : 'Run AI Pipeline'}
          </button>
          {data?.overview && (
            <div className="mt-2 text-center text-[11px] text-gray-400">
              {data.overview.completed}/{data.overview.total} reviews analyzed
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-gray-900 capitalize">
                {navItems.find(n => n.id === view)?.label}
              </h1>
              <p className="text-sm text-gray-500">
                {view === 'dashboard' && 'Overview of feedback analysis and key metrics'}
                {view === 'opportunities' && 'Ranked opportunity areas — beyond sentiment analysis'}
                {view === 'reviews' && 'Explore individual reviews with AI-extracted insights'}
                {view === 'askai' && 'Ask questions about the feedback — powered by RAG'}
                {view === 'segments' && 'How behaviors differ across user segments'}
              </p>
            </div>
            {data?.overview && (
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Database className="w-4 h-4" />
                  <span>{data.overview.total} reviews</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{data.overview.completed} analyzed</span>
                </div>
                {data.overview.pending > 0 && (
                  <div className="flex items-center gap-1.5 text-amber-600">
                    <Clock className="w-4 h-4" />
                    <span>{data.overview.pending} pending</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* View content */}
        <div className="flex-1 p-8 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="w-8 h-8 text-pink-500 animate-spin" />
            </div>
          ) : (
            <>
              {view === 'dashboard' && <DashboardView data={data} />}
              {view === 'opportunities' && <OpportunitiesView data={data} />}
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
// Dashboard View
// ============================================================================
function DashboardView({ data }: { data: InsightsData | null }) {
  if (!data) return null

  const sentimentData = Object.entries(data.sentimentBreakdown).map(([name, value]) => ({ name: prettify(name), value }))
  const categoryData = Object.entries(data.categoryBreakdown)
    .map(([name, value]) => ({ name: prettify(name), value }))
    .sort((a, b) => b.value - a.value)
  const sourceData = Object.entries(data.sourceBreakdown).map(([name, value]) => ({
    name: SOURCE_LABELS[name] || prettify(name),
    value,
  }))
  const funnelData = Object.entries(data.funnelBreakdown).map(([name, value]) => ({
    name: FUNNEL_LABELS[name] || prettify(name),
    value,
  }))
  const intentData = Object.entries(data.intentBreakdown).map(([name, value]) => ({
    name: prettify(name),
    value,
  }))

  const topOpp = data.opportunities[0]
  const negCount = data.sentimentBreakdown.negative || 0
  const posCount = data.sentimentBreakdown.positive || 0

  return (
    <div className="space-y-6 max-w-6xl">
      {/* KPI cards */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          icon={MessageSquare}
          label="Reviews Analyzed"
          value={data.overview.completed}
          sub={`${data.overview.total} total collected`}
          color="pink"
        />
        <StatCard
          icon={Target}
          label="Opportunities Found"
          value={data.opportunities.length}
          sub={topOpp ? `Top: ${topOpp.label}` : '—'}
          color="emerald"
        />
        <StatCard
          icon={TrendingUp}
          label="Positive Sentiment"
          value={posCount}
          sub={`${Math.round((posCount / data.overview.completed) * 100)}% of reviews`}
          color="blue"
        />
        <StatCard
          icon={AlertTriangle}
          label="Negative Feedback"
          value={negCount}
          sub={`${Math.round((negCount / data.overview.completed) * 100)}% of reviews`}
          color="amber"
        />
      </div>

      {/* Top opportunity callout */}
      {topOpp && (
        <div className="bg-gradient-to-r from-pink-500 to-rose-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-5 h-5" />
                <span className="text-sm font-medium opacity-90">Top Opportunity — Composite Score {topOpp.compositeScore}/100</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">{topOpp.label}</h2>
              <p className="text-sm opacity-90 mb-3 max-w-2xl">
                {topOpp.reviewCount} reviews · {topOpp.crossSource} sources · {topOpp.topSegment?.pct}% from {SEGMENT_LABELS[topOpp.topSegment?.segment || ''] || prettify(topOpp.topSegment?.segment || '')}
              </p>
              {topOpp.verbatims[0] && (
                <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 max-w-2xl">
                  <p className="text-sm italic">"{topOpp.verbatims[0].text}"</p>
                  <p className="text-xs opacity-70 mt-1">— {topOpp.verbatims[0].sourceLabel}</p>
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">{topOpp.compositeScore}</div>
              <div className="text-xs opacity-80">/ 100</div>
            </div>
          </div>
        </div>
      )}

      {/* Charts grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Category breakdown */}
        <ChartCard title="Feedback by Category" subtitle="What users are talking about">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={categoryData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 12, fill: '#6B7280' }} />
              <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12, fill: '#374151' }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #eee', fontSize: 13 }}
                cursor={{ fill: '#f9f9f9' }}
              />
              <Bar dataKey="value" fill={COLORS.pink} radius={[0, 6, 6, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Sentiment distribution */}
        <ChartCard title="Sentiment Distribution" subtitle="Overall tone of feedback">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={sentimentData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={3}
                dataKey="value"
              >
                {sentimentData.map((entry, i) => (
                  <Cell key={i} fill={SENTIMENT_COLORS[entry.name.toLowerCase()] || COLORS.gray} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #eee', fontSize: 13 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            {sentimentData.map((s, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: SENTIMENT_COLORS[s.name.toLowerCase()] || COLORS.gray }} />
                {s.name} ({s.value})
              </div>
            ))}
          </div>
        </ChartCard>

        {/* Funnel stage */}
        <ChartCard title="Funnel Stage Distribution" subtitle="Where friction lives in the journey">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={funnelData} margin={{ left: 0, right: 20, top: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} angle={-20} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #eee', fontSize: 13 }}
                cursor={{ fill: '#f9f9f9' }}
              />
              <Bar dataKey="value" fill={COLORS.blue} radius={[6, 6, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Source breakdown */}
        <ChartCard title="Reviews by Source" subtitle="Where feedback comes from">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={sourceData}
                cx="50%"
                cy="50%"
                outerRadius={95}
                dataKey="value"
                label={({ name, percent }: any) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                labelLine={false}
                style={{ fontSize: 11 }}
              >
                {sourceData.map((_, i) => (
                  <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #eee', fontSize: 13 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Intent type row */}
      <ChartCard title="Wishlist Intent Type" subtitle="Genuine purchase intent vs bookmarking">
        <div className="flex gap-3 mt-2">
          {intentData.map((item, i) => {
            const pct = Math.round((item.value / data.overview.completed) * 100)
            const isBookmark = item.name.toLowerCase().includes('aspirational') || item.name.toLowerCase().includes('bookmark')
            return (
              <div
                key={i}
                className={`flex-1 rounded-xl p-4 border ${
                  isBookmark ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <div className="text-2xl font-bold text-gray-900">{item.value}</div>
                <div className="text-xs text-gray-600 mt-0.5">{item.name}</div>
                <div className={`text-xs font-medium mt-1 ${isBookmark ? 'text-amber-700' : 'text-emerald-700'}`}>{pct}%</div>
              </div>
            )
          })}
        </div>
      </ChartCard>
    </div>
  )
}

// ============================================================================
// Opportunities View (THE differentiator — goes beyond sentiment)
// ============================================================================
function OpportunitiesView({ data }: { data: InsightsData | null }) {
  const [selected, setSelected] = useState<Opportunity | null>(null)

  if (!data || data.opportunities.length === 0) {
    return <div className="text-center py-20 text-gray-500">No opportunities yet. Run the AI pipeline to generate insights.</div>
  }

  // Data for 2x2 matrix
  const matrixData = data.opportunities.map(o => ({
    name: o.label,
    x: o.solvability, // 1-10
    y: o.impact, // 0-100
    z: o.reviewCount,
    blocker: o.blockerType,
  }))

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Intro banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-5 h-5 text-pink-600" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 mb-1">Beyond Sentiment — Opportunity Ranking</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Each opportunity is scored on a composite of <strong>frequency</strong>, <strong>funnel specificity</strong>,
              <strong> cross-source corroboration</strong>, and <strong>metric relevance</strong> — then plotted by
              impact vs. solvability without monetary incentives. This is what enables comparison and prioritization.
            </p>
          </div>
        </div>
      </div>

      {/* 2x2 Impact vs Solvability Matrix */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="font-bold text-gray-900 mb-1">Impact × Solvability Matrix</h3>
        <p className="text-sm text-gray-500 mb-4">Top-right quadrant = pursue first (high impact, solvable without money)</p>
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart margin={{ left: 0, right: 30, top: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              type="number"
              dataKey="x"
              name="Solvability"
              domain={[0, 10]}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              label={{ value: 'Solvability Without Money →', position: 'insideBottom', offset: -10, style: { fontSize: 12, fill: '#6B7280' } }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name="Impact"
              domain={[0, 100]}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              label={{ value: 'Composite Impact Score →', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#6B7280' } }}
            />
            <ZAxis type="number" dataKey="z" range={[60, 400]} name="Reviews" />
            <ReferenceArea x1={5} y1={50} x2={10} y2={100} fill={COLORS.pink} fillOpacity={0.06} />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: '1px solid #eee', fontSize: 13 }}
              formatter={(value: any, name: string) => {
                if (name === 'Solvability') return [`${value}/10`, name]
                if (name === 'Impact') return [`${value}/100`, name]
                if (name === 'Reviews') return [value, name]
                return [value, name]
              }}
              labelFormatter={() => ''}
              content={({ active, payload }: any) => {
                if (!active || !payload?.length) return null
                const d = payload[0].payload
                return (
                  <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg text-sm">
                    <div className="font-bold text-gray-900 mb-1">{d.name}</div>
                    <div className="text-gray-600">Impact: {d.y}/100 · Solvability: {d.x}/10</div>
                    <div className="text-gray-500 text-xs mt-1">{d.z} reviews</div>
                  </div>
                )
              }}
            />
            <Scatter data={matrixData} fill={COLORS.pink}>
              {matrixData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.x >= 5 && entry.y >= 50 ? COLORS.pink : entry.y >= 50 ? COLORS.amber : COLORS.gray}
                  fillOpacity={0.75}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-4 mt-2 text-xs text-gray-500">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.pink }} /> Pursue</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.amber }} /> Hard but worthy</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS.gray }} /> Deprioritize</span>
        </div>
      </div>

      {/* Ranked table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Ranked Opportunity Shortlist</h3>
          <p className="text-sm text-gray-500 mt-0.5">{data.opportunities.length} opportunities identified and scored</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left">
                <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Rank</th>
                <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Opportunity</th>
                <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Reviews</th>
                <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Funnel Spec.</th>
                <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Sources</th>
                <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Top Segment</th>
                <th className="px-5 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">Score</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {data.opportunities.map((opp, i) => (
                <tr
                  key={opp.blockerType}
                  onClick={() => setSelected(opp)}
                  className={`border-t border-gray-100 cursor-pointer transition hover:bg-pink-50/50 ${
                    selected?.blockerType === opp.blockerType ? 'bg-pink-50' : ''
                  }`}
                >
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                      i === 0 ? 'bg-pink-600 text-white' : i < 3 ? 'bg-pink-100 text-pink-700' : 'bg-gray-100 text-gray-600'
                    }`}>{i + 1}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-medium text-gray-900">{opp.label}</div>
                    <div className="text-xs text-gray-400">{prettify(opp.category)}</div>
                  </td>
                  <td className="px-5 py-4 text-gray-700">{opp.reviewCount}</td>
                  <td className="px-5 py-4">
                    <span className="text-gray-700">{opp.funnelSpecificity}%</span>
                  </td>
                  <td className="px-5 py-4 text-gray-700">{opp.crossSource}</td>
                  <td className="px-5 py-4">
                    {opp.topSegment && (
                      <span className="text-xs text-gray-600">
                        {SEGMENT_LABELS[opp.topSegment.segment] || prettify(opp.topSegment.segment)}
                        <span className="text-gray-400 ml-1">({opp.topSegment.pct}%)</span>
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${opp.compositeScore}%`,
                            backgroundColor: i === 0 ? COLORS.pink : i < 3 ? COLORS.pinkDark : COLORS.gray,
                          }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-gray-700">{opp.compositeScore}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="bg-white rounded-2xl border border-pink-200 p-6 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-pink-100 text-pink-700">
                  Composite Score: {selected.compositeScore}/100
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                  Solvability: {selected.solvability}/10
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900">{selected.label}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {selected.reviewCount} reviews · {selected.crossSource} sources · {selected.funnelSpecificity}% funnel-specific
              </p>
            </div>
            <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>

          {/* Score breakdown */}
          <div className="grid grid-cols-4 gap-3 mb-5">
            <ScoreTile label="Frequency" value={selected.frequency} max={30} />
            <ScoreTile label="Funnel Specificity" value={selected.funnelSpecificity} max={30} />
            <ScoreTile label="Cross-Source" value={selected.crossSource * 5} max={20} />
            <ScoreTile label="Metric Relevance" value={selected.metricRelevance / 5} max={20} />
          </div>

          {/* Verbatims */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4" /> Evidence ({selected.verbatims.length} verbatims)
            </h4>
            <div className="space-y-3">
              {selected.verbatims.map((v, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <p className="text-sm text-gray-700 italic">"{v.text}"</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                    <span className="px-2 py-0.5 rounded-full bg-white border border-gray-200">{v.sourceLabel}</span>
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
// Reviews Explorer
// ============================================================================
function ReviewsView() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    fetch('/api/reviews?limit=50')
      .then(r => r.json())
      .then(json => {
        setReviews(json.reviews || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = filter === 'all'
    ? reviews
    : filter === 'metric'
    ? reviews.filter(r => r.metricRelevant)
    : reviews.filter(r => r.sentiment === filter)

  if (loading) {
    return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 text-pink-500 animate-spin" /></div>
  }

  const filters = ['all', 'negative', 'positive', 'neutral', 'metric']

  return (
    <div className="max-w-5xl space-y-4">
      {/* Filter bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-gray-400" />
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
              filter === f
                ? 'bg-pink-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            {f === 'all' ? 'All' : f === 'metric' ? 'Metric Relevant' : prettify(f)}
          </button>
        ))}
        <span className="text-xs text-gray-400 ml-auto">{filtered.length} reviews</span>
      </div>

      {/* Review cards */}
      <div className="space-y-3">
        {filtered.map(r => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </div>
    </div>
  )
}

function ReviewCard({ review: r }: { review: Review }) {
  const [expanded, setExpanded] = useState(false)

  const sentimentColor = r.sentiment ? SENTIMENT_COLORS[r.sentiment] : COLORS.gray

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 transition">
      <div className="flex items-start gap-3">
        {/* Rating */}
        {r.rating && (
          <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${
            r.rating >= 4 ? 'bg-emerald-50 text-emerald-700' : r.rating <= 2 ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
          }`}>
            {r.rating}★
          </div>
        )}

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {r.sentiment && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ backgroundColor: sentimentColor + '20', color: sentimentColor }}>
                {prettify(r.sentiment)}
              </span>
            )}
            {r.category && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-600">
                {prettify(r.category)}
              </span>
            )}
            {r.blockerType && r.blockerType !== 'none' && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-pink-50 text-pink-700">
                {prettify(r.blockerType)}
              </span>
            )}
            {r.metricRelevant && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                Metric Relevant
              </span>
            )}
            <span className="text-[11px] text-gray-400 ml-auto">
              {SOURCE_LABELS[r.source] || r.source} · {new Date(r.reviewDate).toLocaleDateString()}
            </span>
          </div>

          {/* Text */}
          {r.title && <div className="text-sm font-medium text-gray-900 mb-0.5">{r.title}</div>}
          <p className="text-sm text-gray-700 line-clamp-2">{r.reviewText}</p>

          {/* AI summary */}
          {r.summary && (
            <div className="mt-2 text-xs text-pink-700 bg-pink-50/50 rounded-lg px-3 py-1.5">
              <span className="font-medium">AI:</span> {r.summary}
            </div>
          )}

          {/* Expandable detail */}
          {expanded && (
            <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {r.funnelStage && <Detail label="Funnel Stage" value={FUNNEL_LABELS[r.funnelStage] || prettify(r.funnelStage)} />}
              {r.userSegment && <Detail label="Segment" value={SEGMENT_LABELS[r.userSegment] || prettify(r.userSegment)} />}
              {r.intentType && <Detail label="Intent" value={prettify(r.intentType)} />}
              {r.priority && <Detail label="Priority" value={prettify(r.priority)} />}
              {r.workaround && <Detail label="Workaround" value={r.workaround} />}
              {r.opportunity && <Detail label="Opportunity" value={r.opportunity} />}
            </div>
          )}

          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-2 text-xs text-pink-600 font-medium hover:text-pink-700"
          >
            {expanded ? 'Show less' : 'Show AI insights →'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// Ask AI View (matches the screenshot aesthetic)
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
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I could not process that question.' }])
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'An error occurred. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 mb-4 shadow-lg">
          <Sparkles className="w-7 h-7 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">What do you want to discover?</h2>
        <p className="text-sm text-gray-500 max-w-lg mx-auto">
          Ask a question about user feedback on Myntra wishlists. Answers are grounded in real reviews with cited sources.
        </p>
      </div>

      {/* Suggested questions (only when empty) */}
      {messages.length === 0 && (
        <div className="space-y-3 mb-6">
          {suggestedQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => ask(q)}
              className="w-full flex items-center gap-3 bg-white rounded-2xl border border-gray-200 p-4 text-left hover:border-pink-300 hover:shadow-sm transition group"
            >
              <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center flex-shrink-0">
                <Zap className="w-4 h-4 text-pink-600" />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 flex-1">{q}</span>
              <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-pink-500 transition" />
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      {messages.length > 0 && (
        <div className="space-y-4 mb-6">
          {messages.map((msg, i) => (
            <div key={i} className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-pink-600 text-white rounded-br-md'
                  : 'bg-white border border-gray-200 text-gray-700 rounded-bl-md'
              }`}>
                <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="text-xs font-semibold text-gray-500 mb-2">Sources ({msg.sources.length})</div>
                    <div className="space-y-1.5">
                      {msg.sources.slice(0, 3).map((s: any, j: number) => (
                        <div key={j} className="text-xs bg-gray-50 rounded-lg p-2 border border-gray-100">
                          <div className="flex items-center gap-1.5 mb-1">
                            {s.sentiment && (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: (SENTIMENT_COLORS[s.sentiment] || COLORS.gray) + '20', color: SENTIMENT_COLORS[s.sentiment] || COLORS.gray }}>
                                {s.sentiment}
                              </span>
                            )}
                            {s.blockerType && (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-pink-50 text-pink-700">
                                {prettify(s.blockerType)}
                              </span>
                            )}
                            <span className="text-gray-400">{s.sourceLabel}</span>
                          </div>
                          <p className="text-gray-600 italic">"{s.text}"</p>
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
              <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-pink-300 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-pink-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-pink-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Input bar */}
      <div className="sticky bottom-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex items-center gap-2 p-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && ask(input)}
            placeholder="Ask a custom question..."
            className="flex-1 px-3 py-2 text-sm text-gray-700 bg-transparent outline-none"
          />
          <button
            onClick={() => ask(input)}
            disabled={!input.trim() || loading}
            className="px-4 py-2 rounded-xl bg-pink-600 text-white text-sm font-medium hover:bg-pink-700 disabled:opacity-50 transition flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Ask AI
          </button>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
          AI-generated responses may contain inaccuracies. Answers are grounded in {`{N}`} processed reviews.
        </p>
      </div>
    </div>
  )
}

// ============================================================================
// Segments View
// ============================================================================
function SegmentsView({ data }: { data: InsightsData | null }) {
  if (!data) return null

  const segmentData = Object.entries(data.segmentBreakdown)
    .map(([k, v]) => ({ segment: SEGMENT_LABELS[k] || prettify(k), key: k, count: v }))
    .sort((a, b) => b.count - a.count)

  const blockerBySegment: Record<string, Record<string, number>> = {}
  // We don't have the raw reviews here, so let's build from blockerBreakdown + segmentBreakdown
  // For a real cross-tab we'd need the API to return it. For now, show segment breakdown + blocker breakdown side by side.

  const blockerData = Object.entries(data.blockerBreakdown)
    .filter(([k]) => k !== 'none')
    .map(([k, v]) => ({ blocker: prettify(k), count: v }))
    .sort((a, b) => b.count - a.count)

  return (
    <div className="max-w-6xl space-y-6">
      {/* Segment breakdown */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="font-bold text-gray-900 mb-1">Feedback by User Segment</h3>
        <p className="text-sm text-gray-500 mb-4">How behaviors differ across user segments</p>
        <div className="grid grid-cols-3 gap-4">
          {segmentData.map((s, i) => (
            <div key={s.key} className="rounded-xl border border-gray-200 p-4 hover:border-pink-200 transition">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-5 h-5 text-gray-400" />
                <span className="text-2xl font-bold text-gray-900">{s.count}</span>
              </div>
              <div className="text-sm font-medium text-gray-700">{s.segment}</div>
              <div className="text-xs text-gray-400 mt-0.5">
                {Math.round((s.count / data.overview.completed) * 100)}% of reviews
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Blocker breakdown */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="font-bold text-gray-900 mb-1">Blocker Type Distribution</h3>
        <p className="text-sm text-gray-500 mb-4">What prevents wishlisted items from being purchased</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={blockerData} layout="vertical" margin={{ left: 20, right: 30, top: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
            <XAxis type="number" tick={{ fontSize: 12, fill: '#6B7280' }} />
            <YAxis type="category" dataKey="blocker" width={140} tick={{ fontSize: 11, fill: '#374151' }} />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: '1px solid #eee', fontSize: 13 }}
              cursor={{ fill: '#f9f9f9' }}
            />
            <Bar dataKey="count" fill={COLORS.pink} radius={[0, 6, 6, 0]} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Funnel × Segment table */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Intent Type Breakdown</h3>
          <p className="text-sm text-gray-500 mt-0.5">Wishlist as genuine intent vs bookmarking</p>
        </div>
        <div className="p-5 space-y-3">
          {Object.entries(data.intentBreakdown).map(([k, v]) => {
            const pct = Math.round((v / data.overview.completed) * 100)
            const isBookmark = k.includes('aspirational') || k.includes('bookmark')
            return (
              <div key={k} className="flex items-center gap-4">
                <div className="w-40 text-sm text-gray-700">{prettify(k)}</div>
                <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full flex items-center justify-end pr-2"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isBookmark ? COLORS.amber : COLORS.emerald,
                    }}
                  >
                    <span className="text-xs font-medium text-white">{v}</span>
                  </div>
                </div>
                <div className="w-10 text-right text-xs text-gray-500">{pct}%</div>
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
function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: any; label: string; value: number; sub: string; color: string
}) {
  const colorMap: Record<string, { bg: string; text: string }> = {
    pink: { bg: 'bg-pink-50', text: 'text-pink-600' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600' },
  }
  const c = colorMap[color] || colorMap.pink
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-sm transition">
      <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${c.text}`} />
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm font-medium text-gray-700 mt-0.5">{label}</div>
      <div className="text-xs text-gray-400 mt-1">{sub}</div>
    </div>
  )
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <h3 className="font-bold text-gray-900 text-sm">{title}</h3>
      {subtitle && <p className="text-xs text-gray-400 mb-4">{subtitle}</p>}
      <div className="mt-3">{children}</div>
    </div>
  )
}

function ScoreTile({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.round((value / max) * 100)
  return (
    <div className="rounded-xl border border-gray-200 p-3 text-center">
      <div className="text-xs text-gray-400 mb-1">{label}</div>
      <div className="text-lg font-bold text-gray-900">{Math.round(value * 10) / 10}<span className="text-xs text-gray-400">/{max}</span></div>
      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-2">
        <div className="h-full bg-pink-500 rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-gray-400">{label}</div>
      <div className="text-gray-700 font-medium">{value}</div>
    </div>
  )
}
