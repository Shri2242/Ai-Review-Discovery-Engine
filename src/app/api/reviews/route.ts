import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/reviews — paginated, filterable list of processed reviews
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const sentiment = searchParams.get('sentiment')
  const segment = searchParams.get('segment')
  const blocker = searchParams.get('blocker')
  const funnelStage = searchParams.get('funnel')
  const metricRelevant = searchParams.get('metricRelevant')
  const limit = parseInt(searchParams.get('limit') || '50')

  const where: any = { processingStatus: 'completed' }
  if (category) where.category = category
  if (sentiment) where.sentiment = sentiment
  if (segment) where.userSegment = segment
  if (blocker) where.blockerType = blocker
  if (funnelStage) where.funnelStage = funnelStage
  if (metricRelevant === 'true') where.metricRelevant = true

  const reviews = await db.review.findMany({
    where,
    orderBy: { reviewDate: 'desc' },
    take: limit,
    select: {
      id: true,
      reviewText: true,
      title: true,
      rating: true,
      source: true,
      sourceLabel: true,
      authorName: true,
      reviewDate: true,
      sentiment: true,
      sentimentConfidence: true,
      category: true,
      priority: true,
      summary: true,
      funnelStage: true,
      userSegment: true,
      intentType: true,
      blockerType: true,
      workaround: true,
      opportunity: true,
      keyPhrases: true,
      metricRelevant: true,
    },
  })

  return NextResponse.json({ success: true, reviews, count: reviews.length })
}
