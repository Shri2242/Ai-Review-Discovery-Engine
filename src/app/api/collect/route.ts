import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { collectRedditPosts } from '@/lib/collectors'
import crypto from 'crypto'

// POST /api/collect — fetch fresh posts from Reddit and insert new ones
// This is what the GitHub Action hits daily at 10 AM IST
export async function POST() {
  try {
    const posts = await collectRedditPosts(25)

    let inserted = 0
    let duplicates = 0
    const errors: string[] = []

    for (const post of posts) {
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
            title: post.title,
            reviewText: post.text.slice(0, 5000),
            language: 'en',
            contentHash,
            processingStatus: 'pending',
          },
        })
        inserted++
      } catch (e: any) {
        if (e.code === 'P2002') {
          // Unique constraint — duplicate, skip
          duplicates++
        } else {
          errors.push(`${post.externalId}: ${e.message}`)
        }
      }
    }

    return NextResponse.json({
      success: true,
      collected: posts.length,
      inserted,
      duplicates,
      errors: errors.slice(0, 5),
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

  return NextResponse.json({
    success: true,
    sources: sources.map(s => ({
      source: s.source,
      label: s.sourceLabel,
      count: s._count,
    })),
    totalReviews: total,
    pending,
    lastCollection: new Date().toISOString(),
  })
}
