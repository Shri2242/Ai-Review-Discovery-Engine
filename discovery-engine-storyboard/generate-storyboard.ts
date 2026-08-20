import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
import path from 'path';

const OUTPUT_DIR = '/home/z/my-project/discovery-engine-storyboard';

interface StoryboardFrame {
  filename: string;
  prompt: string;
}

const frames: StoryboardFrame[] = [
  {
    filename: '01-dashboard.png',
    prompt: `Modern clean SaaS analytics dashboard UI, web application screenshot, light theme with white background and emerald green accent color, professional product design.
Top navigation bar with logo "Wishlist Discovery Engine" on left, nav items "Dashboard", "Sources", "Opportunities", "Segments", "Methodology" on right.
Hero section with title "Wishlist to Purchase Discovery Engine" and subtitle "AI-powered opportunity ranking from 12,847 user conversations".
Four large KPI cards in a row showing: "Sources Analyzed: 7", "Conversations Coded: 12,847", "Opportunities Identified: 14", "Top Opportunity Score: 8.7/10".
Below the cards, a horizontal pipeline visualization showing 4 connected stages with icons: "1. Ingest" then arrow then "2. Code" then arrow then "3. Quantify" then arrow then "4. Rank". Each stage has a small count badge.
Clean typography, sans-serif font, generous whitespace, subtle shadows on cards, data visualization aesthetic. No people. High quality, detailed, professional UI mockup.`
  },
  {
    filename: '02-ingestion.png',
    prompt: `Modern clean SaaS data ingestion dashboard UI, web application screenshot, light theme with white background and emerald green and amber accent colors.
Top nav bar with "Wishlist Discovery Engine" logo, "Sources" page active.
Page title "Data Ingestion" with subtitle "Multi-source conversation collection with normalization".
Left panel: vertical list of 6 source cards stacked, each card shows source name, icon, volume count, and a small green status dot. Sources listed: "Reddit - r/IndianFashionAddicts, r/myntra - 4,212 conversations", "App Store Reviews - 3,108", "Play Store Reviews - 2,847", "YouTube Comments - 1,543", "Quora Q&A - 892", "Trustpilot - 245". 
Right panel: a large donut chart showing source distribution with percentages, and below it three small stat tiles: "Normalized Frequency: ON", "Deduplication: 98.2%", "Hinglish Detected: 41%".
Clean modern design, sans-serif typography, subtle shadows, professional data dashboard aesthetic. No people. High quality, detailed UI mockup.`
  },
  {
    filename: '03-llm-coding.png',
    prompt: `Modern clean SaaS UI showing AI structured extraction, web application screenshot, light theme with white background and emerald green accent.
Top nav bar, "Coding Pipeline" page active.
Page title "LLM Structured Coding" with subtitle "Each conversation coded into 9 behavioral dimensions".
Left side 40 percent width: a scrollable list of raw user reviews, each review card shows source badge, text snippet like "Saved 3 anarkalis for my cousin wedding but size chart made no sense, ended up buying from local store", and a small green checkmark labeled CODED.
Right side 60 percent width: a structured JSON panel showing extracted fields with syntax highlighting: behavior_signal saved_to_wishlist_then_abandoned, underlying_need size_confidence, funnel_stage decision, segment_markers occasion_shopper wedding, workaround_described visited_local_store, bookmarking_vs_intent intent, verbatim saved 3 anarkalis, extraction_confidence 0.88.
A small floating badge "Coded 12847 of 12847" in top right.
Clean modern developer-tool aesthetic, monospace font for JSON, sans-serif for UI, professional design. No people. High quality, detailed UI mockup.`
  },
  {
    filename: '04-ranked-opportunities.png',
    prompt: `Modern clean SaaS UI showing a ranked data table, web application screenshot, light theme with white background and emerald green accent.
Top nav bar, "Opportunities" page active.
Page title "Ranked Opportunity Shortlist" with subtitle "14 opportunities identified, 8 passed metric-anchor filter".
A large professional data table with columns: Rank, Opportunity, Funnel Stage, Frequency, Funnel Specificity, Composite Score, Sample Verbatim.
Row 1 highlighted with emerald left border: 1 Sizing uncertainty at wishlist stage causes decision postponement Decision High 71percent 8.7 saved 3 kurtis cant decide size without trying.
Row 2: 2 Styling and occasion match confidence gap Decision Medium 48percent 7.4 no idea if this works for a daytime wedding.
Row 3: 3 Wishlist overwhelm and comparison paralysis Consideration Medium 83percent 6.9 I have 40 saved items just give up.
Row 4: 4 Bookmarking vs intent ambiguity Wishlist Add High 91percent 6.5 saving for inspiration probably wont buy.
Row 5: 5 Social proof absence for new products Decision Low 39percent 5.8 wish I could see how it looks on real people.
Each row has alternating subtle background. Composite score shown as a small horizontal bar chart in the cell.
Clean modern data table design, professional analytics aesthetic. No people. High quality, detailed UI mockup.`
  },
  {
    filename: '05-prioritization-matrix.png',
    prompt: `Modern clean SaaS UI showing a 2x2 prioritization scatter plot chart, web application screenshot, light theme with white background and emerald green and amber accents.
Top nav bar, "Prioritization" page active.
Page title "Impact vs Solvability Matrix" with subtitle "Opportunities plotted by composite impact score and solvability without monetary incentives".
A large scatter plot chart taking 70 percent of the screen. X-axis labeled "Solvability Without Money" from Low to High. Y-axis labeled "Composite Impact Score" from 0 to 10.
Four quadrants labeled: top-right "PURSUE" with emerald green background tint, top-left "HARD BUT WORTHY" with amber tint, bottom-right "QUICK WINS" with light green, bottom-left "DEPRIORITIZE" with gray.
Scattered dots labeled with opportunity numbers: dot 1 Sizing in top-right at high solvability score 8.7 larger emerald circle. Dot 2 Styling in top-right at medium-high solvability score 7.4. Dot 3 Wishlist overwhelm in top-right at high solvability score 6.9. Dot 4 Bookmarking in middle score 6.5. Dot 5 Social proof in top-right score 5.8. A few smaller gray dots in bottom-left deprioritize quadrant.
A legend on the right side showing dot size equals frequency, dot color equals segment skew.
Right side panel 30 percent: Top-right quadrant 5 opportunities. Recommended focus Opportunity 1 Sizing uncertainty.
Clean modern data visualization, professional chart design, clear labels. No people. High quality, detailed UI mockup.`
  },
  {
    filename: '06-recommendation.png',
    prompt: `Modern clean SaaS UI showing a final recommendation card, web application screenshot, light theme with white background and emerald green accent.
Top nav bar, "Recommendation" page active.
Page title "Recommended Opportunity" with subtitle "Decision-ready output anchored to business metric".
A large hero card centered on screen with emerald green top border. Inside the card:
Large heading "Opportunity 1: Sizing Uncertainty at Wishlist Stage"
A "Composite Score 8.7 out of 10" badge in emerald.
A section "Causal Path to Metric" with a horizontal flow diagram: "Solve sizing confidence" then arrow then "User resolves decision faster" then arrow then "Decision rate increases" then arrow then "30-day wishlist conversion improves". Each step in a small pill.
A section "Why This Ranks 1" with three bullet points: "Highest funnel specificity 71percent", "Corroborated across 3 sources", "Solvable without monetary incentives".
A section "Evidence" with three real quotes in quotation marks with source badges: Reddit, Play Store, YouTube.
A section "Segment Skew" with a small horizontal bar chart showing 64 percent occasion shoppers, 22 percent casual browsers, 14 percent others.
Below the card, two buttons: "Export to Deck" emerald filled and "View Methodology" outline.
Clean modern professional design, generous whitespace, premium analytics product aesthetic. No people. High quality, detailed UI mockup.`
  }
];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function generateAll() {
  const zai = await ZAI.create();

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log(`Generating ${frames.length} storyboard frames sequentially...\n`);

  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];
    let attempt = 0;
    const maxAttempts = 4;

    while (attempt < maxAttempts) {
      try {
        attempt++;
        console.log(`[${i + 1}/${frames.length}] Generating ${frame.filename} (attempt ${attempt})...`);

        const response = await zai.images.generations.create({
          prompt: frame.prompt,
          size: '1344x768' as any
        });

        const imageBase64 = response.data[0].base64;
        const buffer = Buffer.from(imageBase64, 'base64');
        const outputPath = path.join(OUTPUT_DIR, frame.filename);
        fs.writeFileSync(outputPath, buffer);

        console.log(`  ✓ Success: ${frame.filename} (${(buffer.length / 1024).toFixed(1)} KB)\n`);
        break;
      } catch (error: any) {
        const isRateLimit = error.message && error.message.includes('429');
        if (isRateLimit && attempt < maxAttempts) {
          const waitMs = 15000 * attempt;
          console.log(`  ⏳ Rate limited, waiting ${waitMs / 1000}s before retry...`);
          await sleep(waitMs);
        } else {
          console.error(`  ✗ Failed: ${frame.filename} - ${error.message}\n`);
          break;
        }
      }
    }

    // Small delay between successful generations to avoid rate limits
    if (i < frames.length - 1) {
      await sleep(3000);
    }
  }

  console.log('Storyboard generation complete.');
  console.log(`Output directory: ${OUTPUT_DIR}`);
}

generateAll().catch(console.error);
