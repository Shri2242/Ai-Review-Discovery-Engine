import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { analyzeReviewBatch } from '@/lib/ai'

// POST /api/process — run AI extraction on all pending (and failed) reviews in batches of 15
export async function POST() {
  try {
    // Auto-reset failed reviews back to pending so they get retried
    await db.review.updateMany({
      where: { processingStatus: 'failed' },
      data: { processingStatus: 'pending' },
    })

    const pending = await db.review.findMany({
      where: { processingStatus: 'pending' },
      take: 60,
      orderBy: { createdAt: 'asc' },
    })

    if (pending.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No pending reviews to process.',
        processed: 0,
      })
    }

    // Process in batches of 15
    const batchSize = 15
    const batches: typeof pending[] = []
    for (let i = 0; i < pending.length; i += batchSize) {
      batches.push(pending.slice(i, i + batchSize))
    }

    let processed = 0
    let failed = 0
    const errors: string[] = []

    for (const batch of batches) {
      try {
        const results = await analyzeReviewBatch(
          batch.map((r) => ({ id: r.id, text: r.reviewText, rating: r.rating, title: r.title }))
        )

        // Update each review with its AI extraction
        for (const result of results) {
          if (!result.reviewId) continue
          try {
            await db.review.update({
              where: { id: result.reviewId },
              data: {
                processingStatus: 'completed',
                sentiment: result.sentiment,
                sentimentConfidence: result.sentiment_confidence,
                category: result.category,
                priority: result.priority,
                summary: result.summary,
                funnelStage: result.funnel_stage,
                userSegment: result.user_segment,
                intentType: result.intent_type,
                blockerType: result.blocker_type,
                workaround: result.workaround || null,
                opportunity: result.opportunity || null,
                keyPhrases: JSON.stringify(result.key_phrases || []),
                metricRelevant: result.metric_relevant ?? false,
                processedAt: new Date(),
              },
            })
            processed++
          } catch (e: any) {
            failed++
            errors.push(`Review ${result.reviewId}: ${e.message}`)
          }
        }
      } catch (e: any) {
        failed += batch.length
        errors.push(`Batch error: ${e.message}`)
        // Mark batch as failed so we don't retry immediately
        for (const r of batch) {
          await db.review.update({
            where: { id: r.id },
            data: { processingStatus: 'failed' },
          })
        }
      }
    }

    return NextResponse.json({
      success: true,
      processed,
      failed,
      total: pending.length,
      batches: batches.length,
      errors: errors.slice(0, 5),
    })
  } catch (error: any) {
    console.error('Process error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// GET /api/process — return processing stats
export async function GET() {
  const total = await db.review.count()
  const pending = await db.review.count({ where: { processingStatus: 'pending' } })
  const completed = await db.review.count({ where: { processingStatus: 'completed' } })
  const failed = await db.review.count({ where: { processingStatus: 'failed' } })

  return NextResponse.json({
    success: true,
    total,
    pending,
    completed,
    failed,
  })
}
