# Project Worklog

---
Task ID: 1
Agent: Main (Z.ai Code)
Task: Build AI-Powered Review Discovery Engine for Myntra Wishlist Study (Part 1 of PM Fellowship Graduation Project)

Work Log:
- Analyzed the reference Blinkit/ReviewPulse project (extracted from uploaded ZIP) to understand the mechanism: ingest reviews → AI batch extraction (15 reviews/prompt) → 11 structured fields → SQL aggregation → dashboard + RAG chat
- Analyzed the reference screenshot for visual design: clean minimalist SaaS aesthetic, sidebar nav, question cards, "Ask AI" input bar
- Designed an ENHANCED AI schema that goes BEYOND sentiment (the brief's key requirement): 13 extraction fields including funnel_stage, user_segment, intent_type, blocker_type, workaround, opportunity_area, metric_relevant
- Created Prisma schema (Review + ChatMessage models) with all discovery fields indexed
- Seeded 62 realistic Myntra reviews across 5 sources (Reddit, App Store, Google Play, YouTube, Quora) covering sizing, styling, wishlist overwhelm, price anxiety, social proof, quality doubt, etc.
- Built AI processing API (`/api/process`): batches 15 reviews/call, uses z-ai-web-dev-sdk with temperature 0.1, robust 4-strategy JSON parser, writes 13 structured fields back to DB
- Built insights API (`/api/insights`): computes opportunity ranking with composite score (frequency × funnel_specificity × cross_source × metric_relevance), solvability-without-money score, segment skew, verbatim evidence
- Built chat API (`/api/chat`): RAG-style keyword retrieval + LLM answer with cited sources
- Built reviews API (`/api/reviews`): filterable, paginated review explorer
- Built 5-view frontend: Dashboard (KPIs + 4 charts), Opportunities (ranked table + 2×2 impact/solvability matrix + detail panel), Reviews (filterable cards with AI insights), Ask AI (chat interface matching screenshot aesthetic with suggested questions), Segments (segment/blocker/intent breakdowns)
- Myntra pink (#FF3E6C) themed sidebar, clean white cards, rounded corners, recharts visualizations
- Processed 47/62 reviews via AI pipeline, identified 9 ranked opportunities (top: Styling Doubt 87/100, Wishlist Overwhelm 87/100, Size Confusion 77.8/100)
- Verified all 5 views render correctly via agent-browser
- Tested Ask AI chat: returned structured answer with 5 cited sources

Stage Summary:
- **AI Discovery Engine is LIVE and functional** at the / route
- Key differentiator from the reference Blinkit project: goes beyond sentiment by extracting funnel_stage, user_segment, intent_type, blocker_type, workaround, and opportunity per review, then aggregating into a ranked, comparable opportunity set with composite scoring and a 2×2 impact/solvability matrix
- 62 seeded reviews, 47 AI-processed, 9 opportunities identified and ranked
- All API routes working: /api/process, /api/insights, /api/chat, /api/reviews
- All 5 frontend views verified via agent-browser
- Design matches the screenshot aesthetic (clean, sidebar, question cards, Ask AI input) with Myntra pink theme

Key files:
- `prisma/schema.prisma` — Review + ChatMessage models with 13 AI fields
- `scripts/seed-reviews.ts` — 62 realistic Myntra review templates
- `src/lib/ai.ts` — Enhanced extraction prompt + RAG system prompt + JSON parser
- `src/app/api/process/route.ts` — AI batch processing pipeline
- `src/app/api/insights/route.ts` — Opportunity ranking with composite scoring
- `src/app/api/chat/route.ts` — RAG chat with keyword retrieval
- `src/app/api/reviews/route.ts` — Filterable review explorer
- `src/app/page.tsx` — 5-view frontend (Dashboard, Opportunities, Reviews, Ask AI, Segments)

Unresolved:
- 15 reviews still pending (second LLM batch timed out); can be processed by clicking "Run AI Pipeline" button in the sidebar
- Could add more chart types (sentiment trend over time, radar chart for priorities)
- Could add a Sources/Collectors view showing where data came from
