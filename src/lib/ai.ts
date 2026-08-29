import ZAI from 'z-ai-web-dev-sdk'

// ============================================================================
// AI-Powered Review Discovery Engine — Enhanced Extraction
//
// This goes BEYOND sentiment analysis. Each review is coded into 13 dimensions:
//   - sentiment, confidence, category, priority, summary (baseline)
//   - funnelStage, userSegment, intentType, blockerType (the discovery fields)
//   - workaround, opportunity, keyPhrases, metricRelevant (the leverage fields)
//
// These extra fields are what enable OPPORTUNITY IDENTIFICATION, QUANTIFICATION,
// and COMPARISON — the three verbs the brief demands.
// ============================================================================

export const CATEGORY_TAXONOMY = `
Category taxonomy (use ONLY these values):
- "sizing"      — size charts, fit uncertainty, size confusion, measurements
- "styling"     — how to wear, occasion match, outfit pairing, styling ideas
- "price"       — price anxiety, waiting for sales, price tracking, value perception
- "social_proof"— reviews, ratings, user photos, real-people photos, trust signals
- "wishlist_ui" — wishlist organization, folders, comparison, overwhelm, sharing
- "delivery"    — shipping delays, delivery reliability, time-sensitive orders
- "returns"     — return hassle, return policy, pickup issues
- "quality"     — fabric quality, material uncertainty, durability
- "app_ui"      — app crashes, navigation, search, performance bugs
- "other"       — truly unclassifiable (use sparingly)`

export const FUNNEL_STAGES = `
Funnel stage (where in the journey the friction lives):
- "discovery"       — user couldn't find what they wanted
- "consideration"   — user is comparing or evaluating options
- "wishlist_add"    — user decided to save the item
- "wishlist_revisit"— user returned to their saved items
- "decision"        — user is resolving intent (buy or reject)
- "checkout"        — purchase friction
- "post_purchase"   — after-purchase experience (returns, delivery)`

export const SEGMENTS = `
User segment (infer from language markers):
- "occasion_shopper" — mentions weddings, festivals, parties, trips, specific events
- "casual_browser"   — generic browsing, no specific urgency
- "trend_driven"     — mentions trends, Instagram, influencers, trending items
- "bargain_hunter"   — mentions sales, discounts, waiting for price drops, budget
- "premium_seeker"   — mentions brands, quality, premium, luxury
- "gift_buyer"       — buying for someone else (mom, sister, wife, friend)`

export const INTENT_TYPES = `
Intent type (is the wishlist a real purchase signal or just a bookmark?):
- "genuine_intent"       — user plans to buy within weeks
- "deliberation"         — user is comparing/deciding between options
- "aspirational_bookmark"— user saved for inspiration, may never buy
- "occasion_deferred"    — user is waiting for a specific occasion/event
- "ambiguous"            — cannot determine clearly`

export const BLOCKER_TYPES = `
Blocker type (what is preventing the purchase?):
- "fit_uncertainty"         — unsure about fit/size
- "size_confusion"          — size chart is confusing/inconsistent
- "styling_doubt"           — unsure how to style or if it suits occasion
- "price_anxiety"           — waiting for sale, unsure if price is fair
- "comparison_paralysis"    — too many options, can't decide
- "social_proof_absence"    — no reviews/photos from real buyers
- "wishlist_overwhelm"      — wishlist too long, can't manage it
- "delivery_concern"        — worried about delivery reliability
- "quality_doubt"           — unsure about fabric/material quality
- "none"                    — no blocker identified (positive/genuine intent)`

export interface AnalysisResult {
  review_index: number
  sentiment: 'positive' | 'negative' | 'neutral' | 'mixed'
  sentiment_confidence: number
  category: string
  priority: 'critical' | 'high' | 'medium' | 'low'
  summary: string
  // BEYOND SENTIMENT fields:
  funnel_stage: string
  user_segment: string
  intent_type: string
  blocker_type: string
  workaround: string
  opportunity: string
  key_phrases: string[]
  metric_relevant: boolean
}

const SYSTEM_PROMPT = `You are a customer feedback analysis engine for a Product Manager on the Growth Team at Myntra (Indian fashion e-commerce). You analyze user reviews, Reddit posts, YouTube comments, and Quora questions about online fashion shopping.

Your goal is NOT just sentiment analysis. You must identify OPPORTUNITY AREAS that could improve wishlist-to-purchase conversion.

Rules:
- Always return valid JSON matching the requested schema. No markdown, no code fences, no explanations outside the JSON.
- Be specific with category classification. Do not use "other" unless truly unclassifiable.
- Sentiment must reflect the overall tone of the feedback.
- Funnel stage identifies WHERE in the shopping journey the friction lives.
- User segment is inferred from language markers (occasion words, trend mentions, budget language, etc.).
- Intent type classifies whether the wishlist was real purchase intent or just bookmarking.
- Blocker type identifies the SPECIFIC friction preventing purchase.
- Workaround captures what the user does OUTSIDE the app to overcome the friction (DM friends, visit stores, check Instagram, watch YouTube, etc.). Empty string if none mentioned.
- Opportunity is a short hypothesis about what product change could address this friction. Empty string if none.
- metric_relevant is TRUE if this feedback could plausibly influence whether a wishlisted item gets purchased within 30 days. FALSE for pure post-purchase complaints (delivery delays, returns) that don't affect the wishlist-to-purchase decision.
- Never fabricate information not present in the review.
- If a review is too short to classify confidently, set sentiment_confidence to 0.5 or lower.`

export function buildAnalysisPrompt(reviews: { index: number; text: string; rating?: number; title?: string }[]): string {
  const reviewsText = reviews
    .map((r) => {
      const parts = [`Review ${r.index}:`]
      if (r.title) parts.push(`Title: ${r.title}`)
      if (r.rating) parts.push(`Rating: ${r.rating}/5`)
      parts.push(`Text: "${r.text}"`)
      return parts.join('\n')
    })
    .join('\n\n')

  return `Analyze each of the following user conversations about Myntra / online fashion shopping. For each, extract structured data that goes BEYOND sentiment — identify the funnel stage, user segment, intent type, blocker, workaround, and opportunity.

${CATEGORY_TAXONOMY}

${FUNNEL_STAGES}

${SEGMENTS}

${INTENT_TYPES}

${BLOCKER_TYPES}

Return a JSON array with one object per review, in the SAME ORDER as the input.

Each object must have this structure:
{
  "review_index": <number matching the input review number>,
  "sentiment": "positive" | "negative" | "neutral" | "mixed",
  "sentiment_confidence": <number between 0.0 and 1.0>,
  "category": "<one of the category values from the taxonomy>",
  "priority": "critical" | "high" | "medium" | "low",
  "summary": "<one sentence summary of the feedback>",
  "funnel_stage": "<one of the funnel stage values>",
  "user_segment": "<one of the segment values>",
  "intent_type": "<one of the intent type values>",
  "blocker_type": "<one of the blocker type values>",
  "workaround": "<what the user does outside the app, or empty string>",
  "opportunity": "<short hypothesis for a product change, or empty string>",
  "key_phrases": ["<important phrase 1>", "<important phrase 2>"],
  "metric_relevant": <true if this could influence wishlist-to-purchase conversion within 30 days>
}

Reviews to analyze:

${reviewsText}`
}

// Robust JSON parser with 4 fallback strategies (adapted from the Blinkit reference)
export function parseAnalysisJSON(raw: string): any[] {
  // Strategy 1: direct parse
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed
    if (parsed && Array.isArray(parsed.reviews)) return parsed.reviews
    if (parsed && Array.isArray(parsed.results)) return parsed.results
    if (parsed && Array.isArray(parsed.data)) return parsed.data
  } catch {}

  // Strategy 2: extract from markdown code fence
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fenceMatch) {
    try {
      const parsed = JSON.parse(fenceMatch[1])
      if (Array.isArray(parsed)) return parsed
    } catch {}
  }

  // Strategy 3: extract array substring
  const arrayMatch = raw.match(/\[[\s\S]*\]/)
  if (arrayMatch) {
    try {
      const parsed = JSON.parse(arrayMatch[0])
      if (Array.isArray(parsed)) return parsed
    } catch {}
  }

  // Strategy 4: extract object and look for nested array
  const objMatch = raw.match(/\{[\s\S]*\}/)
  if (objMatch) {
    try {
      const parsed = JSON.parse(objMatch[0])
      const keys = ['reviews', 'results', 'data', 'items', 'analyses']
      for (const key of keys) {
        if (parsed[key] && Array.isArray(parsed[key])) return parsed[key]
      }
    } catch {}
  }

  throw new Error('Failed to parse LLM response as JSON array')
}

export async function analyzeReviewBatch(
  reviews: { id: string; text: string; rating?: number | null; title?: string | null }[]
): Promise<(AnalysisResult & { reviewId: string })[]> {
  const zai = await ZAI.create()

  const prompt = buildAnalysisPrompt(
    reviews.map((r, i) => ({ index: i, text: r.text, rating: r.rating ?? undefined, title: r.title ?? undefined }))
  )

  const response = await zai.chat.completions.create({
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.1,
    max_tokens: 4096,
  })

  const content = response.choices[0]?.message?.content || ''
  const results = parseAnalysisJSON(content)

  // Zip results back to review IDs by index
  return results.map((result, i) => ({
    ...result,
    reviewId: reviews[i]?.id || '',
  }))
}

// RAG chat — answer questions about the reviews with cited sources
const RAG_SYSTEM_PROMPT = `You are a product analyst assistant for a Myntra Product Manager. You answer questions about user feedback based ONLY on the provided review context.

Rules:
- Cite specific reviews when making claims (reference review numbers like "Review #12").
- If the context doesn't contain enough information, say so honestly. Do not guess.
- Be concise and actionable. Product teams need clear, prioritized insights.
- Quantify when possible (e.g., "7 reviews mention sizing issues", "60% of occasion shoppers face fit uncertainty").
- Focus on OPPORTUNITY AREAS that could improve wishlist-to-purchase conversion.
- Never make up data, reviews, or statistics that aren't in the provided context.
- Structure your answer with clear headings and bullet points for readability.
- Remember: the constraint is NO monetary incentives. Frame solutions around confidence, information, and utility — not discounts.`

export async function answerQuestion(
  question: string,
  contextReviews: { id: string; text: string; sentiment?: string; category?: string; blockerType?: string; segment?: string }[]
): Promise<{ answer: string; sources: string[] }> {
  const zai = await ZAI.create()

  const stats = {
    totalRetrieved: contextReviews.length,
    sentimentBreakdown: contextReviews.reduce((acc, r) => {
      if (r.sentiment) acc[r.sentiment] = (acc[r.sentiment] || 0) + 1
      return acc
    }, {} as Record<string, number>),
    categories: contextReviews.reduce((acc, r) => {
      if (r.category) acc[r.category] = (acc[r.category] || 0) + 1
      return acc
    }, {} as Record<string, number>),
  }

  const reviewsContext = contextReviews
    .map((r, i) => {
      const tags = [r.sentiment, r.category, r.blockerType, r.userSegment || r.segment].filter(Boolean).join(', ')
      return `[${i + 1}] (${tags}): "${r.text.slice(0, 300)}"`
    })
    .join('\n')

  const userPrompt = `Context from user feedback about Myntra:

Total reviews retrieved: ${stats.totalRetrieved}
Sentiment breakdown: ${JSON.stringify(stats.sentimentBreakdown)}
Category distribution: ${JSON.stringify(stats.categories)}

Retrieved reviews:
${reviewsContext}

Question: ${question}`

  const response = await zai.chat.completions.create({
    messages: [
      { role: 'system', content: RAG_SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
    max_tokens: 2048,
  })

  const answer = response.choices[0]?.message?.content || ''
  const sources = contextReviews.map((r) => r.id)

  return { answer, sources }
}
