import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { answerQuestion } from '@/lib/ai'

// POST /api/chat — RAG-style question answering with cited sources
export async function POST(req: NextRequest) {
  try {
    const { question } = await req.json()
    if (!question || typeof question !== 'string') {
      return NextResponse.json({ success: false, error: 'Question is required' }, { status: 400 })
    }

    // Retrieve relevant reviews via keyword matching (simplified RAG)
    // Split question into keywords and find matching reviews
    const stopwords = new Set(['the', 'a', 'an', 'is', 'are', 'what', 'how', 'why', 'do', 'does', 'can', 'should', 'i', 'you', 'my', 'about', 'for', 'with', 'and', 'or', 'to', 'in', 'on', 'at'])
    const keywords = question.toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 3 && !stopwords.has(w))

    // Build WHERE conditions for keyword search
    const completedReviews = await db.review.findMany({
      where: { processingStatus: 'completed' },
      take: 200,
      orderBy: { reviewDate: 'desc' },
      select: {
        id: true,
        reviewText: true,
        sentiment: true,
        category: true,
        blockerType: true,
        userSegment: true,
        source: true,
        sourceLabel: true,
        rating: true,
      },
    })

    // Score reviews by keyword matches
    const scored = completedReviews.map(r => {
      const text = r.reviewText.toLowerCase()
      let score = 0
      for (const kw of keywords) {
        if (text.includes(kw)) score += 1
        if (r.category?.includes(kw)) score += 2
        if (r.blockerType?.includes(kw)) score += 2
      }
      return { ...r, score }
    }).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 15)

    // If no keyword matches, fall back to recent reviews
    const contextReviews = scored.length > 0
      ? scored
      : completedReviews.slice(0, 10)

    // Call the LLM with context
    const { answer, sources } = await answerQuestion(
      question,
      contextReviews.map(r => ({
        id: r.id,
        text: r.reviewText,
        sentiment: r.sentiment || undefined,
        category: r.category || undefined,
        blockerType: r.blockerType || undefined,
        segment: r.userSegment || undefined,
      }))
    )

    // Save the chat exchange
    await db.chatMessage.create({
      data: {
        role: 'user',
        content: question,
      },
    })
    const assistantMsg = await db.chatMessage.create({
      data: {
        role: 'assistant',
        content: answer,
        sources: JSON.stringify(sources),
      },
    })

    return NextResponse.json({
      success: true,
      answer,
      sources: contextReviews.slice(0, 5).map(r => ({
        id: r.id,
        text: r.reviewText.slice(0, 150),
        sentiment: r.sentiment,
        category: r.category,
        blockerType: r.blockerType,
        source: r.source,
        sourceLabel: r.sourceLabel,
        rating: r.rating,
      })),
      messageId: assistantMsg.id,
    })
  } catch (error: any) {
    console.error('Chat error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// GET /api/chat — fetch chat history
export async function GET() {
  const messages = await db.chatMessage.findMany({
    orderBy: { createdAt: 'asc' },
    take: 50,
  })
  return NextResponse.json({ success: true, messages })
}
