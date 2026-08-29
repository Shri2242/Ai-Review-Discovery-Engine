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

  // ========== PART 3: USER RESEARCH ==========
  const userResearch = {
    targetSegment: `${segmentLabel} who save fashion items to their Myntra wishlist but don't purchase within 30 days`,
    recruitmentCriteria: [
      `Active Myntra user (has saved at least 3 items in the last 6 months)`,
      `Self-identifies as ${segmentLabel.toLowerCase()} (mention occasion shopping / trend-following / etc.)`,
      `Has at least 5 items currently in their wishlist`,
      `Has NOT purchased more than 30% of their wishlisted items`,
      `Willing to do a 20-minute video call`,
    ],
    interviewGuide: [
      {
        section: 'Warm-up (2 min)',
        questions: [
          'Tell me about your relationship with online fashion shopping.',
          'How often do you use Myntra? What do you typically do on the app?',
        ],
      },
      {
        section: 'Wishlist behavior (5 min)',
        questions: [
          'Open your Myntra wishlist. How many items do you have saved?',
          'Walk me through the last 3 items you saved. For each, what made you save it instead of buying it right away?',
          'Of the items you have saved, which ones do you still intend to buy? Which ones are just "someday maybe"?',
        ],
      },
      {
        section: 'The blocker (5 min)',
        questions: [
          `Think about an item you saved but haven't bought. What's stopping you from buying it right now?`,
          `Have you ever decided NOT to buy a wishlisted item? What made you reject it?`,
          `On a scale of 1-10, how confident are you that this item will fit you? Look good on you? Suit the occasion?`,
        ],
      },
      {
        section: 'Outside-app behavior (5 min)',
        questions: [
          'Before buying a wishlisted item, what do you usually do OUTSIDE the Myntra app to help you decide?',
          'Have you ever asked a friend, checked Instagram, visited a store, or watched a YouTube review? Walk me through that.',
          'What information would you need inside the app to skip those external steps?',
        ],
      },
      {
        section: 'Solution reactions (3 min)',
        questions: [
          'If the app could tell you your exact size for any brand, would that make you buy more from your wishlist?',
          'If the app showed you how to style an item for your occasion, would that help?',
          'If the app could compare your saved items and tell you which to buy, would you use that?',
        ],
      },
    ],
    hypothesesToValidate: [
      {
        hypothesis: `${topOpp.label} is the primary blocker for ${segmentLabel.toLowerCase()}`,
        fromAI: `${topOpp.count} reviews mention this blocker`,
        validationMethod: 'Ask directly. Count how many interviewees mention it unprompted vs prompted.',
        expectedOutcome: 'At least 4 of 5 interviewees mention this as a top-3 blocker',
      },
      {
        hypothesis: `Users go outside the app to overcome this friction`,
        fromAI: `${workarounds.length} workaround mentions in reviews`,
        validationMethod: 'Ask what they do before buying. Listen for specific external actions.',
        expectedOutcome: 'At least 3 of 5 interviewees describe at least one external workaround',
      },
      {
        hypothesis: `${segmentLabel.toLowerCase()} would value a confidence-building feature`,
        fromAI: 'Opportunity hypotheses extracted from reviews',
        validationMethod: 'Show 3 solution concepts. Ask them to rank. Listen for enthusiasm vs indifference.',
        expectedOutcome: 'At least 3 of 5 interviewees rank the confidence feature as #1 or #2',
      },
    ],
    sampleSize: '5-6 interviews (saturate on one segment for depth, not breadth)',
    timeline: 'Recruit: 3 days · Interview: 2 days · Synthesize: 1 day',
  }

  // ========== PART 5: MVP ==========
  const mvp = {
    concept: `"Wishlist Intelligence Agent" — an AI-powered feature that turns the wishlist from a passive bookmarking tool into an active decision assistant.`,
    oneLiner: `For every wishlisted item, the agent surfaces what you need to decide: size confidence, styling ideas, occasion match, and how it compares to your other saved items.`,
    formFactor: 'A feature within the Myntra app, surfaced at wishlist entry and on individual wishlist items',
    coreFeatures: [
      {
        name: 'Size Confidence Indicator',
        description: 'For each wishlisted item, show a confidence score (High/Medium/Low) based on your past purchases, returns, and stated measurements. If confidence is Low, suggest the size that\'s most likely to fit.',
        solvesBlocker: topOpp.blocker,
      },
      {
        name: 'Styling & Occasion Match',
        description: 'For each item, show 2-3 styling ideas (complete looks) and tag the occasions it suits (office, wedding, casual, festival). "Will this work for a daytime wedding?" → instant answer.',
        solvesBlocker: 'styling_doubt',
      },
      {
        name: 'Wishlist Comparison View',
        description: 'Select 2-3 saved items and see a side-by-side comparison: fit, fabric, occasion, price-per-wear. The agent recommends which to buy and which to drop.',
        solvesBlocker: 'comparison_paralysis',
      },
      {
        name: 'Decision Nudge (not push)',
        description: 'After 7 days, if an item is still in your wishlist, the agent asks: "Still interested?" with options: Buy / Compare / Drop. This resolves decisions instead of leaving them open forever.',
        solvesBlocker: 'wishlist_overwhelm',
      },
    ],
    userFlow: [
      'User saves an item to wishlist',
      'Agent automatically analyzes: size confidence, styling options, occasion match',
      'User revisits wishlist → sees confidence indicators + "AI insights" on each item',
      'User can tap any item for a detailed confidence card',
      'User can compare 2-3 items side-by-side',
      'After 7 days, agent nudges: "Still interested in these 3 items?"',
    ],
    notInScope: [
      'Discounts or price drops (no monetary incentives — constraint)',
      'Social features (comments, sharing) — out of scope for MVP',
      'Cross-app integration (Instagram, YouTube) — too complex for MVP',
      'Full body measurement scanning — privacy risk, defer to v2',
    ],
    techApproach: 'AI agent (LLM-based) that analyzes the user\'s wishlist + purchase history + product data to generate personalized confidence insights. Deployed as a Next.js feature within the Myntra app.',
    testUrl: 'MVP will be deployed as a standalone prototype for fellowship testing',
    successCriteria: '40% of users who see the feature engage with it. 25% relative lift in decision rate vs control.',
  }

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
      userResearch,
      mvp,
      successMetrics,
      risks,
      generatedAt: new Date().toISOString(),
    },
  })
}

function prettify(str: string): string {
  return str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}
