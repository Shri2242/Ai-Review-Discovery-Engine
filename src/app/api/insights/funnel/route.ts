import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/insights/funnel — funnel health visualization
// Shows where users drop off from discovery to purchase
export async function GET() {
  const reviews = await db.review.findMany({
    where: { processingStatus: 'completed' },
    select: { funnelStage: true, sentiment: true, blockerType: true, userSegment: true },
  })

  if (reviews.length === 0) {
    return NextResponse.json({ success: true, funnel: [] })
  }

  // Define the funnel stages in order
  const stageOrder = ['discovery', 'consideration', 'wishlist_add', 'wishlist_revisit', 'decision', 'checkout', 'post_purchase']
  const stageLabels: Record<string, string> = {
    discovery: 'Discovery',
    consideration: 'Consideration',
    wishlist_add: 'Wishlist Add',
    wishlist_revisit: 'Wishlist Revisit',
    decision: 'Decision',
    checkout: 'Checkout',
    post_purchase: 'Post-Purchase',
  }

  // Count reviews per stage
  const stageCounts: Record<string, number> = {}
  for (const r of reviews) {
    if (r.funnelStage) stageCounts[r.funnelStage] = (stageCounts[r.funnelStage] || 0) + 1
  }

  // Build funnel data with drop-off rates
  const funnel = stageOrder
    .filter(stage => stageCounts[stage] !== undefined)
    .map((stage, i, arr) => {
      const count = stageCounts[stage] || 0
      const prevCount = i > 0 ? (stageCounts[arr[i - 1]] || 0) : count
      const dropOff = i > 0 ? Math.round(((prevCount - count) / prevCount) * 100) : 0
      const conversion = i > 0 ? Math.round((count / prevCount) * 100) : 100

      // Sentiment breakdown per stage
      const stageReviews = reviews.filter(r => r.funnelStage === stage)
      const negCount = stageReviews.filter(r => r.sentiment === 'negative').length
      const posCount = stageReviews.filter(r => r.sentiment === 'positive').length

      // Top blockers per stage
      const blockerCounts: Record<string, number> = {}
      for (const r of stageReviews) {
        if (r.blockerType && r.blockerType !== 'none') {
          blockerCounts[r.blockerType] = (blockerCounts[r.blockerType] || 0) + 1
        }
      }
      const topBlockers = Object.entries(blockerCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([blocker, count]) => ({ blocker, count }))

      return {
        stage,
        label: stageLabels[stage] || stage,
        count,
        pct: Math.round((count / reviews.length) * 100),
        dropOff,
        conversion,
        negCount,
        posCount,
        topBlockers,
      }
    })

  return NextResponse.json({
    success: true,
    funnel,
    totalReviews: reviews.length,
  })
}
