import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { collectAllSources } from '@/lib/collectors'
import crypto from 'crypto'

// POST /api/collect — fetch fresh reviews from ALL 6 real sources
export async function POST() {
  try {
    const { total, bySource, reviews, errors } = await collectAllSources()

    let inserted = 0
    let duplicates = 0
    const insertErrors: string[] = []

    for (const post of reviews) {
      const contentHash = crypto
        .createHash('sha256')
        .update(`${post.text}|${post.source}|${post.date.toISOString().slice(0, 10)}`)
        .digest('hex')

      try {
        await db.review.create({
          data: {
            source: post.source,
            sourceLabel: post.sourceLabel,
            sourceUrl: post.sourceUrl,
            authorName: post.author,
            reviewDate: post.date,
            rating: post.rating,
            title: post.title,
            reviewText: post.text,
            language: 'en',
            contentHash,
            processingStatus: 'pending',
          },
        })
        inserted++
      } catch (e: any) {
        if (e.code === 'P2002') {
          duplicates++
        } else {
          insertErrors.push(`${post.externalId}: ${e.message}`)
        }
      }
    }

    return NextResponse.json({
      success: true,
      collected: total,
      inserted,
      duplicates,
      bySource,
      errors: [...errors, ...insertErrors].slice(0, 10),
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Collect error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// GET /api/collect — return collector status and source stats
export async function GET() {
  const sources = await db.review.groupBy({
    by: ['source', 'sourceLabel'],
    _count: true,
    orderBy: { _count: { source: 'desc' } },
  })

  const pending = await db.review.count({ where: { processingStatus: 'pending' } })
  const total = await db.review.count()
  const completed = await db.review.count({ where: { processingStatus: 'completed' } })

  // Define all 6 real collectors
  const collectors = [
    { source: 'reddit', name: 'Reddit', icon: '🗣️', desc: 'r/myntra + r/IndianFashionAddicts', method: 'Public JSON API' },
    { source: 'google_play', name: 'Google Play', icon: '🤖', desc: 'Myntra Android app reviews', method: 'google-play-scraper' },
    { source: 'app_store', name: 'App Store', icon: '🍎', desc: 'Myntra iOS app reviews', method: 'app-store-scraper' },
    { source: 'youtube', name: 'YouTube', icon: '▶️', desc: 'Comments on Myntra videos', method: 'Web scraping (no API key)' },
    { source: 'quora', name: 'Quora', icon: '❓', desc: 'Q&A about Myntra shopping', method: 'Web scraping' },
    { source: 'trustpilot', name: 'Trustpilot', icon: '⭐', desc: 'Myntra service reviews', method: 'Web scraping' },
  ]

  const sourcesWithStatus = collectors.map(c => {
    const data = sources.find(s => s.source === c.source)
    return {
      ...c,
      count: data ? data._count : 0,
      enabled: true,
    }
  })

  return NextResponse.json({
    success: true,
    collectors: sourcesWithStatus,
    totalReviews: total,
    pending,
    completed,
    lastCollection: new Date().toISOString(),
  })
}
