import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/reports — generate a comprehensive PM fellowship report
// Returns structured report data that the frontend can format as markdown/HTML
export async function GET() {
  const reviews = await db.review.findMany({
    where: { processingStatus: 'completed' },
    select: {
      id: true, reviewText: true, title: true, rating: true,
      source: true, sourceLabel: true, authorName: true, reviewDate: true,
      sentiment: true, category: true, priority: true, summary: true,
      funnelStage: true, userSegment: true, intentType: true, blockerType: true,
      workaround: true, opportunity: true, metricRelevant: true,
    },
    orderBy: { reviewDate: 'desc' },
  })

  if (reviews.length === 0) {
    return NextResponse.json({ success: true, report: null })
  }

  // Aggregate all data for the report
  const sentiment: Record<string, number> = {}
  const category: Record<string, number> = {}
  const segment: Record<string, number> = {}
  const funnel: Record<string, number> = {}
  const blocker: Record<string, number> = {}
  const intent: Record<string, number> = {}
  const source: Record<string, number> = {}

  for (const r of reviews) {
    if (r.sentiment) sentiment[r.sentiment] = (sentiment[r.sentiment] || 0) + 1
    if (r.category) category[r.category] = (category[r.category] || 0) + 1
    if (r.userSegment) segment[r.userSegment] = (segment[r.userSegment] || 0) + 1
    if (r.funnelStage) funnel[r.funnelStage] = (funnel[r.funnelStage] || 0) + 1
    if (r.blockerType && r.blockerType !== 'none') blocker[r.blockerType] = (blocker[r.blockerType] || 0) + 1
    if (r.intentType) intent[r.intentType] = (intent[r.intentType] || 0) + 1
    if (r.source) source[r.source] = (source[r.source] || 0) + 1
  }

  // Top opportunities (group by blocker, compute scores)
  const blockerGroups: Record<string, typeof reviews> = {}
  for (const r of reviews) {
    if (!r.blockerType || r.blockerType === 'none') continue
    if (!blockerGroups[r.blockerType]) blockerGroups[r.blockerType] = []
    blockerGroups[r.blockerType].push(r)
  }

  const solvabilityMap: Record<string, number> = {
    fit_uncertainty: 9, size_confusion: 9, styling_doubt: 8, comparison_paralysis: 8,
    wishlist_overwhelm: 9, social_proof_absence: 7, quality_doubt: 5, price_anxiety: 3,
    delivery_concern: 2, none: 0,
  }

  const opportunities = Object.entries(blockerGroups).map(([blk, revs]) => {
    const frequency = Math.min(30, (revs.length / reviews.length) * 100)
    const funnelSpecific = revs.filter(r => r.funnelStage === 'decision' || r.funnelStage === 'consideration' || r.funnelStage === 'wishlist_revisit').length
    const funnelSpec = (funnelSpecific / revs.length) * 30
    const sources = new Set(revs.map(r => r.source)).size
    const crossSource = Math.min(20, sources * 5)
    const metricRelevant = revs.filter(r => r.metricRelevant).length
    const metricScore = (metricRelevant / revs.length) * 20
    const composite = frequency + funnelSpec + crossSource + metricScore

    const segCounts: Record<string, number> = {}
    for (const r of revs) { if (r.userSegment) segCounts[r.userSegment] = (segCounts[r.userSegment] || 0) + 1 }
    const topSeg = Object.entries(segCounts).sort((a, b) => b[1] - a[1])[0]

    return {
      blocker: blk,
      label: blk.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      reviewCount: revs.length,
      compositeScore: Math.round(composite * 10) / 10,
      solvability: solvabilityMap[blk] || 5,
      topSegment: topSeg ? { segment: topSeg[0], pct: Math.round((topSeg[1] / revs.length) * 100) } : null,
      verbatims: revs.slice(0, 3).map(r => ({ text: r.reviewText.slice(0, 250), source: r.sourceLabel, author: r.authorName })),
      workarounds: revs.map(r => r.workaround).filter(Boolean).slice(0, 3),
      opportunities: revs.map(r => r.opportunity).filter(Boolean).slice(0, 3),
    }
  }).sort((a, b) => b.compositeScore - a.compositeScore)

  // Workaround patterns
  const allWorkarounds = reviews.map(r => r.workaround).filter(Boolean)
  const workaroundPatterns: Record<string, number> = {}
  const patterns: Record<string, string[]> = {
    'Visits physical store': ['store', 'shop', 'mall', 'local'],
    'Checks Instagram/social': ['instagram', 'social', 'facebook', 'whatsapp'],
    'Watches YouTube': ['youtube', 'video', 'haul'],
    'Asks friends/family': ['friend', 'mom', 'sister', 'wife', 'family', 'dm ', 'message'],
    'Checks competitors': ['zara', 'amazon', 'flipkart', 'ajio', 'elsewhere'],
    'Waits for sales': ['sale', 'wait', 'eors'],
  }
  for (const w of allWorkarounds) {
    const lower = w.toLowerCase()
    for (const [p, kws] of Object.entries(patterns)) {
      if (kws.some(k => lower.includes(k))) {
        workaroundPatterns[p] = (workaroundPatterns[p] || 0) + 1
      }
    }
  }

  // Generate markdown report
  const neg = sentiment.negative || 0
  const pos = sentiment.positive || 0
  const bookmarkRate = Math.round(((intent.aspirational_bookmark || 0) / reviews.length) * 100)
  const metricRelevantCount = reviews.filter(r => r.metricRelevant).length
  const topOpp = opportunities[0]

  const markdown = `# AI-Powered Review Discovery Engine — PM Fellowship Report

**Product:** Myntra
**Goal:** Increase % of users who purchase ≥1 wishlisted item within 30 days
**Constraint:** No monetary incentives
**Generated:** ${new Date().toLocaleString()}

---

## 1. Executive Summary

This report analyzes **${reviews.length} user conversations** across **${Object.keys(source).length} sources** (Reddit, App Store, Google Play, YouTube, Quora) to identify opportunity areas that could improve wishlist-to-purchase conversion on Myntra — without offering monetary incentives.

The analysis goes **beyond sentiment analysis** by extracting 13 structured dimensions per review: sentiment, category, priority, funnel stage, user segment, intent type, blocker type, workaround, opportunity hypothesis, key phrases, and metric relevance.

**Key finding:** "${topOpp?.label || 'N/A'}" is the #1 ranked opportunity (composite score ${topOpp?.compositeScore || 0}/100), backed by ${topOpp?.reviewCount || 0} reviews across ${new Set(blockerGroups[topOpp?.blocker || '']?.map(r => r.source) || []).size} sources. ${bookmarkRate}% of wishlisted items appear to be aspirational bookmarks rather than genuine purchase intent, establishing a ceiling on achievable conversion.

---

## 2. Business Metric Decomposition

**Wishlist → Purchase Conversion (30d)** = Revisit Rate × Consideration Rate × Decision Rate × Purchase Completion

Our analysis maps each opportunity to a specific funnel component:
${opportunities.slice(0, 5).map((o, i) => `- **${o.label}** → attacks Decision Rate (${o.reviewCount} reviews, score ${o.compositeScore})`).join('\n')}

---

## 3. Discovery Engine Findings

### Sentiment Distribution
${Object.entries(sentiment).map(([k, v]) => `- ${k.charAt(0).toUpperCase() + k.slice(1)}: ${v} (${Math.round((v / reviews.length) * 100)}%)`).join('\n')}

### Top Conversion Blockers (Ranked by Composite Score)
${opportunities.map((o, i) => `### ${i + 1}. ${o.label}
- **Composite Score:** ${o.compositeScore}/100
- **Solvability (without money):** ${o.solvability}/10
- **Reviews:** ${o.reviewCount} (${Math.round((o.reviewCount / reviews.length) * 100)}% of all feedback)
- **Top segment:** ${o.topSegment ? prettify(o.topSegment.segment) + ` (${o.topSegment.pct}%)` : 'N/A'}
- **Verbatim:** "${o.verbatims[0]?.text || 'N/A'}" — *${o.verbatims[0]?.source || ''}*`).join('\n\n')}

---

## 4. User Workaround Patterns

What users do OUTSIDE the Myntra app before deciding to purchase:
${Object.entries(workaroundPatterns).sort((a, b) => b[1] - a[1]).map(([p, c]) => `- **${p}** — ${c} mentions`).join('\n')}

Each workaround is a signal of an unmet in-app need.

---

## 5. Intent Type Analysis

When is the wishlist genuine purchase intent vs just a bookmark?
${Object.entries(intent).map(([k, v]) => `- ${prettify(k)}: ${v} (${Math.round((v / reviews.length) * 100)}%)`).join('\n')}

**${bookmarkRate}% of wishlisted items are aspirational bookmarks** — these represent a ceiling on conversion. The remaining ${100 - bookmarkRate}% are genuine intent that can be converted.

---

## 6. Segment Insights

${Object.entries(segment).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- **${prettify(k)}**: ${v} reviews (${Math.round((v / reviews.length) * 100)}%)`).join('\n')}

---

## 7. Methodology

- **Sources:** Reddit (r/myntra, r/IndianFashionAddicts), App Store, Google Play, YouTube, Quora
- **AI extraction:** 13 structured fields per review via LLM (temperature 0.1, batch size 15)
- **Scoring formula:** Composite Score = Frequency (30) + Funnel Specificity (30) + Cross-Source (20) + Metric Relevance (20)
- **Solvability:** Heuristic score (1-10) for solvability without monetary incentives
- **Daily automation:** GitHub Actions runs at 10:00 AM IST to collect fresh reviews and reprocess

---

## 8. Recommended Next Steps

1. **Validate top opportunity via user research** (5-6 interviews with ${topOpp?.topSegment ? prettify(topOpp.topSegment.segment) : 'target segment'})
2. **Build MVP** addressing "${topOpp?.label || 'top blocker'}" — solvable without money (solvability ${topOpp?.solvability}/10)
3. **Define success metrics**: primary (30-day conversion), leading (revisit rate, decision rate), guardrails (returns, cancellations)
4. **Deploy MVP** and A/B test against control

---

*Generated by AI-Powered Review Discovery Engine · Myntra Wishlist Study*
`

  return NextResponse.json({
    success: true,
    report: {
      markdown,
      stats: {
        totalReviews: reviews.length,
        opportunities: opportunities.length,
        sentiment,
        category,
        segment,
        funnel,
        blocker,
        intent,
        source,
        opportunitiesRanked: opportunities,
        workaroundPatterns,
        bookmarkRate,
        metricRelevantCount,
        metricRelevantPct: Math.round((metricRelevantCount / reviews.length) * 100),
      },
      generatedAt: new Date().toISOString(),
    },
  })
}

function prettify(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}
