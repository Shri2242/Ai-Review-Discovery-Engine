import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/insights/summary — automated weekly summary with trend detection
// Generates an executive brief from the analyzed reviews
export async function GET() {
  const reviews = await db.review.findMany({
    where: { processingStatus: 'completed' },
    orderBy: { reviewDate: 'desc' },
    select: {
      id: true,
      reviewText: true,
      sentiment: true,
      category: true,
      blockerType: true,
      userSegment: true,
      funnelStage: true,
      intentType: true,
      workaround: true,
      opportunity: true,
      reviewDate: true,
      rating: true,
      source: true,
      sourceLabel: true,
      metricRelevant: true,
    },
  })

  if (reviews.length === 0) {
    return NextResponse.json({ success: true, summary: null })
  }

  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)

  const thisWeek = reviews.filter(r => new Date(r.reviewDate) >= sevenDaysAgo)
  const lastWeek = reviews.filter(r => {
    const d = new Date(r.reviewDate)
    return d >= fourteenDaysAgo && d < sevenDaysAgo
  })

  // Sentiment trend
  const negThisWeek = thisWeek.filter(r => r.sentiment === 'negative').length
  const negLastWeek = lastWeek.filter(r => r.sentiment === 'negative').length
  const sentimentTrend = negThisWeek > negLastWeek ? 'worsening' : negThisWeek < negLastWeek ? 'improving' : 'stable'

  // Top categories this week
  const catCounts: Record<string, number> = {}
  for (const r of thisWeek) {
    if (r.category) catCounts[r.category] = (catCounts[r.category] || 0) + 1
  }
  const topCategories = Object.entries(catCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cat, count]) => ({ category: cat, count }))

  // Top blockers (all time)
  const blockerCounts: Record<string, { count: number; reviews: typeof reviews }> = {}
  for (const r of reviews) {
    if (!r.blockerType || r.blockerType === 'none') continue
    if (!blockerCounts[r.blockerType]) blockerCounts[r.blockerType] = { count: 0, reviews: [] }
    blockerCounts[r.blockerType].count++
    blockerCounts[r.blockerType].reviews.push(r)
  }

  const topBlockers = Object.entries(blockerCounts)
    .map(([blocker, { count, reviews: revs }]) => {
      // Extract top key phrases from workaround + opportunity fields
      const workarounds = revs.map(r => r.workaround).filter(Boolean)
      const opportunities = revs.map(r => r.opportunity).filter(Boolean)

      // Sample verbatims (most recent 3)
      const verbatims = revs
        .sort((a, b) => new Date(b.reviewDate).getTime() - new Date(a.reviewDate).getTime())
        .slice(0, 3)
        .map(r => ({ text: r.reviewText.slice(0, 200), source: r.sourceLabel, date: r.reviewDate }))

      // Segment distribution
      const segCounts: Record<string, number> = {}
      for (const r of revs) {
        if (r.userSegment) segCounts[r.userSegment] = (segCounts[r.userSegment] || 0) + 1
      }
      const topSegment = Object.entries(segCounts).sort((a, b) => b[1] - a[1])[0]

      return {
        blocker,
        label: blocker.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        count,
        pct: Math.round((count / reviews.length) * 100),
        verbatims,
        workarounds: workarounds.slice(0, 2),
        opportunities: opportunities.slice(0, 2),
        topSegment: topSegment ? { segment: topSegment[0], pct: Math.round((topSegment[1] / revs.length) * 100) } : null,
      }
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // Workaround patterns (what users do outside the app)
  const allWorkarounds = reviews.map(r => r.workaround).filter(Boolean)
  const workaroundPatterns = categorizeWorkarounds(allWorkarounds)

  // Intent distribution
  const intentCounts: Record<string, number> = {}
  for (const r of reviews) {
    if (r.intentType) intentCounts[r.intentType] = (intentCounts[r.intentType] || 0) + 1
  }
  const bookmarkRate = ((intentCounts.aspirational_bookmark || 0) / reviews.length) * 100

  // Metric-relevant count
  const metricRelevant = reviews.filter(r => r.metricRelevant).length

  // Generate executive summary text
  const topBlocker = topBlockers[0]
  const executiveSummary = `Analysis of ${reviews.length} user conversations across ${new Set(reviews.map(r => r.source)).size} sources reveals that "${topBlocker?.label || 'N/A'}" is the dominant conversion blocker, appearing in ${topBlocker?.count || 0} reviews (${topBlocker?.pct || 0}% of all feedback). Sentiment is ${sentimentTrend} week-over-week. ${Math.round(bookmarkRate)}% of wishlisted items appear to be aspirational bookmarks rather than genuine purchase intent, establishing a ceiling on achievable conversion. The highest-leverage opportunity (solvable without monetary incentives) addresses ${topBlocker?.label || 'fit uncertainty'} for ${topBlocker?.topSegment?.segment?.replace(/_/g, ' ') || 'occasion shoppers'}.`

  return NextResponse.json({
    success: true,
    summary: {
      totalReviews: reviews.length,
      thisWeekCount: thisWeek.length,
      lastWeekCount: lastWeek.length,
      sentimentTrend,
      negThisWeek,
      negLastWeek,
      executiveSummary,
      topCategories,
      topBlockers,
      workaroundPatterns,
      bookmarkRate: Math.round(bookmarkRate),
      metricRelevantCount: metricRelevant,
      metricRelevantPct: Math.round((metricRelevant / reviews.length) * 100),
      generatedAt: new Date().toISOString(),
    },
  })
}

function categorizeWorkarounds(workarounds: string[]): { pattern: string; count: number; examples: string[] }[] {
  const patterns: Record<string, string[]> = {
    'Visits physical store': ['store', 'shop', 'mall', 'local'],
    'Checks Instagram/social media': ['instagram', 'social', 'facebook', 'whatsapp'],
    'Watches YouTube reviews': ['youtube', 'video', 'haul'],
    'Asks friends/family': ['friend', 'mom', 'sister', 'wife', 'family', 'dm ', 'message'],
    'Checks competitor apps': ['zara', 'amazon', 'flipkart', 'ajio', 'competitor', 'elsewhere'],
    'Waits for sales': ['sale', 'wait', 'eors'],
  }

  const result: Record<string, string[]> = {}
  for (const w of workarounds) {
    const lower = w.toLowerCase()
    for (const [pattern, keywords] of Object.entries(patterns)) {
      if (keywords.some(k => lower.includes(k))) {
        if (!result[pattern]) result[pattern] = []
        result[pattern].push(w)
      }
    }
  }

  return Object.entries(result)
    .map(([pattern, examples]) => ({ pattern, count: examples.length, examples: examples.slice(0, 2) }))
    .sort((a, b) => b.count - a.count)
}
