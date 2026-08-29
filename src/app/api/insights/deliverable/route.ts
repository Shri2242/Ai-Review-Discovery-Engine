import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/insights/deliverable — auto-generates Parts 4, 6, 7 of the fellowship deliverable
// Problem Definition (Part 4), Success Metrics (Part 6), Risks & Mitigation (Part 7)
export async function GET() {
  const reviews = await db.review.findMany({
    where: { processingStatus: 'completed' },
    select: {
      id: true, reviewText: true, sentiment: true, category: true,
      blockerType: true, userSegment: true, funnelStage: true,
      intentType: true, workaround: true, opportunity: true,
      metricRelevant: true, source: true, sourceLabel: true,
    },
  })

  if (reviews.length === 0) {
    return NextResponse.json({ success: true, deliverable: null })
  }

  // Find top opportunity (by blocker frequency)
  const blockerGroups: Record<string, typeof reviews> = {}
  for (const r of reviews) {
    if (!r.blockerType || r.blockerType === 'none') continue
    if (!blockerGroups[r.blockerType]) blockerGroups[r.blockerType] = []
    blockerGroups[r.blockerType].push(r)
  }

  const solvabilityMap: Record<string, number> = {
    fit_uncertainty: 9, size_confusion: 9, wishlist_overwhelm: 9,
    styling_doubt: 8, comparison_paralysis: 8, social_proof_absence: 7,
    quality_doubt: 5, price_anxiety: 3, delivery_concern: 2,
  }

  const opportunities = Object.entries(blockerGroups).map(([blocker, revs]) => ({
    blocker,
    label: blocker.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    count: revs.length,
    solvability: solvabilityMap[blocker] || 5,
    reviews: revs,
  })).sort((a, b) => b.count - a.count)

  const topOpp = opportunities[0]
  if (!topOpp) {
    return NextResponse.json({ success: true, deliverable: null })
  }

  // Segment analysis for top opportunity
  const segCounts: Record<string, number> = {}
  for (const r of topOpp.reviews) {
    if (r.userSegment) segCounts[r.userSegment] = (segCounts[r.userSegment] || 0) + 1
  }
  const topSegment = Object.entries(segCounts).sort((a, b) => b[1] - a[1])[0]

  // Workarounds collected
  const workarounds = topOpp.reviews.map(r => r.workaround).filter(Boolean).slice(0, 5)
  const opportunityHypotheses = topOpp.reviews.map(r => r.opportunity).filter(Boolean).slice(0, 3)

  // Verbatims for evidence
  const verbatims = topOpp.reviews.slice(0, 3).map(r => ({
    text: r.reviewText.slice(0, 200),
    source: r.sourceLabel,
  }))

  // ========== PART 4: PROBLEM DEFINITION ==========
  const segmentLabel = topSegment ? prettify(topSegment[0]) : 'occasion shoppers'
  const problemDefinition = {
    targetSegment: `${segmentLabel} who save fashion items to their Myntra wishlist but don't purchase within 30 days`,
    segmentEvidence: `${topSegment ? topSegment[1] : 0} of ${topOpp.reviews.length} reviews mentioning "${topOpp.label.toLowerCase()}" come from ${segmentLabel.toLowerCase()} (${topSegment ? Math.round((topSegment[1] / topOpp.reviews.length) * 100) : 0}%)`,
    productOutcome: `Increase decision-rate on wishlisted items for ${segmentLabel.toLowerCase()} by addressing ${topOpp.label.toLowerCase()}`,
    rootCause: `${topOpp.label} is the #1 blocker preventing ${segmentLabel.toLowerCase()} from converting wishlisted items to purchases. ${topOpp.count} reviews across ${new Set(topOpp.reviews.map(r => r.source)).size} sources confirm this friction occurs at the decision stage of the funnel.`,
    existingWorkarounds: workarounds.length > 0 ? workarounds : ['Users postpone the decision indefinitely', 'Users abandon the wishlist entirely', 'Users switch to competitor apps'],
    userValue: `Solving this would help ${segmentLabel.toLowerCase()} resolve purchase decisions faster — turning a source of anxiety and procrastination into a confident, satisfying purchase experience. Users currently spend significant effort outside the app (visiting stores, checking Instagram, asking friends) to overcome this friction.`,
    businessValue: `With ${topOpp.count} reviews (${Math.round((topOpp.count / reviews.length) * 100)}% of all feedback) identifying this as the top blocker, addressing it directly attacks the 30-day wishlist-to-purchase conversion metric. The solution is solvable without monetary incentives (solvability score ${topOpp.solvability}/10), making it a durable conversion lift rather than a discount-driven spike.`,
    evidence: verbatims,
    opportunityHypotheses,
    evolution: [
      { stage: 'Business Metric', detail: 'Increase % of users who purchase ≥1 wishlisted item within 30 days' },
      { stage: 'Product Outcome', detail: `Improve decision-rate for ${segmentLabel.toLowerCase()} at the wishlist stage` },
      { stage: 'AI Discovery', detail: `${topOpp.label} identified as #1 blocker (${topOpp.count} reviews, top segment: ${segmentLabel})` },
      { stage: 'Primary Research', detail: 'Validate via 5-6 user interviews with the target segment' },
      { stage: 'Problem Definition', detail: `${topOpp.label} prevents ${segmentLabel.toLowerCase()} from converting wishlisted items` },
    ],
  }

  // ========== PART 6: SUCCESS METRICS ==========
  const successMetrics = {
    primary: {
      name: 'Wishlist → Purchase Conversion (30d)',
      definition: '% of users who purchase at least one item from their wishlist within 30 days of adding it',
      rationale: 'This is the stated business metric. Directly measures the goal.',
      target: '+15-20% relative lift vs control',
    },
    leading: [
      {
        name: 'Decision Rate',
        definition: '% of wishlisted items that get resolved (purchased or rejected) within 14 days',
        rationale: 'Moves first when confidence tools work. Measures if users are making decisions faster.',
        target: '+25% relative lift',
      },
      {
        name: 'Wishlist Revisit Rate (7d)',
        definition: '% of users who return to their wishlist within 7 days of adding an item',
        rationale: 'Indicates the wishlist is a useful decision tool, not a graveyard.',
        target: '+20% relative lift',
      },
      {
        name: 'Confidence Feature Engagement',
        definition: '% of wishlisted items where the user interacts with the new confidence feature',
        rationale: 'Adoption is prerequisite for impact. Low engagement = feature not discoverable.',
        target: '40% of wishlist revisits',
      },
      {
        name: 'Time-to-Decision',
        definition: 'Median days from wishlist add to purchase/reject',
        rationale: 'Faster decisions = higher conversion within the 30-day window.',
        target: '-30% (faster)',
      },
    ],
    guardrails: [
      {
        name: 'Returns Rate',
        definition: '% of purchased items returned',
        rationale: 'If confidence features mislead users, returns spike. This is the #1 risk signal.',
        threshold: 'Must not increase by more than 2pp vs baseline',
      },
      {
        name: 'Cancellation Rate',
        definition: '% of orders cancelled post-purchase',
        rationale: 'Post-purchase regret indicates the solution pushed wrong decisions.',
        threshold: 'Must not increase by more than 1pp',
      },
      {
        name: 'Wishlist Deletion Rate',
        definition: '% of users who delete their entire wishlist',
        rationale: 'Users abandoning the wishlist entirely is a negative signal.',
        threshold: 'Must not increase',
      },
      {
        name: 'Notification Unsubscribe Rate',
        definition: '% of users who mute/unsubscribe from wishlist notifications',
        rationale: 'Indicates notification fatigue from over-aggressive re-engagement.',
        threshold: 'Keep under 5%',
      },
    ],
  }

  // ========== PART 7: RISKS & MITIGATION ==========
  const risks = [
    {
      risk: 'AI gives wrong size/fit guidance → returns spike',
      impact: 'High',
      likelihood: 'Medium',
      why: 'If the confidence feature provides inaccurate recommendations, users lose trust and returns increase — directly worsening the metric we are trying to improve.',
      mitigation: 'Start with confidence thresholds (only show recommendation when model is >80% sure). Always show uncertainty explicitly. A/B test vs control. Monitor returns rate as guardrail — rollback if returns increase >2pp.',
    },
    {
      risk: 'Users perceive AI suggestions as pushy/salesy',
      impact: 'Medium',
      likelihood: 'Medium',
      why: 'If the feature always says "buy now", users will distrust it. Fashion is subjective; users need to feel in control.',
      mitigation: 'Design the agent to be willing to say "don\'t buy this one, keep the other." Honest rejections build trust. Position as decision support, not decision replacement. Always preserve user agency.',
    },
    {
      risk: 'Low adoption — users don\'t discover the feature',
      impact: 'High',
      likelihood: 'High',
      why: 'If the feature is buried in the PDP or requires explicit action, leading indicators (engagement) never move and the test shows no impact.',
      mitigation: 'Surface at wishlist entry, not buried in PDP. One-time education overlay. Measure engagement as leading indicator — if <20% after 2 weeks, iterate on placement before judging impact.',
    },
    {
      risk: 'Privacy concern with fit/size/body data',
      impact: 'Medium',
      likelihood: 'Low',
      why: 'Users may be uncomfortable sharing body measurements or fit data, especially with DPDP Act in India.',
      mitigation: 'Explicit opt-in for any sensitive data. No sensitive data storage. Explain data use transparently. Allow manual input as alternative to AI inference.',
    },
    {
      risk: 'Over-reliance on AI for taste decisions',
      impact: 'Low',
      likelihood: 'Medium',
      why: 'Fashion is subjective; AI may flatten taste by recommending the "safest" option rather than the one the user actually wants.',
      mitigation: 'Position as decision support, not decision replacement. Always show multiple options. Preserve user agency to override. Track satisfaction, not just conversion.',
    },
    {
      risk: 'Seasonality confounds the A/B test',
      impact: 'Medium',
      likelihood: 'Medium',
      why: 'Fashion shopping is highly seasonal (Diwali, EORS, wedding season). Conversion naturally fluctuates, making it hard to isolate the feature impact.',
      mitigation: 'Run the test for a full season cycle (min 6 weeks). Stratify analysis by season. Use difference-in-differences if needed. Pre-register the analysis plan.',
    },
  ]

  return NextResponse.json({
    success: true,
    deliverable: {
      topOpportunity: {
        label: topOpp.label,
        blocker: topOpp.blocker,
        reviewCount: topOpp.count,
        solvability: topOpp.solvability,
        topSegment: topSegment ? { segment: topSegment[0], count: topSegment[1], pct: Math.round((topSegment[1] / topOpp.reviews.length) * 100) } : null,
      },
      problemDefinition,
      successMetrics,
      risks,
      generatedAt: new Date().toISOString(),
    },
  })
}

function prettify(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}
