import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
import path from 'path';

const OUTPUT_DIR = '/home/z/my-project/discovery-engine-storyboard';

const remainingFrames = [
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

async function generateRemaining() {
  const zai = await ZAI.create();

  console.log(`Generating ${remainingFrames.length} remaining frames...\n`);

  for (let i = 0; i < remainingFrames.length; i++) {
    const frame = remainingFrames[i];
    let attempt = 0;
    const maxAttempts = 5;

    while (attempt < maxAttempts) {
      try {
        attempt++;
        console.log(`[${i + 1}/${remainingFrames.length}] Generating ${frame.filename} (attempt ${attempt})...`);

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
          const waitMs = 20000 * attempt;
          console.log(`  ⏳ Rate limited, waiting ${waitMs / 1000}s before retry...`);
          await sleep(waitMs);
        } else {
          console.error(`  ✗ Failed: ${frame.filename} - ${error.message}\n`);
          break;
        }
      }
    }

    if (i < remainingFrames.length - 1) {
      await sleep(5000);
    }
  }

  console.log('Done.');
}

generateRemaining().catch(console.error);
