import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/insights/verbatims — searchable, filterable collection of all verbatims
// Organized by blocker/category — gold for the deck
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const blocker = searchParams.get('blocker')
  const category = searchParams.get('category')
  const sentiment = searchParams.get('sentiment')
  const search = searchParams.get('search')
  const limit = parseInt(searchParams.get('limit') || '100')

  const where: any = { processingStatus: 'completed' }
  if (blocker && blocker !== 'all') where.blockerType = blocker
  if (category && category !== 'all') where.category = category
  if (sentiment && sentiment !== 'all') where.sentiment = sentiment
  if (search) {
    where.OR = [
      { reviewText: { contains: search } },
      { title: { contains: search } },
      { summary: { contains: search } },
    ]
  }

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
      category: true,
      blockerType: true,
      userSegment: true,
      intentType: true,
      funnelStage: true,
      workaround: true,
      opportunity: true,
      summary: true,
    },
  })

  // Group by blocker for organized display
  const grouped: Record<string, typeof reviews> = {}
  for (const r of reviews) {
    const key = r.blockerType || 'none'
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(r)
  }

  const groupedArray = Object.entries(grouped)
    .map(([blocker, revs]) => ({
      blocker,
      label: blocker === 'none' ? 'No Blocker' : blocker.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      count: revs.length,
      reviews: revs.slice(0, 10), // Max 10 per group
    }))
    .sort((a, b) => b.count - a.count)

  return NextResponse.json({
    success: true,
    verbatims: reviews,
    grouped: groupedArray,
    total: reviews.length,
  })
}
