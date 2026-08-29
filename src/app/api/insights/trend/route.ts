import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/insights/trend — sentiment over time (last 30 days)
export async function GET() {
  const reviews = await db.review.findMany({
    where: {
      processingStatus: 'completed',
      reviewDate: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    },
    select: { reviewDate: true, sentiment: true, category: true },
    orderBy: { reviewDate: 'asc' },
  })

  // Group by day
  const byDay: Record<string, { date: string; positive: number; negative: number; neutral: number; mixed: number; total: number }> = {}
  for (const r of reviews) {
    const day = new Date(r.reviewDate).toISOString().slice(0, 10)
    if (!byDay[day]) byDay[day] = { date: day, positive: 0, negative: 0, neutral: 0, mixed: 0, total: 0 }
    if (r.sentiment && r.sentiment in byDay[day]) (byDay[day] as any)[r.sentiment]++
    byDay[day].total++
  }

  const trend = Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date))
  return NextResponse.json({ success: true, trend })
}
