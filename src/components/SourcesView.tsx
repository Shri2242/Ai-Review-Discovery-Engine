'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Database, Upload, Play, Pause, Trash2, Plus, RefreshCw, CheckCircle2, AlertCircle, Clock, History, Zap, ChevronDown, ChevronRight, Sparkles, FileText, FileJson } from 'lucide-react'

// ============================================================================
// Types
// ============================================================================
interface SourceConfig {
  source: string
  name: string
  icon: string
  desc: string
  method: string
  count: number
  enabled: boolean
}

interface RunLog {
  source: string
  status: 'success' | 'failed' | 'partial'
  fetched: number
  new: number
  duplicate: number
  error?: string
  timestamp: string
}

interface ToastMsg {
  title: string
  description?: string
  variant?: 'default' | 'destructive'
}

// ============================================================================
// Presets (adapted for Myntra)
// ============================================================================
const PRESETS = [
  {
    label: 'Myntra · Google Play',
    description: 'Pull newest reviews from the Myntra Android app on Google Play.',
    sourceType: 'google_play',
    name: 'Myntra — Google Play Reviews',
    icon: '🤖',
    config: { appId: 'com.myntra.android', lang: 'en', country: 'in' },
  },
  {
    label: 'Myntra · App Store',
    description: 'Pull newest reviews from the Myntra iOS app on the App Store.',
    sourceType: 'app_store',
    name: 'Myntra — App Store Reviews',
    icon: '🍎',
    config: { appId: '902395293', country: 'in' },
  },
  {
    label: 'r/myntra · Reddit',
    description: 'Crawl newest posts and top comments from the r/myntra subreddit.',
    sourceType: 'reddit',
    name: 'r/myntra — Reddit Posts',
    icon: '🗣️',
    config: { subreddit: 'myntra', sort: 'new' },
  },
]

const DEFAULT_SOURCES: SourceConfig[] = [
  { source: 'reddit', name: 'r/myntra — Reddit Posts', icon: '🗣️', desc: 'Posts from r/myntra and r/IndianFashionAddicts', method: 'Public JSON API', count: 0, enabled: true },
  { source: 'google_play', name: 'Myntra — Google Play Reviews', icon: '🤖', desc: 'Newest Android app reviews', method: 'google-play-scraper', count: 0, enabled: true },
  { source: 'app_store', name: 'Myntra — App Store Reviews', icon: '🍎', desc: 'Newest iOS app reviews', method: 'app-store-scraper', count: 0, enabled: true },
  { source: 'youtube', name: 'YouTube — Myntra Comments', icon: '▶️', desc: 'Comments on Myntra haul/review videos', method: 'Web scraping', count: 0, enabled: true },
  { source: 'quora', name: 'Quora — Myntra Q&A', icon: '❓', desc: 'Questions about Myntra shopping', method: 'Web scraping', count: 0, enabled: true },
  { source: 'trustpilot', name: 'Trustpilot — Myntra Reviews', icon: '⭐', desc: 'Service reviews on Trustpilot', method: 'Web scraping', count: 0, enabled: true },
]

const SAMPLE_CSV = `text,rating,source,author,title
"Saved 3 anarkalis for my cousin wedding but the size chart made no sense. Ended up buying from a local store.",2,google_play,priya_shopping,Size chart confusion
"The wishlist is useless once it goes above 20 items. You can't sort, can't filter, can't compare.",1,app_store,frustrated_shopper,Wishlist is broken
"I keep adding kurtis to my wishlist hoping I'll figure out the size later, then I just forget about them.",3,google_play,ananya_r,Wishlist but never buy`

// ============================================================================
// Helpers
// ============================================================================
function relativeTime(iso: string | null): string {
  if (!iso) return 'never'
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return 'never'
  const diff = Date.now() - then
  const sec = Math.floor(diff / 1000)
  if (sec < 0) return 'just now'
  if (sec < 60) return `${sec}s ago`
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.floor(hr / 24)
  return `${day}d ago`
}

function statusStyle(status: string | null | undefined) {
  switch (status) {
    case 'success': return { dot: 'bg-emerald-500', label: 'Success', color: 'text-emerald-600', bg: 'bg-emerald-50' }
    case 'partial': return { dot: 'bg-amber-500', label: 'Partial', color: 'text-amber-600', bg: 'bg-amber-50' }
    case 'failed': return { dot: 'bg-red-500', label: 'Failed', color: 'text-red-600', bg: 'bg-red-50' }
    default: return { dot: 'bg-gray-400', label: 'Never run', color: 'text-gray-500', bg: 'bg-gray-50' }
  }
}

// ============================================================================
// Main SourcesView — adapted from ReviewPulse
// ============================================================================
export function SourcesView({ onRefresh }: { onRefresh: () => void }) {
  const [sources, setSources] = useState<SourceConfig[]>(DEFAULT_SOURCES)
  const [loading, setLoading] = useState(true)
  const [runningAll, setRunningAll] = useState(false)
  const [runningId, setRunningId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [pulling, setPulling] = useState(false)
  const [runLogs, setRunLogs] = useState<RunLog[]>([])
  const [toast, setToast] = useState<ToastMsg | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [csvText, setCsvText] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState<any>(null)

  // Toast helper
  const showToast = (msg: ToastMsg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 4000)
  }

  const refresh = useCallback(async () => {
    // Retry up to 3 times with delay — handles server recompilation window
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const res = await fetch('/api/collect', { cache: 'no-store' })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const json = await res.json()
        const collectors = json.collectors || []
        // Merge API data with default sources
        setSources(prev => prev.map(s => {
          const apiData = collectors.find((c: any) => c.source === s.source)
          return apiData ? { ...s, count: apiData.count || 0 } : s
        }))
        setLoading(false) // ✓ Success — stop loading
        return // Success — exit retry loop
      } catch (e: any) {
        console.error(`Sources fetch attempt ${attempt} failed:`, e.message)
        if (attempt < 3) {
          // Wait 2s before retrying (server might be recompiling)
          await new Promise(r => setTimeout(r, 2000))
        } else {
          // All retries failed — show error but don't crash
          setLoading(false) // ✓ Stop loading even on error
          showToast({ title: 'Failed to load sources', description: 'Server may be recompiling. Please wait and retry.', variant: 'destructive' })
        }
      }
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const enabledCount = sources.filter(s => s.enabled).length
  const totalCollected = sources.reduce((acc, s) => acc + s.count, 0)
  const lastActivity = useMemo(() => {
    const logs = runLogs.filter(l => l.timestamp)
    if (logs.length === 0) return 'never'
    const ts = logs.map(l => new Date(l.timestamp).getTime()).sort((a, b) => b - a)[0]
    return ts ? relativeTime(new Date(ts).toISOString()) : 'never'
  }, [runLogs])

  // ---- Actions ----
  const runOne = async (source: SourceConfig) => {
    setRunningId(source.source)
    try {
      const res = await fetch('/api/collect', { method: 'POST' })
      const json = await res.json()
      const bySource = json.bySource || {}
      const count = bySource[source.source] || 0
      const log: RunLog = {
        source: source.source,
        status: count > 0 ? 'success' : 'partial',
        fetched: count,
        new: json.inserted || 0,
        duplicate: json.duplicates || 0,
        timestamp: new Date().toISOString(),
      }
      setRunLogs(prev => [log, ...prev])
      showToast({
        title: `Run complete · ${source.name}`,
        description: `Fetched ${count} · ${json.inserted || 0} new · ${json.duplicates || 0} duplicate.`,
      })
      await refresh()
      onRefresh()
    } catch (e: any) {
      showToast({ title: `Run failed · ${source.name}`, description: e.message, variant: 'destructive' })
    } finally {
      setRunningId(null)
    }
  }

  const runAll = async () => {
    setRunningAll(true)
    try {
      const res = await fetch('/api/collect', { method: 'POST' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      const log: RunLog = {
        source: 'all',
        status: json.errors?.length > 0 ? 'partial' : 'success',
        fetched: json.collected || 0,
        new: json.inserted || 0,
        duplicate: json.duplicates || 0,
        timestamp: new Date().toISOString(),
      }
      setRunLogs(prev => [log, ...prev])
      showToast({
        title: 'Pull Complete',
        description: `Pulled ${json.collected || 0} reviews · ${json.inserted || 0} new · ${json.duplicates || 0} duplicate. Dashboard updated.`,
      })
      await refresh()
      onRefresh()
    } catch (e: any) {
      showToast({ title: 'Run all failed', description: e.message, variant: 'destructive' })
    } finally {
      setRunningAll(false)
    }
  }

  const handlePullNewReviews = async () => {
    setPulling(true)
    try {
      const res = await fetch('/api/collect', { method: 'POST' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      showToast({
        title: 'Pull Complete',
        description: `Pulled ${json.collected || 0} reviews. Dashboard updated.`,
      })
      await refresh()
      onRefresh()
    } catch (e: any) {
      showToast({ title: 'Failed to pull reviews', description: e.message, variant: 'destructive' })
    } finally {
      setPulling(false)
    }
  }

  const toggleEnabled = (source: SourceConfig) => {
    setSources(prev => prev.map(s => s.id === source.source ? { ...s, enabled: !s.enabled } : s))
    showToast({
      title: source.enabled ? `Paused · ${source.name}` : `Enabled · ${source.name}`,
      description: source.enabled ? 'Collector paused.' : 'Collector enabled.',
    })
  }

  const deleteSource = (source: SourceConfig) => {
    setSources(prev => prev.filter(s => s.source !== source.source))
    showToast({ title: `Deleted · ${source.name}`, description: 'Collector removed.' })
  }

  const handleUpload = async () => {
    if (!csvText.trim()) return
    setUploading(true)
    try {
      const res = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv: csvText }),
      })
      const json = await res.json()
      setUploadResult(json)
      showToast({
        title: 'Upload complete',
        description: `${json.inserted || 0} inserted · ${json.duplicates || 0} duplicates · ${json.errors || 0} errors`,
      })
      onRefresh()
    } catch (e: any) {
      showToast({ title: 'Upload failed', description: e.message, variant: 'destructive' })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm rounded-xl p-4 shadow-lg" style={{
          backgroundColor: toast.variant === 'destructive' ? '#FEF2F2' : '#F0FDF4',
          border: `1px solid ${toast.variant === 'destructive' ? '#FECACA' : '#BBF7D0'}`,
        }}>
          <div className="flex items-start gap-2">
            <span className="text-sm">{toast.variant === 'destructive' ? '❌' : '✓'}</span>
            <div>
              <div className="text-sm font-semibold" style={{ color: toast.variant === 'destructive' ? '#991B1B' : '#166534' }}>{toast.title}</div>
              {toast.description && <div className="text-xs mt-0.5" style={{ color: toast.variant === 'destructive' ? '#7F1D1D' : '#15803D' }}>{toast.description}</div>}
            </div>
            <button onClick={() => setToast(null)} className="ml-auto text-gray-400 hover:text-gray-600">✕</button>
          </div>
        </div>
      )}

      <Tabs defaultValue="auto">
        <TabsList className="bg-white border border-gray-200">
          <TabsTrigger value="auto" className="gap-1.5 data-[state=active]:bg-pink-50 data-[state=active]:text-pink-600">
            <Database className="h-3.5 w-3.5" /> Automated Sources
          </TabsTrigger>
          <TabsTrigger value="manual" className="gap-1.5 data-[state=active]:bg-pink-50 data-[state=active]:text-pink-600">
            <Upload className="h-3.5 w-3.5" /> Manual Upload
          </TabsTrigger>
        </TabsList>

        {/* ==================== TAB 1: Automated ==================== */}
        <TabsContent value="auto" className="mt-4 space-y-6">
          {/* Pull Reviews Banner */}
          <div className="relative overflow-hidden rounded-xl border border-pink-200 bg-gradient-to-r from-pink-50 via-pink-25 to-transparent p-5">
            <div className="absolute right-0 top-0 -mr-6 -mt-6 h-24 w-24 rounded-full bg-pink-100 blur-2xl" />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-pink-600 animate-pulse" />
                  <h4 className="font-semibold text-sm text-gray-900">Sync review feeds</h4>
                </div>
                <p className="text-xs text-gray-500 max-w-xl">
                  Pull latest reviews from Google Play, App Store, Reddit, YouTube, Quora, and Trustpilot — then automatically process with AI.
                </p>
              </div>
              <Button
                onClick={handlePullNewReviews}
                disabled={pulling}
                className="bg-pink-600 hover:bg-pink-700 text-white gap-2 font-medium shadow-md shadow-pink-200 shrink-0"
              >
                {pulling ? (
                  <><RefreshCw className="h-4 w-4 animate-spin" /> Pulling & Analyzing…</>
                ) : (
                  <><RefreshCw className="h-4 w-4" /> Pull New Reviews Now</>
                )}
              </Button>
            </div>
          </div>

          {/* Summary tiles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <SummaryTile label="Collectors" value={sources.length} icon={<Database className="h-3.5 w-3.5" />} />
            <SummaryTile label="Enabled" value={enabledCount} accent="green" icon={<Play className="h-3.5 w-3.5" />} />
            <SummaryTile label="Total collected" value={totalCollected} accent="blue" icon={<Zap className="h-3.5 w-3.5" />} />
            <SummaryTile label="Last activity" value={lastActivity} accent="amber" icon={<Clock className="h-3.5 w-3.5" />} />
          </div>

          {/* Quick presets */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-semibold text-sm text-gray-900">Quick presets</h3>
              <p className="text-xs text-gray-500">One-click setup for Myntra collectors.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PRESETS.map((p) => (
                <button key={p.label} type="button" onClick={() => showToast({ title: `Preset · ${p.label}`, description: 'Source already configured below.' })} className="group text-left">
                  <Card className="h-full border-gray-200 bg-white p-4 transition hover:border-pink-300 hover:shadow-md">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-pink-50 text-lg">{p.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-gray-900 truncate">{p.label}</div>
                        <div className="text-[11px] text-gray-500">{p.sourceType}</div>
                      </div>
                      <Plus className="h-4 w-4 text-gray-400 group-hover:text-pink-600" />
                    </div>
                    <p className="mt-2 text-[11px] text-gray-500 leading-relaxed">{p.description}</p>
                  </Card>
                </button>
              ))}
            </div>
          </div>

          {/* Configured sources */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm text-gray-900">Configured sources</h3>
                <p className="text-xs text-gray-500">Manage your data collectors and view run history.</p>
              </div>
              <Button onClick={runAll} disabled={runningAll} size="sm" className="bg-pink-600 hover:bg-pink-700 text-white gap-1.5">
                {runningAll ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                Run All Enabled
              </Button>
            </div>

            {loading ? (
              <div className="flex justify-center py-10">
                <RefreshCw className="h-6 w-6 animate-spin text-pink-600" />
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {sources.map((source) => {
                  const isExpanded = expandedId === source.source
                  const isRunning = runningId === source.source
                  const logs = runLogs.filter(l => l.source === source.source || l.source === 'all')
                  const st = statusStyle(logs[0]?.status)
                  return (
                    <Card key={source.source} className="border-gray-200 bg-white p-5">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50 text-xl">{source.icon}</div>
                          <div>
                            <div className="font-semibold text-sm text-gray-900">{source.name}</div>
                            <div className="text-[11px] text-gray-500">{source.method}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${source.enabled ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                          <span className="text-[10px] font-medium" style={{ color: source.enabled ? '#10B981' : '#9CA3AF' }}>
                            {source.enabled ? 'ENABLED' : 'PAUSED'}
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-gray-500 mb-3">{source.desc}</p>

                      {/* Last run status */}
                      <div className={`flex items-center justify-between mb-3 py-2 px-3 rounded-lg ${st.bg}`}>
                        <div className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                          <span className={`text-[11px] font-medium ${st.color}`}>{st.label}</span>
                        </div>
                        <span className="text-[11px] text-gray-500">
                          {logs[0] ? `${logs[0].fetched} fetched` : 'Not run yet'}
                        </span>
                      </div>

                      {/* Stats row */}
                      <div className="grid grid-cols-3 gap-2 mb-3 py-3 border-t border-b border-gray-100">
                        <div className="text-center">
                          <div className="text-lg font-bold text-gray-900">{source.count}</div>
                          <div className="text-[10px] text-gray-400">collected</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[11px] font-medium text-gray-600">Daily · 10 AM</div>
                          <div className="text-[10px] text-gray-400">schedule</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">
                            {source.count > 0 ? Math.round((source.count / Math.max(totalCollected, 1)) * 100) : 0}%
                          </div>
                          <div className="text-[10px] text-gray-400">of total</div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 mb-2">
                        <Button
                          onClick={() => runOne(source)}
                          disabled={isRunning || !source.enabled}
                          size="sm"
                          variant="outline"
                          className="flex-1 gap-1.5 border-pink-200 text-pink-600 hover:bg-pink-50"
                        >
                          {isRunning ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                          Run Now
                        </Button>
                        <Button
                          onClick={() => toggleEnabled(source)}
                          size="sm"
                          variant="ghost"
                          className="px-2.5 text-gray-500 hover:text-gray-700"
                        >
                          {source.enabled ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </Button>
                        <Button
                          onClick={() => deleteSource(source)}
                          size="sm"
                          variant="ghost"
                          className="px-2.5 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      {/* Expandable run history */}
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : source.source)}
                        className="w-full flex items-center gap-1 text-[11px] text-gray-500 hover:text-gray-700 pt-1"
                      >
                        {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                        <History className="h-3 w-3" />
                        Recent runs ({logs.length})
                      </button>
                      {isExpanded && (
                        <div className="mt-2 space-y-1">
                          {logs.length === 0 ? (
                            <div className="text-[11px] text-gray-400 py-2">No runs yet.</div>
                          ) : (
                            logs.slice(0, 5).map((log, i) => (
                              <div key={i} className="flex items-center justify-between text-[11px] py-1 px-2 rounded bg-gray-50">
                                <div className="flex items-center gap-2">
                                  <span className={`w-1.5 h-1.5 rounded-full ${statusStyle(log.status).dot}`} />
                                  <span className={statusStyle(log.status).color}>{statusStyle(log.status).label}</span>
                                </div>
                                <span className="text-gray-500">{log.fetched} fetched · {log.new} new</span>
                                <span className="text-gray-400">{relativeTime(log.timestamp)}</span>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        </TabsContent>

        {/* ==================== TAB 2: Manual Upload ==================== */}
        <TabsContent value="manual" className="mt-4 space-y-6">
          <Card className="border-gray-200 bg-white p-6">
            <div className="mb-4">
              <h3 className="font-semibold text-sm text-gray-900 flex items-center gap-2">
                <Upload className="h-4 w-4 text-pink-600" /> Paste CSV or JSON
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Paste review data in CSV format. Required columns: text, rating, source, author, title
              </p>
            </div>

            <Textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="text,rating,source,author,title&#10;Saved 3 anarkalis but size chart was confusing,2,google_play,priya,Size confusion"
              className="min-h-[200px] font-mono text-xs border-gray-200"
            />

            <div className="mt-3 flex items-center justify-between">
              <button
                onClick={() => setCsvText(SAMPLE_CSV)}
                className="text-xs text-pink-600 hover:underline"
              >
                Load sample CSV
              </button>
              <Button
                onClick={handleUpload}
                disabled={!csvText.trim() || uploading}
                className="bg-pink-600 hover:bg-pink-700 text-white gap-2"
              >
                {uploading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                Upload & Analyze
              </Button>
            </div>

            {uploadResult && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-emerald-50 p-3 text-center">
                  <div className="text-lg font-bold text-emerald-600">{uploadResult.inserted || 0}</div>
                  <div className="text-[10px] text-gray-500">inserted</div>
                </div>
                <div className="rounded-lg bg-amber-50 p-3 text-center">
                  <div className="text-lg font-bold text-amber-600">{uploadResult.duplicates || 0}</div>
                  <div className="text-[10px] text-gray-500">duplicates</div>
                </div>
                <div className="rounded-lg bg-red-50 p-3 text-center">
                  <div className="text-lg font-bold text-red-600">{uploadResult.errors || 0}</div>
                  <div className="text-[10px] text-gray-500">errors</div>
                </div>
              </div>
            )}
          </Card>

          {/* CSV format guide */}
          <Card className="border-gray-200 bg-white p-5">
            <h4 className="font-semibold text-xs text-gray-900 mb-2 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-pink-600" /> CSV Format Guide
            </h4>
            <div className="space-y-1.5 text-[11px] text-gray-600">
              <div><code className="bg-gray-50 px-1.5 py-0.5 rounded text-pink-600">text</code> — The review text (required)</div>
              <div><code className="bg-gray-50 px-1.5 py-0.5 rounded text-pink-600">rating</code> — 1-5 star rating (optional)</div>
              <div><code className="bg-gray-50 px-1.5 py-0.5 rounded text-pink-600">source</code> — google_play, app_store, reddit, etc.</div>
              <div><code className="bg-gray-50 px-1.5 py-0.5 rounded text-pink-600">author</code> — Author name/handle (optional)</div>
              <div><code className="bg-gray-50 px-1.5 py-0.5 rounded text-pink-600">title</code> — Review title (optional)</div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ============================================================================
// SummaryTile helper
// ============================================================================
function SummaryTile({ label, value, accent, icon }: { label: string; value: any; accent?: string; icon: React.ReactNode }) {
  const accentColor = accent === 'green' ? 'text-emerald-600' : accent === 'blue' ? 'text-blue-600' : accent === 'amber' ? 'text-amber-600' : 'text-pink-600'
  return (
    <Card className="border-gray-200 bg-white p-3">
      <div className="flex items-center gap-2 mb-1">
        <span className={accentColor}>{icon}</span>
        <span className="text-[11px] text-gray-500">{label}</span>
      </div>
      <div className="text-xl font-bold text-gray-900">{value}</div>
    </Card>
  )
}
