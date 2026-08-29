import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/insights/competitors — tracks mentions of competitor brands
// Answers brief Q6: "What information do users seek outside Myntra/AJIO before purchasing?"
export async function GET() {
  const reviews = await db.review.findMany({
    where: { processingStatus: 'completed' },
    select: {
      id: true,
      reviewText: true,
      title: true,
      sentiment: true,
      category: true,
      blockerType: true,
      userSegment: true,
      source: true,
      sourceLabel: true,
      reviewDate: true,
    },
    orderBy: { reviewDate: 'desc' },
  })

  if (reviews.length === 0) {
    return NextResponse.json({ success: true, competitors: [] })
  }

  // Define competitors to track
  const competitors = [
    { name: 'Zara', keywords: ['zara'] },
    { name: 'Amazon', keywords: ['amazon'] },
    { name: 'Flipkart', keywords: ['flipkart'] },
    { name: 'AJIO', keywords: ['ajio'] },
    { name: 'Nykaa', keywords: ['nykaa'] },
    { name: 'Local Store', keywords: ['local store', 'shop', 'mall', 'market'] },
    { name: 'Instagram', keywords: ['instagram', 'insta'] },
    { name: 'YouTube', keywords: ['youtube', 'video'] },
  ]

  const competitorData = competitors.map(comp => {
    const matching = reviews.filter(r => {
      const text = (r.reviewText + ' ' + (r.title || '')).toLowerCase()
      return comp.keywords.some(kw => text.includes(kw))
    })

    return {
      name: comp.name,
      mentionCount: matching.length,
      pct: Math.round((matching.length / reviews.length) * 100),
      sentimentBreakdown: {
        positive: matching.filter(r => r.sentiment === 'positive').length,
        negative: matching.filter(r => r.sentiment === 'negative').length,
        neutral: matching.filter(r => r.sentiment === 'neutral').length,
        mixed: matching.filter(r => r.sentiment === 'mixed').length,
      },
      topBlockers: getTopBlockers(matching),
      verbatims: matching.slice(0, 3).map(r => ({
        text: r.reviewText.slice(0, 200),
        source: r.sourceLabel,
        date: r.reviewDate,
      })),
    }
  }).filter(c => c.mentionCount > 0).sort((a, b) => b.mentionCount - a.mentionCount)

  return NextResponse.json({
    success: true,
    competitors: competitorData,
    totalReviews: reviews.length,
  })
}

function getTopBlockers(reviews: any[]): { blocker: string; count: number }[] {
  const counts: Record<string, number> = {}
  for (const r of reviews) {
    if (r.blockerType && r.blockerType !== 'none') {
      counts[r.blockerType] = (counts[r.blockerType] || 0) + 1
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([blocker, count]) => ({ blocker, count }))
}
