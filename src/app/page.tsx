'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Target, MessageSquare, Users, Sparkles,
  Zap, TrendingUp, AlertTriangle, Lightbulb, Search,
  ArrowRight, RefreshCw, ExternalLink, ChevronRight,
  CheckCircle2, Clock, Database, Filter, Plus, Play,
  Radio, Github, Calendar, Activity, FileText, Copy,
  TrendingDown, Minus, Share2, Download, Hash, FileDown,
  GitCompare, X, BookOpen, HelpCircle, Keyboard, GitBranch,
  Workflow, Code, Calculator, Store, Quote, Filter as FilterIcon,
  ClipboardList, Gauge, ShieldAlert, UserSearch, Rocket, Presentation
} from 'lucide-react'
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, ReferenceArea,
  AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, LineChart, Line, Legend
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
type View = 'dashboard' | 'opportunities' | 'insights' | 'sources' | 'reviews' | 'askai' | 'segments' | 'competitors' | 'verbatims' | 'reports' | 'methodology' | 'problem' | 'metrics' | 'risks' | 'research' | 'mvp' | 'deck'

export default function Home() {
  const [view, setView] = useState<View>('dashboard')
  const [data, setData] = useState<InsightsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [showHelp, setShowHelp] = useState(false)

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
    { id: 'insights', label: 'Insights', icon: FileText, desc: 'Executive summary' },
    { id: 'sources', label: 'Sources', icon: Radio, desc: 'Data collectors' },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare, desc: 'Explore feedback' },
    { id: 'askai', label: 'Ask AI', icon: Sparkles, desc: 'Chat with data' },
    { id: 'segments', label: 'Segments', icon: Users, desc: 'User behavior cuts' },
    { id: 'competitors', label: 'Competitors', icon: Store, desc: 'Outside app behavior' },
    { id: 'verbatims', label: 'Verbatims', icon: Quote, desc: 'Quote library' },
    { id: 'problem', label: 'Problem (P4)', icon: ClipboardList, desc: 'Problem definition' },
    { id: 'research', label: 'Research (P3)', icon: UserSearch, desc: 'Interview guide' },
    { id: 'mvp', label: 'MVP (P5)', icon: Rocket, desc: 'Solution concept' },
    { id: 'metrics', label: 'Metrics (P6)', icon: Gauge, desc: 'Success metrics' },
    { id: 'risks', label: 'Risks (P7)', icon: ShieldAlert, desc: 'Risks & mitigation' },
    { id: 'deck', label: 'Deck Builder', icon: Presentation, desc: '10-slide outline' },
    { id: 'reports', label: 'Reports', icon: FileDown, desc: 'Download report' },
    { id: 'methodology', label: 'Methodology', icon: BookOpen, desc: 'How it works' },
  ]

  // Keyboard shortcuts: 1-9 to switch views, ? for help, Esc to close help
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowHelp(false)
        return
      }
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault()
        setShowHelp(s => !s)
        return
      }
      const key = e.key
      const idx = parseInt(key) - 1
      if (idx >= 0 && idx < navItems.length) {
        setView(navItems[idx].id)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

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
                {view === 'insights' && 'Automated executive summary with trend detection'}
                {view === 'sources' && 'Data collectors and automated collection schedule'}
                {view === 'reviews' && 'Explore individual reviews with AI-extracted insights'}
                {view === 'askai' && 'Ask questions about the feedback — powered by RAG'}
                {view === 'segments' && 'How behaviors differ across user segments'}
                {view === 'reports' && 'Generate and download PM fellowship report'}
                {view === 'methodology' && 'How the discovery engine works — pipeline & scoring'}
                {view === 'competitors' && 'What users do outside Myntra — competitor mentions'}
                {view === 'verbatims' && 'Searchable quote library — organized by blocker'}
                {view === 'problem' && 'Part 4: Problem definition — auto-generated from discovery data'}
                {view === 'research' && 'Part 3: User research — interview guide & hypothesis validation'}
                {view === 'mvp' && 'Part 5: MVP — solution concept & core features'}
                {view === 'metrics' && 'Part 6: Success metrics — primary, leading, and guardrail'}
                {view === 'risks' && 'Part 7: Risks & mitigation — for the top opportunity'}
                {view === 'deck' && '10-slide deck outline — maps all views to fellowship deliverable'}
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
                <button
                  onClick={() => setShowHelp(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition"
                  style={{ backgroundColor: C.card, color: C.textSec, border: `1px solid ${C.border}` }}
                  title="Keyboard shortcuts (?)"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Help</span>
                  <kbd style={{ backgroundColor: C.bg, padding: '1px 5px', borderRadius: 4, fontSize: 10, border: `1px solid ${C.border}` }}>?</kbd>
                </button>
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
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                {view === 'dashboard' && <DashboardView data={data} />}
                {view === 'opportunities' && <OpportunitiesView data={data} />}
                {view === 'insights' && <InsightsView />}
                {view === 'sources' && <SourcesView onRefresh={fetchInsights} />}
                {view === 'reviews' && <ReviewsView />}
                {view === 'askai' && <AskAIView />}
                {view === 'segments' && <SegmentsView data={data} />}
                {view === 'reports' && <ReportsView />}
                {view === 'methodology' && <MethodologyView />}
                {view === 'competitors' && <CompetitorsView />}
                {view === 'verbatims' && <VerbatimsView />}
                {view === 'problem' && <ProblemDefinitionView />}
                {view === 'research' && <UserResearchView />}
                {view === 'mvp' && <MVPView />}
                {view === 'metrics' && <SuccessMetricsView />}
                {view === 'risks' && <RisksView />}
                {view === 'deck' && <DeckBuilderView />}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </main>

      {/* ===== HELP OVERLAY ===== */}
      <AnimatePresence>
        {showHelp && <HelpOverlay onClose={() => setShowHelp(false)} navItems={navItems} />}
      </AnimatePresence>
    </div>
  )
}

// ============================================================================
// HELP OVERLAY — keyboard shortcuts + metric definitions
// ============================================================================
function HelpOverlay({ onClose, navItems }: { onClose: () => void; navItems: any[] }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
        style={{ backgroundColor: C.card, border: `1px solid ${C.borderActive}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: C.pinkGlow }}>
              <Keyboard className="w-5 h-5" style={{ color: C.pink }} />
            </div>
            <div>
              <h2 className="text-lg font-bold" style={{ color: C.text }}>Keyboard Shortcuts &amp; Glossary</h2>
              <p className="text-xs" style={{ color: C.textDim }}>Press <kbd style={{ backgroundColor: C.bg, padding: '1px 5px', borderRadius: 4, fontSize: 10, border: `1px solid ${C.border}` }}>Esc</kbd> to close</p>
            </div>
          </div>
          <button onClick={onClose} style={{ color: C.textDim }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcuts section */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold mb-3" style={{ color: C.text }}>Navigation</h3>
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item, i) => (
              <div key={item.id} className="flex items-center justify-between rounded-lg p-2.5" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                <span className="text-sm" style={{ color: C.textSec }}>{item.label}</span>
                <kbd style={{ backgroundColor: C.card, padding: '2px 8px', borderRadius: 4, fontSize: 11, border: `1px solid ${C.border}`, color: C.text }}>{i + 1}</kbd>
              </div>
            ))}
            <div className="flex items-center justify-between rounded-lg p-2.5" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
              <span className="text-sm" style={{ color: C.textSec }}>Focus search (Reviews)</span>
              <kbd style={{ backgroundColor: C.card, padding: '2px 8px', borderRadius: 4, fontSize: 11, border: `1px solid ${C.border}`, color: C.text }}>/</kbd>
            </div>
            <div className="flex items-center justify-between rounded-lg p-2.5" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
              <span className="text-sm" style={{ color: C.textSec }}>Toggle this overlay</span>
              <kbd style={{ backgroundColor: C.card, padding: '2px 8px', borderRadius: 4, fontSize: 11, border: `1px solid ${C.border}`, color: C.text }}>?</kbd>
            </div>
          </div>
        </div>

        {/* Metrics glossary */}
        <div>
          <h3 className="text-sm font-semibold mb-3" style={{ color: C.text }}>Metrics Glossary</h3>
          <div className="space-y-3">
            {[
              { term: 'Composite Score', desc: 'Overall opportunity ranking (0-100). Combines frequency, funnel specificity, cross-source, and metric relevance.' },
              { term: 'Solvability (without money)', desc: '1-10 heuristic score. Higher = solvable without monetary incentives (confidence/utility/information based).' },
              { term: 'Funnel Specificity', desc: '% of reviews in decision/consideration/wishlist stages. Higher = closer to the purchase decision.' },
              { term: 'Cross-Source', desc: 'Number of distinct sources (Reddit, App Store, etc.) where this theme appears. More = more robust signal.' },
              { term: 'Metric Relevance', desc: '% of reviews flagged as plausibly influencing 30-day wishlist conversion. Filters out post-purchase noise.' },
              { term: 'Bookmark Rate', desc: '% of wishlisted items that are aspirational, not genuine purchase intent. Sets a ceiling on conversion.' },
              { term: 'Intent Type', desc: 'Genuine intent vs deliberation vs aspirational bookmark vs occasion deferred vs ambiguous.' },
            ].map((m, i) => (
              <div key={i} className="rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                <div className="text-sm font-semibold mb-1" style={{ color: C.pink }}>{m.term}</div>
                <div className="text-xs leading-relaxed" style={{ color: C.textSec }}>{m.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-4 text-xs text-center" style={{ borderTop: `1px solid ${C.border}`, color: C.textDim }}>
          Discovery Engine · Myntra Wishlist Study · PM Fellowship Project
        </div>
      </motion.div>
    </motion.div>
  )
}

// ============================================================================
// METHODOLOGY VIEW — how the discovery engine works
// ============================================================================
function MethodologyView() {
  const pipeline = [
    { step: '1', title: 'Ingest', icon: Database, desc: 'Reviews collected from Reddit, App Store, Google Play, YouTube, Quora', detail: '62 reviews across 5 sources. Dedup via SHA-256 content hash.' },
    { step: '2', title: 'Code', icon: Code, desc: 'AI extracts 13 structured fields per review (batch size: 15)', detail: 'Temperature 0.1, JSON mode, 4-strategy robust parser. Beyond sentiment: funnel, segment, intent, blocker, workaround.' },
    { step: '3', title: 'Quantify', icon: Calculator, desc: 'Cluster by blocker type, compute composite scores', detail: 'Frequency (30) + Funnel Specificity (30) + Cross-Source (20) + Metric Relevance (20) = 0-100' },
    { step: '4', title: 'Rank', icon: Target, desc: 'Sort by composite score, plot on 2×2 impact/solvability matrix', detail: 'Top-right quadrant = pursue first (high impact, solvable without money).' },
  ]

  const fields = [
    { name: 'sentiment', type: 'positive | negative | neutral | mixed', category: 'baseline' },
    { name: 'sentiment_confidence', type: '0.0 - 1.0', category: 'baseline' },
    { name: 'category', type: 'sizing | styling | price | social_proof | ...', category: 'baseline' },
    { name: 'priority', type: 'critical | high | medium | low', category: 'baseline' },
    { name: 'summary', type: 'one-sentence AI summary', category: 'baseline' },
    { name: 'funnel_stage', type: 'discovery → post_purchase', category: 'discovery' },
    { name: 'user_segment', type: 'occasion | casual | trend | bargain | premium | gift', category: 'discovery' },
    { name: 'intent_type', type: 'genuine | deliberation | aspirational | deferred', category: 'discovery' },
    { name: 'blocker_type', type: 'fit | styling | price | comparison | overwhelm | ...', category: 'discovery' },
    { name: 'workaround', type: 'what user does outside the app', category: 'leverage' },
    { name: 'opportunity', type: 'hypothesis for product change', category: 'leverage' },
    { name: 'key_phrases', type: 'array of important phrases', category: 'leverage' },
    { name: 'metric_relevant', type: 'boolean — affects 30d conversion?', category: 'leverage' },
  ]

  return (
    <div className="max-w-5xl space-y-6">
      {/* Pipeline diagram */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="flex items-center gap-2 mb-1">
          <Workflow className="w-5 h-5" style={{ color: C.pink }} />
          <h2 className="font-bold" style={{ color: C.text }}>The Pipeline</h2>
        </div>
        <p className="text-sm mb-5" style={{ color: C.textDim }}>From raw user conversations to ranked, decision-ready opportunities</p>
        <div className="grid grid-cols-4 gap-3">
          {pipeline.map((p, i) => {
            const Icon = p.icon
            return (
              <div key={i} className="relative">
                {i < pipeline.length - 1 && (
                  <div className="absolute top-8 left-[60%] w-[80%] h-[2px]" style={{ backgroundColor: C.border }} />
                )}
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative rounded-xl p-4"
                  style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: C.pink, color: '#fff' }}>{p.step}</span>
                    <Icon className="w-4 h-4" style={{ color: C.pink }} />
                  </div>
                  <div className="font-bold text-sm mb-1" style={{ color: C.text }}>{p.title}</div>
                  <div className="text-xs mb-2" style={{ color: C.textSec }}>{p.desc}</div>
                  <div className="text-[11px] leading-relaxed" style={{ color: C.textDim }}>{p.detail}</div>
                </motion.div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 13-field schema */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="flex items-center gap-2 mb-1">
          <Code className="w-5 h-5" style={{ color: C.pink }} />
          <h2 className="font-bold" style={{ color: C.text }}>13-Field Extraction Schema</h2>
        </div>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>Each review is coded into 13 structured dimensions — going beyond sentiment</p>
        <div className="space-y-2">
          {fields.map((f, i) => {
            const catColor = f.category === 'baseline' ? C.blue : f.category === 'discovery' ? C.pink : C.emerald
            const catLabel = f.category === 'baseline' ? 'Baseline' : f.category === 'discovery' ? 'Discovery' : 'Leverage'
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-3 rounded-lg p-3"
                style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
              >
                <span className="px-2 py-0.5 rounded text-[10px] font-medium flex-shrink-0 w-16 text-center" style={{ backgroundColor: catColor + '20', color: catColor }}>
                  {catLabel}
                </span>
                <code className="text-sm font-mono flex-shrink-0" style={{ color: C.text, minWidth: '180px' }}>{f.name}</code>
                <span className="text-xs" style={{ color: C.textDim }}>{f.type}</span>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Scoring formula */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="flex items-center gap-2 mb-1">
          <Calculator className="w-5 h-5" style={{ color: C.pink }} />
          <h2 className="font-bold" style={{ color: C.text }}>Composite Scoring Formula</h2>
        </div>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>How opportunities are quantified and compared</p>
        <div className="rounded-lg p-4 mb-4" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
          <code className="text-sm font-mono" style={{ color: C.text }}>
            <span style={{ color: C.pink }}>Composite Score</span> = <span style={{ color: C.blue }}>Frequency</span> (30) + <span style={{ color: C.emerald }}>Funnel Specificity</span> (30) + <span style={{ color: C.amber }}>Cross-Source</span> (20) + <span style={{ color: C.purple }}>Metric Relevance</span> (20)
          </code>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: 'Frequency', max: 30, desc: '% of all reviews that mention this blocker, capped at 30' },
            { name: 'Funnel Specificity', max: 30, desc: '% of reviews in decision/consideration/wishlist stages' },
            { name: 'Cross-Source', max: 20, desc: 'Number of distinct sources (× 5, capped at 20)' },
            { name: 'Metric Relevance', max: 20, desc: '% of reviews flagged as conversion-relevant' },
          ].map((s, i) => {
            const colors = [C.blue, C.emerald, C.amber, C.purple]
            return (
              <div key={i} className="rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium" style={{ color: colors[i] }}>{s.name}</span>
                  <span className="text-xs" style={{ color: C.textDim }}>/ {s.max}</span>
                </div>
                <div className="text-xs leading-relaxed" style={{ color: C.textSec }}>{s.desc}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Solvability heuristic */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="flex items-center gap-2 mb-1">
          <GitBranch className="w-5 h-5" style={{ color: C.pink }} />
          <h2 className="font-bold" style={{ color: C.text }}>Solvability Without Money</h2>
        </div>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>Heuristic score (1-10) — can this be solved WITHOUT monetary incentives?</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { blocker: 'fit_uncertainty', score: 9 },
            { blocker: 'size_confusion', score: 9 },
            { blocker: 'wishlist_overwhelm', score: 9 },
            { blocker: 'styling_doubt', score: 8 },
            { blocker: 'comparison_paralysis', score: 8 },
            { blocker: 'social_proof_absence', score: 7 },
            { blocker: 'quality_doubt', score: 5 },
            { blocker: 'price_anxiety', score: 3 },
            { blocker: 'delivery_concern', score: 2 },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2 rounded-lg p-2.5" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
              <span className="text-xs flex-1" style={{ color: C.textSec }}>{prettify(s.blocker)}</span>
              <div className="flex gap-0.5">
                {Array.from({ length: 10 }).map((_, j) => (
                  <div key={j} className="w-1 h-3 rounded-sm" style={{ backgroundColor: j < s.score ? (s.score >= 7 ? C.emerald : s.score >= 5 ? C.amber : C.red) : C.border }} />
                ))}
              </div>
              <span className="text-xs font-bold w-5 text-right" style={{ color: s.score >= 7 ? C.emerald : s.score >= 5 ? C.amber : C.red }}>{s.score}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tech stack */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="flex items-center gap-2 mb-1">
          <Workflow className="w-5 h-5" style={{ color: C.pink }} />
          <h2 className="font-bold" style={{ color: C.text }}>Tech Stack</h2>
        </div>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>The AI-native architecture powering the engine</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { tech: 'Next.js 16', desc: 'App Router + Server Components' },
            { tech: 'Prisma + SQLite', desc: 'Database with 13-field schema' },
            { tech: 'z-ai-web-dev-sdk', desc: 'LLM extraction (temp 0.1)' },
            { tech: 'Recharts', desc: 'Visualizations & charts' },
            { tech: 'Framer Motion', desc: 'Animations & transitions' },
            { tech: 'GitHub Actions', desc: 'Daily 10 AM IST collection' },
          ].map((t, i) => (
            <div key={i} className="rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
              <div className="text-sm font-semibold" style={{ color: C.text }}>{t.tech}</div>
              <div className="text-xs mt-0.5" style={{ color: C.textDim }}>{t.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// DASHBOARD
// ============================================================================
function DashboardView({ data }: { data: InsightsData | null }) {
  const [trend, setTrend] = useState<{ date: string; positive: number; negative: number; neutral: number; mixed: number; total: number }[]>([])
  const [funnel, setFunnel] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/insights/trend').then(r => r.json()).then(json => setTrend(json.trend || [])).catch(() => {})
    fetch('/api/insights/funnel').then(r => r.json()).then(json => setFunnel(json.funnel || [])).catch(() => {})
  }, [])

  if (!data) return null
  const sentimentData = Object.entries(data.sentimentBreakdown).map(([name, value]) => ({ name: prettify(name), value, key: name }))
  const categoryData = Object.entries(data.categoryBreakdown).map(([name, value]) => ({ name: prettify(name), value })).sort((a, b) => b.value - a.value)
  const sourceData = Object.entries(data.sourceBreakdown).map(([name, value]) => ({ name: SOURCE_LABELS[name] || prettify(name), value }))
  const funnelData = Object.entries(data.funnelBreakdown).map(([name, value]) => ({ name: FUNNEL_LABELS[name] || prettify(name), value }))
  const intentData = Object.entries(data.intentBreakdown).map(([name, value]) => ({ name: prettify(name), value, key: name }))
  const topOpp = data.opportunities[0]
  const negCount = data.sentimentBreakdown.negative || 0
  const posCount = data.sentimentBreakdown.positive || 0

  // Format trend dates for display
  const trendFormatted = trend.map(t => ({
    ...t,
    dateLabel: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }))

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

      {/* Sentiment trend over time */}
      {trendFormatted.length > 0 && (
        <ChartCard title="Sentiment Trend — Last 30 Days" subtitle="How feedback tone has evolved over time">
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trendFormatted} margin={{ left: 0, right: 20, top: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="posGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.emerald} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={C.emerald} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="negGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.red} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={C.red} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: C.textDim }} />
              <YAxis tick={{ fontSize: 12, fill: C.textDim }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="positive" stroke={C.emerald} strokeWidth={2} fill="url(#posGrad)" />
              <Area type="monotone" dataKey="negative" stroke={C.red} strokeWidth={2} fill="url(#negGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* Funnel Health Visualization */}
      {funnel.length > 0 && (
        <ChartCard title="Funnel Health — Where Users Drop Off" subtitle="From discovery to purchase — supports metric decomposition (Part 2)">
          <div className="space-y-2 mt-3">
            {funnel.map((stage, i) => {
              const maxCount = Math.max(...funnel.map(s => s.count))
              const widthPct = (stage.count / maxCount) * 100
              const isLeak = i > 0 && stage.count < funnel[i - 1].count
              return (
                <motion.div
                  key={stage.stage}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="relative"
                >
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-32 text-xs font-medium flex-shrink-0" style={{ color: C.textSec }}>{stage.label}</div>
                    <div className="flex-1 h-9 rounded-lg overflow-hidden relative" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${widthPct}%` }}
                        transition={{ delay: i * 0.08 + 0.2, duration: 0.5, ease: 'easeOut' }}
                        className="h-full rounded-lg flex items-center px-3"
                        style={{
                          background: `linear-gradient(90deg, ${C.pink} 0%, ${C.pinkDim} 100%)`,
                        }}
                      >
                        <span className="text-xs font-bold text-white">{stage.count}</span>
                        <span className="text-xs text-white/70 ml-2">({stage.pct}%)</span>
                      </motion.div>
                    </div>
                    {isLeak && (
                      <div className="flex items-center gap-1 text-xs flex-shrink-0" style={{ color: C.red }}>
                        <TrendingDown className="w-3 h-3" />
                        <span>{stage.dropOff}%</span>
                      </div>
                    )}
                  </div>
                  {stage.topBlockers && stage.topBlockers.length > 0 && (
                    <div className="flex items-center gap-2 ml-32 mb-1">
                      <span className="text-[10px]" style={{ color: C.textDim }}>Top blockers:</span>
                      {stage.topBlockers.map((b: any, j: number) => (
                        <span key={j} className="px-1.5 py-0.5 rounded text-[10px]" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>
                          {prettify(b.blocker)} ({b.count})
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
          <div className="mt-4 pt-3 text-xs" style={{ borderTop: `1px solid ${C.border}`, color: C.textDim }}>
            Each stage shows review count + drop-off from previous stage. Top blockers per stage reveal where to intervene.
          </div>
        </ChartCard>
      )}
    </div>
  )
}

// ============================================================================
// OPPORTUNITIES (beyond sentiment — the differentiator)
// ============================================================================
function OpportunitiesView({ data }: { data: InsightsData | null }) {
  const [selected, setSelected] = useState<Opportunity | null>(null)
  const [copied, setCopied] = useState(false)
  const [compareMode, setCompareMode] = useState(false)
  const [compareSelection, setCompareSelection] = useState<string[]>([])
  if (!data || data.opportunities.length === 0)
    return <div className="text-center py-20" style={{ color: C.textDim }}>No opportunities yet. Run the AI pipeline.</div>

  const matrixData = data.opportunities.map(o => ({ name: o.label, x: o.solvability, y: o.impact, z: o.reviewCount, blocker: o.blockerType }))

  const handleExport = (opp: Opportunity) => {
    const md = `# Opportunity: ${opp.label}\n\n**Composite Score:** ${opp.compositeScore}/100\n**Solvability (without money):** ${opp.solvability}/10\n**Category:** ${prettify(opp.category)}\n\n## Score Breakdown\n- Frequency: ${opp.frequency}/30\n- Funnel Specificity: ${opp.funnelSpecificity}/30\n- Cross-Source Corroboration: ${opp.crossSource} sources\n- Metric Relevance: ${opp.metricRelevance}%\n\n## Evidence\n${opp.verbatims.map(v => `- "${v.text}" — *${v.sourceLabel}*`).join('\n')}\n`
    navigator.clipboard.writeText(md)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const toggleCompare = (blocker: string) => {
    setCompareSelection(prev => {
      if (prev.includes(blocker)) return prev.filter(b => b !== blocker)
      if (prev.length >= 2) return [prev[1], blocker]
      return [...prev, blocker]
    })
  }

  const compareOpps = compareSelection.map(b => data.opportunities.find(o => o.blockerType === b)).filter(Boolean) as Opportunity[]

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Intro */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <div className="flex items-start justify-between gap-3">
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
          <button
            onClick={() => { setCompareMode(!compareMode); setCompareSelection([]) }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition flex-shrink-0"
            style={{
              backgroundColor: compareMode ? C.pink : C.bg,
              color: compareMode ? '#fff' : C.textSec,
              border: `1px solid ${compareMode ? C.pink : C.border}`,
            }}
          >
            <GitCompare className="w-3.5 h-3.5" />
            {compareMode ? 'Exit Compare' : 'Compare'}
          </button>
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
                <tr key={opp.blockerType}
                  onClick={() => compareMode ? toggleCompare(opp.blockerType) : setSelected(opp)}
                  className="cursor-pointer transition"
                  style={{
                    borderTop: `1px solid ${C.border}`,
                    backgroundColor: compareMode
                      ? (compareSelection.includes(opp.blockerType) ? C.pinkGlow : 'transparent')
                      : (selected?.blockerType === opp.blockerType ? C.pinkGlow : 'transparent'),
                  }}
                  onMouseEnter={(e) => {
                    const isActive = compareMode ? compareSelection.includes(opp.blockerType) : selected?.blockerType === opp.blockerType
                    if (!isActive) e.currentTarget.style.backgroundColor = C.cardHover
                  }}
                  onMouseLeave={(e) => {
                    const isActive = compareMode ? compareSelection.includes(opp.blockerType) : selected?.blockerType === opp.blockerType
                    if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'
                  }}
                >
                  <td className="px-5 py-4">
                    {compareMode ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold border-2 transition"
                        style={{
                          backgroundColor: compareSelection.includes(opp.blockerType) ? C.pink : 'transparent',
                          borderColor: compareSelection.includes(opp.blockerType) ? C.pink : C.border,
                          color: compareSelection.includes(opp.blockerType) ? '#fff' : C.textDim,
                        }}>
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
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExport(selected)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition"
                style={{ backgroundColor: copied ? C.emerald : C.pinkGlow, color: copied ? '#fff' : C.pink, border: `1px solid ${copied ? C.emerald : 'transparent'}` }}
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Export'}
              </button>
              <button onClick={() => setSelected(null)} style={{ color: C.textDim }}>✕</button>
            </div>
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

      {/* Compare panel */}
      {compareMode && compareOpps.length === 2 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl p-6"
          style={{ backgroundColor: C.card, border: `1px solid ${C.pink}` }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <GitCompare className="w-5 h-5" style={{ color: C.pink }} />
              <h3 className="font-bold" style={{ color: C.text }}>Side-by-Side Comparison</h3>
            </div>
            <button onClick={() => { setCompareMode(false); setCompareSelection([]) }} style={{ color: C.textDim }}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {/* Attribute column */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: C.textDim }}>Attribute</div>
              {['Composite Score', 'Solvability', 'Review Count', 'Frequency', 'Funnel Specificity', 'Cross-Source', 'Metric Relevance', 'Top Segment', 'Category'].map(attr => (
                <div key={attr} className="text-sm py-2" style={{ color: C.textSec }}>{attr}</div>
              ))}
            </div>
            {/* Opportunity 1 */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: C.pink }}>
                {compareOpps[0].compositeScore >= compareOpps[1].compositeScore ? '★ ' : ''}{compareOpps[0].label}
              </div>
              <CompareRow value={compareOpps[0].compositeScore} max={100} win={compareOpps[0].compositeScore >= compareOpps[1].compositeScore} />
              <CompareRow value={compareOpps[0].solvability} max={10} win={compareOpps[0].solvability >= compareOpps[1].solvability} />
              <div className="text-sm py-2" style={{ color: C.text }}>{compareOpps[0].reviewCount}</div>
              <CompareRow value={compareOpps[0].frequency} max={30} win={compareOpps[0].frequency >= compareOpps[1].frequency} />
              <CompareRow value={compareOpps[0].funnelSpecificity} max={30} win={compareOpps[0].funnelSpecificity >= compareOpps[1].funnelSpecificity} />
              <div className="text-sm py-2" style={{ color: C.text }}>{compareOpps[0].crossSource} sources</div>
              <CompareRow value={compareOpps[0].metricRelevance} max={100} win={compareOpps[0].metricRelevance >= compareOpps[1].metricRelevance} suffix="%" />
              <div className="text-sm py-2" style={{ color: C.text }}>{compareOpps[0].topSegment ? `${prettify(compareOpps[0].topSegment.segment)} (${compareOpps[0].topSegment.pct}%)` : '—'}</div>
              <div className="text-sm py-2" style={{ color: C.text }}>{prettify(compareOpps[0].category)}</div>
            </div>
            {/* Opportunity 2 */}
            <div className="space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: C.blue }}>
                {compareOpps[1].compositeScore >= compareOpps[0].compositeScore ? '★ ' : ''}{compareOpps[1].label}
              </div>
              <CompareRow value={compareOpps[1].compositeScore} max={100} win={compareOpps[1].compositeScore > compareOpps[0].compositeScore} />
              <CompareRow value={compareOpps[1].solvability} max={10} win={compareOpps[1].solvability > compareOpps[0].solvability} />
              <div className="text-sm py-2" style={{ color: C.text }}>{compareOpps[1].reviewCount}</div>
              <CompareRow value={compareOpps[1].frequency} max={30} win={compareOpps[1].frequency > compareOpps[0].frequency} />
              <CompareRow value={compareOpps[1].funnelSpecificity} max={30} win={compareOpps[1].funnelSpecificity > compareOpps[0].funnelSpecificity} />
              <div className="text-sm py-2" style={{ color: C.text }}>{compareOpps[1].crossSource} sources</div>
              <CompareRow value={compareOpps[1].metricRelevance} max={100} win={compareOpps[1].metricRelevance > compareOpps[0].metricRelevance} suffix="%" />
              <div className="text-sm py-2" style={{ color: C.text }}>{compareOpps[1].topSegment ? `${prettify(compareOpps[1].topSegment.segment)} (${compareOpps[1].topSegment.pct}%)` : '—'}</div>
              <div className="text-sm py-2" style={{ color: C.text }}>{prettify(compareOpps[1].category)}</div>
            </div>
          </div>
          <div className="mt-4 pt-4 text-xs" style={{ borderTop: `1px solid ${C.border}`, color: C.textDim }}>
            ★ = winner on composite score. Higher is better for all metrics.
          </div>
        </motion.div>
      )}
    </div>
  )
}

function CompareRow({ value, max, win, suffix = '' }: { value: number; max: number; win: boolean; suffix?: string }) {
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

// ============================================================================
// INSIGHTS VIEW — automated executive summary with trend detection
// ============================================================================
interface SummaryData {
  totalReviews: number
  thisWeekCount: number
  lastWeekCount: number
  sentimentTrend: string
  negThisWeek: number
  negLastWeek: number
  executiveSummary: string
  topCategories: { category: string; count: number }[]
  topBlockers: {
    blocker: string; label: string; count: number; pct: number;
    verbatims: { text: string; source: string; date: string }[];
    workarounds: string[]; opportunities: string[];
    topSegment: { segment: string; pct: number } | null;
  }[]
  workaroundPatterns: { pattern: string; count: number; examples: string[] }[]
  bookmarkRate: number
  metricRelevantCount: number
  metricRelevantPct: number
  generatedAt: string
}

function InsightsView() {
  const [summary, setSummary] = useState<SummaryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch('/api/insights/summary')
      .then(r => r.json())
      .then(json => { setSummary(json.summary); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const handleCopy = () => {
    if (!summary) return
    const md = generateMarkdown(summary)
    navigator.clipboard.writeText(md)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  }
  if (!summary) {
    return <div className="text-center py-20" style={{ color: C.textDim }}>No insights yet. Run the AI pipeline first.</div>
  }

  const trendIcon = summary.sentimentTrend === 'improving' ? TrendingUp : summary.sentimentTrend === 'worsening' ? TrendingDown : Minus
  const trendColor = summary.sentimentTrend === 'improving' ? C.emerald : summary.sentimentTrend === 'worsening' ? C.red : C.textSec
  const TrendIcon = trendIcon

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header with actions */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileText className="w-5 h-5" style={{ color: C.pink }} />
            <span className="text-xs font-medium" style={{ color: C.textDim }}>
              Generated {new Date(summary.generatedAt).toLocaleString()}
            </span>
          </div>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition"
          style={{ backgroundColor: copied ? C.emerald : C.card, color: copied ? '#fff' : C.text, border: `1px solid ${copied ? C.emerald : C.border}` }}
        >
          {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy as Markdown'}
        </button>
      </div>

      {/* Executive summary banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="rounded-xl p-6 relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${C.card} 0%, ${C.bg} 100%)`, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5" style={{ color: C.pink }} />
          <h2 className="text-lg font-bold" style={{ color: C.text }}>Executive Summary</h2>
        </div>
        <p className="text-sm leading-relaxed" style={{ color: C.textSec }}>
          {summary.executiveSummary}
        </p>
      </motion.div>

      {/* Trend KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <TrendCard
          icon={TrendIcon}
          label="Sentiment Trend"
          value={prettify(summary.sentimentTrend)}
          sub={`${summary.negThisWeek} neg this week vs ${summary.negLastWeek} last`}
          color={summary.sentimentTrend === 'improving' ? 'emerald' : summary.sentimentTrend === 'worsening' ? 'amber' : 'blue'}
        />
        <TrendCard
          icon={Activity}
          label="This Week"
          value={summary.thisWeekCount}
          sub={`vs ${summary.lastWeekCount} last week`}
          color="pink"
        />
        <TrendCard
          icon={Hash}
          label="Bookmark Rate"
          value={`${summary.bookmarkRate}%`}
          sub="aspirational, not intent"
          color="amber"
        />
        <TrendCard
          icon={Target}
          label="Metric Relevant"
          value={`${summary.metricRelevantPct}%`}
          sub={`${summary.metricRelevantCount} of ${summary.totalReviews} reviews`}
          color="emerald"
        />
      </div>

      {/* Top blockers with evidence */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Top Conversion Blockers — with Evidence</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>Each blocker backed by real verbatims, workarounds, and opportunity hypotheses</p>
        <div className="space-y-4">
          {summary.topBlockers.map((b, i) => (
            <motion.div
              key={b.blocker}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-lg p-4"
              style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderLeft: `3px solid ${i === 0 ? C.pink : C.border}` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold" style={{ color: i === 0 ? C.pink : C.textDim }}>#{i + 1}</span>
                    <span className="font-semibold" style={{ color: C.text }}>{b.label}</span>
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: C.textDim }}>
                    {b.count} reviews · {b.pct}% of all feedback
                    {b.topSegment && ` · ${b.topSegment.pct}% from ${prettify(b.topSegment.segment)}`}
                  </div>
                </div>
                <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
                  <div className="h-full rounded-full" style={{ width: `${b.pct * 3}%`, backgroundColor: i === 0 ? C.pink : C.textDim }} />
                </div>
              </div>

              {/* Verbatims */}
              {b.verbatims.length > 0 && (
                <div className="space-y-2">
                  {b.verbatims.slice(0, 2).map((v, j) => (
                    <div key={j} className="text-xs rounded p-2.5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
                      <p className="italic" style={{ color: C.textSec }}>"{v.text}"</p>
                      <span className="text-[10px] mt-1 inline-block" style={{ color: C.textDim }}>— {v.source}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Workarounds + Opportunities */}
              {(b.workarounds.length > 0 || b.opportunities.length > 0) && (
                <div className="grid grid-cols-2 gap-3 mt-3 pt-3" style={{ borderTop: `1px solid ${C.border}` }}>
                  {b.workarounds.length > 0 && (
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: C.amber }}>User Workarounds</div>
                      <div className="text-xs space-y-0.5" style={{ color: C.textSec }}>
                        {b.workarounds.map((w, k) => <div key={k}>• {w.slice(0, 80)}{w.length > 80 ? '…' : ''}</div>)}
                      </div>
                    </div>
                  )}
                  {b.opportunities.length > 0 && (
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: C.emerald }}>Opportunity Hypotheses</div>
                      <div className="text-xs space-y-0.5" style={{ color: C.textSec }}>
                        {b.opportunities.map((o, k) => <div key={k}>• {o.slice(0, 80)}{o.length > 80 ? '…' : ''}</div>)}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Workaround patterns */}
      {summary.workaroundPatterns.length > 0 && (
        <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <h3 className="font-bold mb-1" style={{ color: C.text }}>What Users Do Outside the App</h3>
          <p className="text-sm mb-4" style={{ color: C.textDim }}>Workaround patterns — each is a signal of an unmet in-app need</p>
          <div className="grid grid-cols-3 gap-3">
            {summary.workaroundPatterns.map((w, i) => (
              <div key={i} className="rounded-lg p-4" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                <div className="flex items-center justify-between mb-2">
                  <ExternalLink className="w-4 h-4" style={{ color: C.blue }} />
                  <span className="text-lg font-bold" style={{ color: C.text }}>{w.count}</span>
                </div>
                <div className="text-sm font-medium" style={{ color: C.textSec }}>{w.pattern}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top categories this week */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Top Categories This Week</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>What users have been talking about in the last 7 days</p>
        <div className="flex gap-3">
          {summary.topCategories.map((c, i) => (
            <div key={i} className="flex-1 rounded-lg p-4" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
              <div className="text-2xl font-bold" style={{ color: C.pink }}>{c.count}</div>
              <div className="text-xs mt-0.5" style={{ color: C.textSec }}>{prettify(c.category)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function generateMarkdown(s: SummaryData): string {
  let md = `# AI Discovery Engine — Executive Summary\n\n`
  md += `**Generated:** ${new Date(s.generatedAt).toLocaleString()}\n`
  md += `**Total reviews analyzed:** ${s.totalReviews}\n\n`
  md += `## Executive Summary\n\n${s.executiveSummary}\n\n`
  md += `## Key Metrics\n\n`
  md += `- **Sentiment trend:** ${prettify(s.sentimentTrend)} (${s.negThisWeek} negative this week vs ${s.negLastWeek} last week)\n`
  md += `- **This week:** ${s.thisWeekCount} reviews (vs ${s.lastWeekCount} last week)\n`
  md += `- **Bookmark rate:** ${s.bookmarkRate}% (aspirational, not purchase intent)\n`
  md += `- **Metric relevant:** ${s.metricRelevantPct}% (${s.metricRelevantCount} of ${s.totalReviews} reviews)\n\n`
  md += `## Top Conversion Blockers\n\n`
  s.topBlockers.forEach((b, i) => {
    md += `### ${i + 1}. ${b.label} (${b.count} reviews, ${b.pct}%)\n`
    if (b.topSegment) md += `- **Top segment:** ${prettify(b.topSegment.segment)} (${b.topSegment.pct}%)\n`
    if (b.verbatims[0]) md += `- **Verbatim:** "${b.verbatims[0].text}"\n`
    if (b.workarounds[0]) md += `- **Workaround:** ${b.workarounds[0]}\n`
    if (b.opportunities[0]) md += `- **Opportunity:** ${b.opportunities[0]}\n`
    md += `\n`
  })
  if (s.workaroundPatterns.length > 0) {
    md += `## User Workaround Patterns\n\n`
    s.workaroundPatterns.forEach(w => {
      md += `- **${w.pattern}** (${w.count} mentions)\n`
    })
  }
  return md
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
  const [search, setSearch] = useState('')
  const searchRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    fetch('/api/reviews?limit=50').then(r => r.json()).then(json => {
      setReviews(json.reviews || []); setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  // Focus search on '/' key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const filtered = (filter === 'all' ? reviews
    : filter === 'metric' ? reviews.filter(r => r.metricRelevant)
    : reviews.filter(r => r.sentiment === filter)
  ).filter(r => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return r.reviewText.toLowerCase().includes(q)
      || (r.title?.toLowerCase().includes(q) ?? false)
      || (r.category?.toLowerCase().includes(q) ?? false)
      || (r.blockerType?.toLowerCase().includes(q) ?? false)
      || (r.summary?.toLowerCase().includes(q) ?? false)
  })

  if (loading) return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  const filters = ['all', 'negative', 'positive', 'neutral', 'metric']

  return (
    <div className="max-w-5xl space-y-4">
      {/* Search + filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: C.textDim }} />
          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search reviews, categories, blockers... (press / to focus)"
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm outline-none transition"
            style={{ backgroundColor: C.card, color: C.text, border: `1px solid ${C.border}` }}
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2" style={{ color: C.textDim }}>
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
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
      {filtered.length === 0 ? (
        <div className="text-center py-20" style={{ color: C.textDim }}>
          <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <div className="text-sm">No reviews match your search.</div>
          {search && <button onClick={() => setSearch('')} className="mt-2 text-xs" style={{ color: C.pink }}>Clear search</button>}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(r => <ReviewCard key={r.id} review={r} />)}
        </div>
      )}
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

// ============================================================================
// COMPETITORS VIEW — what users do outside Myntra
// ============================================================================
function CompetitorsView() {
  const [competitors, setCompetitors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/insights/competitors')
      .then(r => r.json())
      .then(json => { setCompetitors(json.competitors || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  if (competitors.length === 0) return <div className="text-center py-20" style={{ color: C.textDim }}>No competitor mentions found.</div>

  return (
    <div className="max-w-6xl space-y-6">
      {/* Intro */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}>
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: C.pinkGlow }}>
            <Store className="w-5 h-5" style={{ color: C.pink }} />
          </div>
          <div>
            <h2 className="font-bold mb-1" style={{ color: C.text }}>What Users Do Outside Myntra</h2>
            <p className="text-sm leading-relaxed" style={{ color: C.textSec }}>
              Tracks mentions of competitor brands and external platforms in user feedback. Each mention is a signal of an unmet in-app need —
              users go elsewhere when Myntra doesn't provide what they need to decide.
            </p>
          </div>
        </div>
      </div>

      {/* Competitor cards grid */}
      <div className="grid grid-cols-2 gap-4">
        {competitors.map((comp, i) => {
          const totalSent = comp.sentimentBreakdown.positive + comp.sentimentBreakdown.negative + comp.sentimentBreakdown.neutral + comp.sentimentBreakdown.mixed
          const negPct = totalSent > 0 ? Math.round((comp.sentimentBreakdown.negative / totalSent) * 100) : 0
          return (
            <motion.div
              key={comp.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-xl p-5"
              style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg font-bold" style={{ color: C.text }}>{comp.name}</span>
                    {i === 0 && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ backgroundColor: C.pink, color: '#fff' }}>TOP</span>}
                  </div>
                  <div className="text-xs" style={{ color: C.textDim }}>
                    {comp.mentionCount} mentions · {comp.pct}% of all reviews
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold" style={{ color: C.pink }}>{comp.mentionCount}</div>
                </div>
              </div>

              {/* Sentiment breakdown bar */}
              {totalSent > 0 && (
                <div className="mb-3">
                  <div className="flex h-2 rounded-full overflow-hidden" style={{ backgroundColor: C.border }}>
                    <div style={{ width: `${(comp.sentimentBreakdown.positive / totalSent) * 100}%`, backgroundColor: C.emerald }} />
                    <div style={{ width: `${(comp.sentimentBreakdown.negative / totalSent) * 100}%`, backgroundColor: C.red }} />
                    <div style={{ width: `${(comp.sentimentBreakdown.neutral / totalSent) * 100}%`, backgroundColor: C.textDim }} />
                    <div style={{ width: `${(comp.sentimentBreakdown.mixed / totalSent) * 100}%`, backgroundColor: C.amber }} />
                  </div>
                  <div className="text-[10px] mt-1" style={{ color: C.textDim }}>{negPct}% negative sentiment</div>
                </div>
              )}

              {/* Top blockers */}
              {comp.topBlockers && comp.topBlockers.length > 0 && (
                <div className="mb-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: C.textDim }}>Associated blockers</div>
                  <div className="flex flex-wrap gap-1.5">
                    {comp.topBlockers.map((b: any, j: number) => (
                      <span key={j} className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: C.bg, color: C.textSec, border: `1px solid ${C.border}` }}>
                        {prettify(b.blocker)} ({b.count})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Sample verbatims */}
              {comp.verbatims && comp.verbatims.length > 0 && (
                <div className="pt-3" style={{ borderTop: `1px solid ${C.border}` }}>
                  <div className="text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: C.textDim }}>Sample mentions</div>
                  <div className="space-y-1.5">
                    {comp.verbatims.slice(0, 2).map((v: any, j: number) => (
                      <div key={j} className="text-xs rounded p-2" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                        <p className="italic" style={{ color: C.textSec }}>"{v.text}"</p>
                        <span className="text-[10px]" style={{ color: C.textDim }}>— {v.source}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

// ============================================================================
// VERBATIMS VIEW — searchable quote library
// ============================================================================
function VerbatimsView() {
  const [grouped, setGrouped] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterBlocker, setFilterBlocker] = useState('all')
  const searchRef = useRef<HTMLInputElement | null>(null)

  const fetchVerbatims = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filterBlocker !== 'all') params.set('blocker', filterBlocker)
    if (search) params.set('search', search)
    fetch(`/api/insights/verbatims?${params}`)
      .then(r => r.json())
      .then(json => { setGrouped(json.grouped || []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [filterBlocker, search])

  useEffect(() => { fetchVerbatims() }, [fetchVerbatims])

  // Collect all blocker types for the filter
  const allBlockers = ['all', 'fit_uncertainty', 'size_confusion', 'styling_doubt', 'price_anxiety', 'comparison_paralysis', 'wishlist_overwhelm', 'social_proof_absence', 'quality_doubt', 'delivery_concern', 'none']

  return (
    <div className="max-w-5xl space-y-4">
      {/* Search + filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: C.textDim }} />
          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search verbatims... (press / to focus)"
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm outline-none transition"
            style={{ backgroundColor: C.card, color: C.text, border: `1px solid ${C.border}` }}
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2" style={{ color: C.textDim }}>
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4" style={{ color: C.textDim }} />
        {allBlockers.map(f => (
          <button key={f} onClick={() => setFilterBlocker(f)}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition"
            style={{
              backgroundColor: filterBlocker === f ? C.pink : C.card,
              color: filterBlocker === f ? '#fff' : C.textSec,
              border: `1px solid ${filterBlocker === f ? C.pink : C.border}`,
            }}>
            {f === 'all' ? 'All' : f === 'none' ? 'No Blocker' : prettify(f)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
      ) : grouped.length === 0 ? (
        <div className="text-center py-20" style={{ color: C.textDim }}>
          <Quote className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <div className="text-sm">No verbatims match your filters.</div>
        </div>
      ) : (
        <div className="space-y-5">
          {grouped.map((group, i) => (
            <motion.div
              key={group.blocker}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl p-5"
              style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Quote className="w-4 h-4" style={{ color: C.pink }} />
                  <h3 className="font-bold text-sm" style={{ color: C.text }}>{group.label}</h3>
                </div>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>
                  {group.count} {group.count === 1 ? 'quote' : 'quotes'}
                </span>
              </div>
              <div className="space-y-2">
                {group.reviews.map((r: any, j: number) => (
                  <div key={j} className="rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                    <p className="text-sm italic leading-relaxed" style={{ color: C.textSec }}>"{r.reviewText}"</p>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {r.sentiment && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium"
                          style={{ backgroundColor: (SENTIMENT_COLORS[r.sentiment] || C.textDim) + '20', color: SENTIMENT_COLORS[r.sentiment] || C.textDim }}>
                          {r.sentiment}
                        </span>
                      )}
                      {r.category && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: C.border, color: C.textSec }}>
                          {prettify(r.category)}
                        </span>
                      )}
                      <span className="text-[10px]" style={{ color: C.textDim }}>{r.sourceLabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// USER RESEARCH VIEW (Part 3) — interview guide & hypothesis validation
// ============================================================================
function UserResearchView() {
  const [deliverable, setDeliverable] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/insights/deliverable')
      .then(r => r.json())
      .then(json => { setDeliverable(json.deliverable); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  if (!deliverable) return <div className="text-center py-20" style={{ color: C.textDim }}>No data yet.</div>

  const ur = deliverable.userResearch

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="rounded-xl p-5" style={{ background: `linear-gradient(135deg, ${C.card} 0%, ${C.bg} 100%)`, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}>
        <div className="flex items-center gap-2 mb-2">
          <UserSearch className="w-5 h-5" style={{ color: C.pink }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.pink }}>Part 3 — User Research</span>
        </div>
        <h2 className="text-xl font-bold mb-1" style={{ color: C.text }}>Validate with 5-6 Interviews</h2>
        <p className="text-sm" style={{ color: C.textSec }}>{ur.sampleSize} · {ur.timeline}</p>
      </div>

      {/* Target segment + recruitment */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4" style={{ color: C.pink }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.textDim }}>Target Segment</span>
          </div>
          <p className="text-sm" style={{ color: C.textSec }}>{ur.targetSegment}</p>
        </div>
        <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4" style={{ color: C.pink }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.textDim }}>Recruitment Criteria</span>
          </div>
          <ul className="space-y-1">
            {ur.recruitmentCriteria.map((c: string, i: number) => (
              <li key={i} className="text-xs flex items-start gap-1.5" style={{ color: C.textSec }}>
                <span style={{ color: C.pink }}>•</span> {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interview guide */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-3" style={{ color: C.text }}>Interview Guide (20 min)</h3>
        <div className="space-y-4">
          {ur.interviewGuide.map((section: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>{i + 1}</span>
                <span className="text-sm font-semibold" style={{ color: C.text }}>{section.section}</span>
              </div>
              <div className="ml-8 space-y-1">
                {section.questions.map((q: string, j: number) => (
                  <div key={j} className="text-xs flex items-start gap-1.5 py-1" style={{ color: C.textSec }}>
                    <span style={{ color: C.textDim }}>Q{j + 1}.</span> {q}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Hypotheses to validate */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Hypotheses to Validate</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>Each AI-discovered hypothesis needs primary research validation</p>
        <div className="space-y-3">
          {ur.hypothesesToValidate.map((h: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-lg p-4"
              style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderLeft: `3px solid ${C.blue}` }}
            >
              <div className="font-semibold text-sm mb-2" style={{ color: C.text }}>{h.hypothesis}</div>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: C.pink }}>From AI</div>
                  <div style={{ color: C.textSec }}>{h.fromAI}</div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: C.amber }}>Validation</div>
                  <div style={{ color: C.textSec }}>{h.validationMethod}</div>
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: C.emerald }}>Expected</div>
                  <div style={{ color: C.textSec }}>{h.expectedOutcome}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// MVP VIEW (Part 5) — solution concept & core features
// ============================================================================
function MVPView() {
  const [deliverable, setDeliverable] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/insights/deliverable')
      .then(r => r.json())
      .then(json => { setDeliverable(json.deliverable); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  if (!deliverable) return <div className="text-center py-20" style={{ color: C.textDim }}>No data yet.</div>

  const mvp = deliverable.mvp

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="rounded-xl p-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${C.pink} 0%, ${C.pinkDim} 100%)` }}>
        <div className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-20" style={{ background: 'white', filter: 'blur(50px)', transform: 'translate(30%, -30%)' }} />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Rocket className="w-5 h-5 text-white" />
            <span className="text-xs font-semibold uppercase tracking-wider text-white/80">Part 5 — MVP</span>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">{mvp.concept}</h2>
          <p className="text-sm text-white/90 mb-3 max-w-2xl">{mvp.oneLiner}</p>
          <div className="flex gap-2">
            <span className="px-2 py-1 rounded text-[10px] font-medium" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>{mvp.formFactor}</span>
          </div>
        </div>
      </div>

      {/* Core features */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Core Features (4)</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>Each feature solves a specific blocker identified by the discovery engine</p>
        <div className="grid grid-cols-2 gap-3">
          {mvp.coreFeatures.map((f: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-lg p-4"
              style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>{i + 1}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: C.border, color: C.textSec }}>
                  Solves: {prettify(f.solvesBlocker)}
                </span>
              </div>
              <div className="font-semibold text-sm mb-1" style={{ color: C.text }}>{f.name}</div>
              <div className="text-xs leading-relaxed" style={{ color: C.textSec }}>{f.description}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* User flow */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-3" style={{ color: C.text }}>User Flow</h3>
        <div className="space-y-2">
          {mvp.userFlow.map((step: string, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center gap-3"
            >
              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ backgroundColor: C.pink, color: '#fff' }}>{i + 1}</span>
              <span className="text-sm" style={{ color: C.textSec }}>{step}</span>
              {i < mvp.userFlow.length - 1 && <ArrowRight className="w-3 h-3 flex-shrink-0" style={{ color: C.textDim, marginLeft: 'auto' }} />}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Not in scope + Tech approach */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-2 mb-2">
            <X className="w-4 h-4" style={{ color: C.red }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.textDim }}>Not in Scope (MVP)</span>
          </div>
          <ul className="space-y-1.5">
            {mvp.notInScope.map((item: string, i: number) => (
              <li key={i} className="text-xs flex items-start gap-1.5" style={{ color: C.textSec }}>
                <span style={{ color: C.red }}>✕</span> {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <div className="flex items-center gap-2 mb-2">
            <Code className="w-4 h-4" style={{ color: C.emerald }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.textDim }}>Tech Approach</span>
          </div>
          <p className="text-xs leading-relaxed mb-3" style={{ color: C.textSec }}>{mvp.techApproach}</p>
          <div className="pt-3" style={{ borderTop: `1px solid ${C.border}` }}>
            <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: C.amber }}>Success Criteria</div>
            <p className="text-xs" style={{ color: C.textSec }}>{mvp.successCriteria}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// DECK BUILDER VIEW — 10-slide outline mapping all views to deliverable
// ============================================================================
function DeckBuilderView() {
  const [deliverable, setDeliverable] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetch('/api/insights/deliverable')
      .then(r => r.json())
      .then(json => { setDeliverable(json.deliverable); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  if (!deliverable) return <div className="text-center py-20" style={{ color: C.textDim }}>No data yet.</div>

  const slides = [
    { n: 1, title: deliverable.topOpportunity.label + ' blocks wishlist conversion', view: 'Problem (P4)', content: `Top opportunity: ${deliverable.topOpportunity.label} (${deliverable.topOpportunity.reviewCount} reviews, score ${deliverable.topOpportunity.solvability}/10 solvability)` },
    { n: 2, title: 'Wishlist → Purchase = Revisit × Consideration × Decision × Completion', view: 'Dashboard', content: 'Business metric decomposition with funnel health visualization' },
    { n: 3, title: 'AI Discovery Engine — beyond sentiment analysis', view: 'Methodology', content: '4-stage pipeline (Ingest → Code → Quantify → Rank), 13-field extraction, composite scoring' },
    { n: 4, title: `${deliverable.topOpportunity.label} is the #1 ranked opportunity`, view: 'Opportunities', content: `${deliverable.topOpportunity.reviewCount} reviews across multiple sources. Top segment: ${deliverable.topOpportunity.topSegment ? prettify(deliverable.topOpportunity.topSegment.segment) : 'N/A'} (${deliverable.topOpportunity.topSegment?.pct}%)` },
    { n: 5, title: 'Primary research validates the AI-discovered problem', view: 'Research (P3)', content: '5-6 interviews with target segment. 5-section interview guide. 3 hypotheses to validate.' },
    { n: 6, title: `"Wishlist Intelligence Agent" — confidence, not discounts`, view: 'MVP (P5)', content: `4 core features solving ${deliverable.topOpportunity.label}. Solvable without monetary incentives.` },
    { n: 7, title: 'MVP deployed — testable prototype', view: 'MVP (P5)', content: 'User flow + tech approach + success criteria. Deployed as standalone Next.js prototype.' },
    { n: 8, title: 'Primary + leading + guardrail metrics defined', view: 'Metrics (P6)', content: 'Primary: 30d conversion. 4 leading indicators. 4 guardrails with thresholds.' },
    { n: 9, title: '6 risks identified with mitigation plans', view: 'Risks (P7)', content: 'AI accuracy, adoption, privacy, taste, seasonality — each with specific mitigation.' },
    { n: 10, title: 'Confidence-based conversion is more durable than discounts', view: 'Reports', content: 'No-money constraint forces durable solutions. Download full report for details.' },
  ]

  const handleCopy = () => {
    const md = slides.map(s => `## Slide ${s.n}: ${s.title}\n**Source view:** ${s.view}\n**Content:** ${s.content}\n`).join('\n---\n\n')
    navigator.clipboard.writeText(`# 10-Slide Deck Outline\n\n${md}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="rounded-xl p-5 flex-1" style={{ background: `linear-gradient(135deg, ${C.card} 0%, ${C.bg} 100%)`, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}>
          <div className="flex items-center gap-2 mb-2">
            <Presentation className="w-5 h-5" style={{ color: C.pink }} />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.pink }}>Deck Builder</span>
          </div>
          <h2 className="text-xl font-bold mb-1" style={{ color: C.text }}>10-Slide Deck Outline</h2>
          <p className="text-sm" style={{ color: C.textSec }}>Each slide maps to a view in this app — all content is auto-generated from discovery data</p>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ml-4"
          style={{ backgroundColor: copied ? C.emerald : C.pink, color: '#fff' }}
        >
          {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Copied!' : 'Copy Outline'}
        </button>
      </div>

      {/* Slides */}
      <div className="space-y-3">
        {slides.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl p-4 flex items-start gap-4"
            style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
          >
            <span className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>{s.n}</span>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm mb-1" style={{ color: C.text }}>{s.title}</div>
              <div className="text-xs mb-1" style={{ color: C.textSec }}>{s.content}</div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-medium" style={{ color: C.textDim }}>Source:</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: C.bg, color: C.pink, border: `1px solid ${C.border}` }}>{s.view}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Guidelines note */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-2" style={{ color: C.text }}>Deck Guidelines Compliance</h3>
        <div className="grid grid-cols-2 gap-3 text-xs">
          {[
            { rule: '10 slides max', status: '✓ Exactly 10 slides' },
            { rule: 'Min font size 14', status: '✓ Use 14pt+ in final deck' },
            { rule: 'Title = key message', status: '✓ Each title states the message' },
            { rule: 'No fellow name', status: '✓ Name not included anywhere' },
            { rule: 'Color-blind safe', status: '✓ Uses pink/emerald/amber (not red/green)' },
            { rule: 'Hyperlinked artefacts', status: '✓ Link to this app + report' },
          ].map((g, i) => (
            <div key={i} className="flex items-center gap-2 rounded-lg p-2" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: C.emerald }} />
              <div>
                <div className="font-medium" style={{ color: C.textSec }}>{g.rule}</div>
                <div style={{ color: C.textDim }}>{g.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// PROBLEM DEFINITION VIEW (Part 4) — auto-generated from discovery data
// ============================================================================
function ProblemDefinitionView() {
  const [deliverable, setDeliverable] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/insights/deliverable')
      .then(r => r.json())
      .then(json => { setDeliverable(json.deliverable); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  if (!deliverable) return <div className="text-center py-20" style={{ color: C.textDim }}>No data yet.</div>

  const pd = deliverable.problemDefinition
  const top = deliverable.topOpportunity

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="rounded-xl p-5" style={{ background: `linear-gradient(135deg, ${C.card} 0%, ${C.bg} 100%)`, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}>
        <div className="flex items-center gap-2 mb-2">
          <ClipboardList className="w-5 h-5" style={{ color: C.pink }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.pink }}>Part 4 — Problem Definition</span>
        </div>
        <h2 className="text-xl font-bold mb-2" style={{ color: C.text }}>{top.label}</h2>
        <p className="text-sm" style={{ color: C.textSec }}>
          Auto-generated from {top.reviewCount} reviews · Solvability {top.solvability}/10 · Top segment: {top.topSegment ? prettify(top.topSegment.segment) : 'N/A'} ({top.topSegment?.pct}%)
        </p>
      </div>

      {/* Evolution flow: Metric → Outcome → Discovery → Research → Problem */}
      <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-3" style={{ color: C.text }}>Thinking Evolution</h3>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {pd.evolution.map((stage: any, i: number) => (
            <div key={i} className="flex items-center gap-2 flex-shrink-0">
              <div className="rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, minWidth: '160px' }}>
                <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: C.pink }}>{stage.stage}</div>
                <div className="text-xs" style={{ color: C.textSec }}>{stage.detail}</div>
              </div>
              {i < pd.evolution.length - 1 && <ArrowRight className="w-4 h-4 flex-shrink-0" style={{ color: C.textDim }} />}
            </div>
          ))}
        </div>
      </div>

      {/* Problem definition grid */}
      <div className="grid grid-cols-2 gap-4">
        <DefCard label="Target User Segment" content={pd.targetSegment} evidence={pd.segmentEvidence} icon={Users} />
        <DefCard label="Product Outcome" content={pd.productOutcome} icon={Target} />
        <DefCard label="Root Cause" content={pd.rootCause} icon={AlertTriangle} fullWidth />
        <DefCard label="Existing User Workarounds" content={pd.existingWorkarounds.join(' · ')} icon={ExternalLink} fullWidth />
        <DefCard label="Why It Creates User Value" content={pd.userValue} icon={CheckCircle2} fullWidth />
        <DefCard label="Why It Makes Business Sense" content={pd.businessValue} icon={TrendingUp} fullWidth />
      </div>

      {/* Evidence */}
      {pd.evidence && pd.evidence.length > 0 && (
        <div className="rounded-xl p-5" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
          <h3 className="font-bold mb-3 flex items-center gap-2" style={{ color: C.text }}>
            <Quote className="w-4 h-4" style={{ color: C.pink }} /> Evidence
          </h3>
          <div className="space-y-2">
            {pd.evidence.map((v: any, i: number) => (
              <div key={i} className="text-sm rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
                <p className="italic" style={{ color: C.textSec }}>"{v.text}"</p>
                <span className="text-xs mt-1 inline-block" style={{ color: C.textDim }}>— {v.source}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function DefCard({ label, content, evidence, icon: Icon, fullWidth }: { label: string; content: string; evidence?: string; icon: any; fullWidth?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl p-5 ${fullWidth ? 'col-span-2' : ''}`}
      style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4" style={{ color: C.pink }} />
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.textDim }}>{label}</span>
      </div>
      <p className="text-sm leading-relaxed" style={{ color: C.textSec }}>{content}</p>
      {evidence && <p className="text-xs mt-2 pt-2" style={{ borderTop: `1px solid ${C.border}`, color: C.textDim }}>📊 {evidence}</p>}
    </motion.div>
  )
}

// ============================================================================
// SUCCESS METRICS VIEW (Part 6)
// ============================================================================
function SuccessMetricsView() {
  const [deliverable, setDeliverable] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/insights/deliverable')
      .then(r => r.json())
      .then(json => { setDeliverable(json.deliverable); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  if (!deliverable) return <div className="text-center py-20" style={{ color: C.textDim }}>No data yet.</div>

  const sm = deliverable.successMetrics

  return (
    <div className="max-w-5xl space-y-6">
      <div className="rounded-xl p-5" style={{ background: `linear-gradient(135deg, ${C.card} 0%, ${C.bg} 100%)`, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}>
        <div className="flex items-center gap-2 mb-2">
          <Gauge className="w-5 h-5" style={{ color: C.pink }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.pink }}>Part 6 — Success Metrics</span>
        </div>
        <h2 className="text-xl font-bold mb-1" style={{ color: C.text }}>Define Success</h2>
        <p className="text-sm" style={{ color: C.textSec }}>Primary metric, leading indicators, and guardrails for the top opportunity</p>
      </div>

      {/* Primary metric */}
      <div className="rounded-xl p-6" style={{ background: `linear-gradient(135deg, ${C.pink} 0%, ${C.pinkDim} 100%)` }}>
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-5 h-5 text-white" />
          <span className="text-xs font-semibold uppercase tracking-wider text-white/80">Primary Metric</span>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{sm.primary.name}</h3>
        <p className="text-sm text-white/90 mb-3">{sm.primary.definition}</p>
        <div className="flex items-center gap-4 text-xs">
          <div className="bg-white/15 rounded px-2 py-1 text-white">🎯 Target: {sm.primary.target}</div>
        </div>
        <p className="text-xs text-white/70 mt-2">{sm.primary.rationale}</p>
      </div>

      {/* Leading indicators */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Leading Indicators</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>These move first if the solution works</p>
        <div className="space-y-3">
          {sm.leading.map((m: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-lg p-4"
              style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderLeft: `3px solid ${C.emerald}` }}
            >
              <div className="flex items-start justify-between mb-1">
                <div className="font-semibold text-sm" style={{ color: C.text }}>{m.name}</div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: C.emerald }}>{m.target}</span>
              </div>
              <div className="text-xs mb-1" style={{ color: C.textSec }}>{m.definition}</div>
              <div className="text-[11px]" style={{ color: C.textDim }}>💡 {m.rationale}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Guardrails */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-1" style={{ color: C.text }}>Guardrail Metrics</h3>
        <p className="text-sm mb-4" style={{ color: C.textDim }}>These must not move negatively</p>
        <div className="space-y-3">
          {sm.guardrails.map((m: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="rounded-lg p-4"
              style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderLeft: `3px solid ${C.amber}` }}
            >
              <div className="flex items-start justify-between mb-1">
                <div className="font-semibold text-sm" style={{ color: C.text }}>{m.name}</div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: 'rgba(245,158,11,0.1)', color: C.amber }}>{m.threshold}</span>
              </div>
              <div className="text-xs mb-1" style={{ color: C.textSec }}>{m.definition}</div>
              <div className="text-[11px]" style={{ color: C.textDim }}>⚠️ {m.rationale}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ============================================================================
// RISKS & MITIGATION VIEW (Part 7)
// ============================================================================
function RisksView() {
  const [deliverable, setDeliverable] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/insights/deliverable')
      .then(r => r.json())
      .then(json => { setDeliverable(json.deliverable); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  if (!deliverable) return <div className="text-center py-20" style={{ color: C.textDim }}>No data yet.</div>

  const risks = deliverable.risks
  const impactColor: Record<string, string> = { High: C.red, Medium: C.amber, Low: C.emerald }

  return (
    <div className="max-w-5xl space-y-6">
      <div className="rounded-xl p-5" style={{ background: `linear-gradient(135deg, ${C.card} 0%, ${C.bg} 100%)`, border: `1px solid ${C.border}`, borderLeft: `4px solid ${C.pink}` }}>
        <div className="flex items-center gap-2 mb-2">
          <ShieldAlert className="w-5 h-5" style={{ color: C.pink }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: C.pink }}>Part 7 — Risks & Mitigation</span>
        </div>
        <h2 className="text-xl font-bold mb-1" style={{ color: C.text }}>Why This Might Fail</h2>
        <p className="text-sm" style={{ color: C.textSec }}>{risks.length} risks identified for the top opportunity: {deliverable.topOpportunity.label}</p>
      </div>

      <div className="space-y-4">
        {risks.map((r: any, i: number) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="rounded-xl p-5"
            style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>{i + 1}</span>
                <h3 className="font-semibold text-sm" style={{ color: C.text }}>{r.risk}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: (impactColor[r.impact] || C.textDim) + '20', color: impactColor[r.impact] || C.textDim }}>
                  Impact: {r.impact}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ backgroundColor: (impactColor[r.likelihood] || C.textDim) + '20', color: impactColor[r.likelihood] || C.textDim }}>
                  Likelihood: {r.likelihood}
                </span>
              </div>
            </div>
            <div className="mb-3 text-xs" style={{ color: C.textSec }}>
              <span className="font-semibold" style={{ color: C.textDim }}>Why it matters: </span>{r.why}
            </div>
            <div className="rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}`, borderLeft: `3px solid ${C.emerald}` }}>
              <div className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: C.emerald }}>Mitigation</div>
              <div className="text-xs leading-relaxed" style={{ color: C.textSec }}>{r.mitigation}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ============================================================================
// REPORTS VIEW — generate and download PM fellowship report
// ============================================================================
function ReportsView() {
  const [report, setReport] = useState<{ markdown: string; stats: any; generatedAt: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

  useEffect(() => {
    fetch('/api/reports')
      .then(r => r.json())
      .then(json => { setReport(json.report); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const handleCopy = () => {
    if (!report) return
    navigator.clipboard.writeText(report.markdown)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (!report) return
    const blob = new Blob([report.markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `myntra-discovery-report-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
    setDownloaded(true)
    setTimeout(() => setDownloaded(false), 2000)
  }

  if (loading) {
    return <div className="flex justify-center py-20"><RefreshCw className="w-8 h-8 animate-spin" style={{ color: C.pink }} /></div>
  }
  if (!report) {
    return <div className="text-center py-20" style={{ color: C.textDim }}>No report data yet.</div>
  }

  const s = report.stats

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FileDown className="w-5 h-5" style={{ color: C.pink }} />
            <span className="text-xs font-medium" style={{ color: C.textDim }}>
              Generated {new Date(report.generatedAt).toLocaleString()}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition"
            style={{ backgroundColor: copied ? C.emerald : C.card, color: copied ? '#fff' : C.text, border: `1px solid ${copied ? C.emerald : C.border}` }}
          >
            {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy MD'}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition text-white"
            style={{ backgroundColor: downloaded ? C.emerald : C.pink, boxShadow: `0 4px 12px ${C.pinkGlow}` }}
          >
            {downloaded ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            {downloaded ? 'Downloaded!' : 'Download .md'}
          </button>
        </div>
      </div>

      {/* Report preview */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl p-6"
        style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
      >
        <h2 className="text-lg font-bold mb-4" style={{ color: C.text }}>Report Preview</h2>
        <div
          className="text-sm leading-relaxed overflow-y-auto"
          style={{ color: C.textSec, maxHeight: '500px', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '12px' }}
        >
          {report.markdown}
        </div>
      </motion.div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard icon={MessageSquare} label="Reviews" value={s.totalReviews} sub="analyzed" color="pink" />
        <StatCard icon={Target} label="Opportunities" value={s.opportunities} sub="ranked" color="emerald" />
        <StatCard icon={Hash} label="Bookmark Rate" value={`${s.bookmarkRate}%`} sub="aspirational" color="amber" />
        <StatCard icon={CheckCircle2} label="Metric Relevant" value={`${s.metricRelevantPct}%`} sub={`${s.metricRelevantCount} reviews`} color="blue" />
      </div>

      {/* Report sections */}
      <div className="rounded-xl p-6" style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}>
        <h3 className="font-bold mb-3" style={{ color: C.text }}>Report Sections</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { n: '1', title: 'Executive Summary', desc: 'Top findings and key metrics' },
            { n: '2', title: 'Business Metric Decomposition', desc: 'Funnel breakdown mapping' },
            { n: '3', title: 'Discovery Engine Findings', desc: 'Sentiment + ranked blockers with verbatims' },
            { n: '4', title: 'User Workaround Patterns', desc: 'What users do outside the app' },
            { n: '5', title: 'Intent Type Analysis', desc: 'Genuine intent vs bookmarking' },
            { n: '6', title: 'Segment Insights', desc: 'Behavior by user segment' },
            { n: '7', title: 'Methodology', desc: 'How the engine works' },
            { n: '8', title: 'Recommended Next Steps', desc: 'PM fellowship action items' },
          ].map((sec, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg p-3" style={{ backgroundColor: C.bg, border: `1px solid ${C.border}` }}>
              <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ backgroundColor: C.pinkGlow, color: C.pink }}>{sec.n}</span>
              <div>
                <div className="text-sm font-medium" style={{ color: C.text }}>{sec.title}</div>
                <div className="text-xs" style={{ color: C.textDim }}>{sec.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2 }}
      className="rounded-xl p-5 transition"
      style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
    >
      <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-3" style={{ backgroundColor: c.bg }}>
        <Icon className="w-5 h-5" style={{ color: c.text }} />
      </div>
      <div className="text-2xl font-bold" style={{ color: C.text }}>{value}</div>
      <div className="text-sm font-medium mt-0.5" style={{ color: C.textSec }}>{label}</div>
      <div className="text-xs mt-1" style={{ color: C.textDim }}>{sub}</div>
    </motion.div>
  )
}

function TrendCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: any; sub: string; color: string }) {
  const colorMap: Record<string, { bg: string; text: string }> = {
    pink: { bg: C.pinkGlow, text: C.pink },
    emerald: { bg: 'rgba(16,185,129,0.1)', text: C.emerald },
    blue: { bg: 'rgba(59,130,246,0.1)', text: C.blue },
    amber: { bg: 'rgba(245,158,11,0.1)', text: C.amber },
  }
  const c = colorMap[color] || colorMap.pink
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2 }}
      className="rounded-xl p-5"
      style={{ backgroundColor: C.card, border: `1px solid ${C.border}` }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: c.bg }}>
          <Icon className="w-5 h-5" style={{ color: c.text }} />
        </div>
      </div>
      <div className="text-2xl font-bold" style={{ color: C.text }}>{value}</div>
      <div className="text-sm font-medium mt-0.5" style={{ color: C.textSec }}>{label}</div>
      <div className="text-xs mt-1" style={{ color: C.textDim }}>{sub}</div>
    </motion.div>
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
