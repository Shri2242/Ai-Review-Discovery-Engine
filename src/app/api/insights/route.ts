import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/insights — aggregated analytics + opportunity ranking
// This is the core "beyond sentiment" layer: it quantifies and compares opportunities

export async function GET() {
  const total = await db.review.count()
  const completed = await db.review.count({ where: { processingStatus: 'completed' } })

  if (completed === 0) {
    return NextResponse.json({
      success: true,
      overview: { total, completed: 0, pending: total },
      opportunities: [],
      sentimentBreakdown: {},
      categoryBreakdown: {},
      segmentBreakdown: {},
      funnelBreakdown: {},
      blockerBreakdown: {},
      intentBreakdown: {},
      sourceBreakdown: {},
      message: 'No reviews processed yet. Run the AI pipeline first.',
    })
  }

  const reviews = await db.review.findMany({
    where: { processingStatus: 'completed' },
    select: {
      id: true,
      sentiment: true,
      category: true,
      priority: true,
      funnelStage: true,
      userSegment: true,
      intentType: true,
      blockerType: true,
      workaround: true,
      opportunity: true,
      source: true,
      sourceLabel: true,
      reviewText: true,
      summary: true,
      rating: true,
      reviewDate: true,
      metricRelevant: true,
    },
  })

  // --- Overview stats ---
  const sentimentBreakdown: Record<string, number> = {}
  const categoryBreakdown: Record<string, number> = {}
  const segmentBreakdown: Record<string, number> = {}
  const funnelBreakdown: Record<string, number> = {}
  const blockerBreakdown: Record<string, number> = {}
  const intentBreakdown: Record<string, number> = {}
  const sourceBreakdown: Record<string, number> = {}

  for (const r of reviews) {
    if (r.sentiment) sentimentBreakdown[r.sentiment] = (sentimentBreakdown[r.sentiment] || 0) + 1
    if (r.category) categoryBreakdown[r.category] = (categoryBreakdown[r.category] || 0) + 1
    if (r.userSegment) segmentBreakdown[r.userSegment] = (segmentBreakdown[r.userSegment] || 0) + 1
    if (r.funnelStage) funnelBreakdown[r.funnelStage] = (funnelBreakdown[r.funnelStage] || 0) + 1
    if (r.blockerType) blockerBreakdown[r.blockerType] = (blockerBreakdown[r.blockerType] || 0) + 1
    if (r.intentType) intentBreakdown[r.intentType] = (intentBreakdown[r.intentType] || 0) + 1
    if (r.source) sourceBreakdown[r.source] = (sourceBreakdown[r.source] || 0) + 1
  }

  // --- OPPORTUNITY RANKING (the differentiator) ---
  // Group by opportunity text, compute composite score, rank
  const opportunityGroups: Record<string, {
    reviews: typeof reviews
    category: string
    blockerType: string
  }> = {}

  for (const r of reviews) {
    if (!r.opportunity) continue
    const key = r.opportunity
    if (!opportunityGroups[key]) {
      opportunityGroups[key] = { reviews: [], category: r.category || 'other', blockerType: r.blockerType || 'none' }
    }
    opportunityGroups[key].reviews.push(r)
  }

  // Also group by blocker_type (more reliable grouping than free-text opportunity)
  const blockerGroups: Record<string, typeof reviews> = {}
  for (const r of reviews) {
    if (!r.blockerType || r.blockerType === 'none') continue
    if (!blockerGroups[r.blockerType]) blockerGroups[r.blockerType] = []
    blockerGroups[r.blockerType].push(r)
  }

  // Compute composite opportunity scores
  // Score = frequency (0-30) + funnel_specificity (0-30) + cross_source (0-20) + metric_relevance (0-20)
  const opportunities = Object.entries(blockerGroups).map(([blocker, revs]) => {
    const frequency = Math.min(30, (revs.length / reviews.length) * 100)

    // Funnel specificity: % of reviews in decision/consideration/wishlist stages
    const funnelSpecific = revs.filter(r =>
      r.funnelStage === 'decision' || r.funnelStage === 'consideration' || r.funnelStage === 'wishlist_revisit'
    ).length
    const funnelSpecificity = (funnelSpecific / revs.length) * 30

    // Cross-source corroboration
    const sources = new Set(revs.map(r => r.source)).size
    const crossSource = Math.min(20, sources * 5)

    // Metric relevance: % flagged as metric_relevant
    const metricRelevant = revs.filter(r => r.metricRelevant).length
    const metricScore = (metricRelevant / revs.length) * 20

    const compositeScore = frequency + funnelSpecificity + crossSource + metricScore

    // Solvability without money (heuristic: confidence/utility blockers score high, price/quality score low)
    const solvabilityMap: Record<string, number> = {
      fit_uncertainty: 9,
      size_confusion: 9,
      styling_doubt: 8,
      comparison_paralysis: 8,
      wishlist_overwhelm: 9,
      social_proof_absence: 7,
      quality_doubt: 5,
      price_anxiety: 3,
      delivery_concern: 2,
      none: 0,
    }
    const solvability = solvabilityMap[blocker] || 5

    // Sample verbatims (up to 3)
    const verbatims = revs.slice(0, 3).map(r => ({
      text: r.reviewText.slice(0, 200),
      source: r.source,
      sourceLabel: r.sourceLabel,
      id: r.id,
    }))

    // Segment skew (top segment)
    const segCounts: Record<string, number> = {}
    for (const r of revs) {
      if (r.userSegment) segCounts[r.userSegment] = (segCounts[r.userSegment] || 0) + 1
    }
    const topSegment = Object.entries(segCounts).sort((a, b) => b[1] - a[1])[0]

    return {
      blockerType: blocker,
      label: blocker.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      category: revs[0]?.category || 'other',
      reviewCount: revs.length,
      frequency: Math.round(frequency * 10) / 10,
      funnelSpecificity: Math.round(funnelSpecificity),
      crossSource: sources,
      metricRelevance: Math.round((metricRelevant / revs.length) * 100),
      compositeScore: Math.round(compositeScore * 10) / 10,
      solvability,
      impact: Math.round(compositeScore), // for 2x2 matrix
      topSegment: topSegment ? { segment: topSegment[0], count: topSegment[1], pct: Math.round((topSegment[1] / revs.length) * 100) } : null,
      verbatims,
      funnelStages: Object.entries(revs.reduce((acc, r) => {
        if (r.funnelStage) acc[r.funnelStage] = (acc[r.funnelStage] || 0) + 1
        return acc
      }, {} as Record<string, number>)),
    }
  }).sort((a, b) => b.compositeScore - a.compositeScore)

  return NextResponse.json({
    success: true,
    overview: {
      total,
      completed,
      pending: total - completed,
      metricRelevantCount: reviews.filter(r => r.metricRelevant).length,
    },
    opportunities,
    sentimentBreakdown,
    categoryBreakdown,
    segmentBreakdown,
    funnelBreakdown,
    blockerBreakdown,
    intentBreakdown,
    sourceBreakdown,
  })
}
