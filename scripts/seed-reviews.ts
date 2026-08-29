import { db } from '@/lib/db'
import crypto from 'crypto'

// Realistic Myntra review/comment templates organized by category + sentiment + blocker
// These mimic real App Store, Play Store, Reddit, YouTube, and Quora conversations

interface Template {
  text: string
  source: string
  sourceLabel: string
  rating?: number
  title?: string
  author?: string
  daysAgo: number
}

const templates: Template[] = [
  // === SIZING / FIT UNCERTAINTY (the #1 opportunity) ===
  { text: "Saved 3 anarkalis for my cousin's wedding but the size chart made no sense. Ended up buying from a local store because I couldn't risk it. Myntra really needs to fix their sizing guide.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', rating: 2, title: 'Size chart confusion', author: 'u/priya_shopping', daysAgo: 5 },
  { text: "I keep adding kurtis to my wishlist hoping I'll figure out the size later, then I just forget about them. Wish there was a way to know if it'll fit without ordering.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 3, title: 'Wishlist but never buy', author: 'Ananya R.', daysAgo: 12 },
  { text: "The size guide is so confusing. For the same brand, M is 38 in one dress and 40 in another. How am I supposed to decide? I saved 5 tops and bought none.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 2, title: 'Inconsistent sizes', author: 'deepika_92', daysAgo: 8 },
  { text: "Wish Myntra showed how clothes fit real people, not just model photos. I never know if a medium will be too loose or too tight on me. Usually end up not buying.", source: 'youtube', sourceLabel: 'YouTube haul comment', author: 'comments_user', daysAgo: 18 },
  { text: "Saved this lehenga for Diwali but the size options were XL and XXL only, and I had no idea if XL would fit. Went to a shop instead. Lost a sale there.", source: 'reddit', sourceLabel: 'r/myntra', rating: 1, title: 'Lost sale - size uncertainty', author: 'u/festival_shopper', daysAgo: 22 },
  { text: "Why can't I enter my measurements and get a size recommendation? Every time I save something I have to go to the brand's own website to check sizing. Too much effort.", source: 'quora', sourceLabel: 'Quora Q&A', author: 'QuoraUser_3421', daysAgo: 30 },
  { text: "The fit is always a gamble. I've saved so many things and only buy when there's free returns because I know I'll probably return it. Otherwise it stays in wishlist forever.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 3, title: 'Fit is a gamble', author: 'Rohan M.', daysAgo: 3 },
  { text: "Myntra needs a 'fits like' feature. I saved 4 dresses from different brands and have no way to compare their fit. Ended up buying nothing.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', author: 'u/confused_buyer', daysAgo: 15 },
  { text: "Size chart says 38 = medium but the dress I got was huge. Now I'm scared to buy anything from my wishlist without trying. This is why I have 47 saved items and bought 2.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 2, title: 'Size chart is wrong', author: 'sneha_p', daysAgo: 7 },
  { text: "I love the app but the sizing across brands is a nightmare. I wishlist things from 5 different brands and they all fit differently. Make it easier please!", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 4, title: 'Great app, sizing nightmare', author: 'Kavya S.', daysAgo: 25 },

  // === STYLING / OCCASION CONFIDENCE ===
  { text: "Saved this dress for an office party but I have no idea if it's appropriate. No styling suggestions, no occasion tags. Is it too casual? Too formal? Ended up wearing something I already had.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', rating: 3, author: 'u/office_fashion', daysAgo: 9 },
  { text: "There should be a way to see how to style an item. I saved a blazer but don't know what to pair it with. Without styling ideas I just keep it in wishlist and move on.", source: 'quora', sourceLabel: 'Quora Q&A', author: 'QuoraUser_8812', daysAgo: 14 },
  { text: "Bought a saree for a wedding after keeping it in wishlist for 2 weeks. Had to watch 5 YouTube videos to figure out if the blouse would look good. Myntra should show complete looks.", source: 'youtube', sourceLabel: 'YouTube comment', rating: 3, author: 'video_watcher', daysAgo: 20 },
  { text: "I save so many things for occasions but never know if they'll work together. A capsule wardrobe feature would be amazing. Right now I just save and overthink and buy nothing.", source: 'reddit', sourceLabel: 'r/myntra', author: 'u/overthinker', daysAgo: 11 },
  { text: "Wish there were occasion-based collections. I saved 10 things for a Goa trip and none of them obviously go together. Ended up buying from Zara where the mannequins showed full looks.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 2, title: 'No styling help', author: 'TravelGal', daysAgo: 6 },
  { text: "The app shows me products but never shows me how to wear them. I have a wishlist full of single items I'm too scared to buy because I don't know how to style them.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 3, title: 'Show me how to wear it', author: 'fashion_newbie', daysAgo: 28 },
  { text: "For wedding shopping I had to DM my friend photos of everything in my wishlist to ask if it matches. Why can't the app tell me if two saved items go together?", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', author: 'u/bride_to_be', daysAgo: 17 },
  { text: "Saved a crop top but no idea what bottom to pair it with. Myntra shows 'complete the look' sometimes but it's always expensive items. Just want basic styling ideas.", source: 'quora', sourceLabel: 'Quora Q&A', author: 'QuoraUser_2298', daysAgo: 33 },

  // === WISHLIST OVERWHELM / COMPARISON PARALYSIS ===
  { text: "I have 80+ items in my wishlist and it's just overwhelming now. I can't even remember why I saved half of them. Every time I open it I just close it. Need a way to organize or prioritize.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', rating: 2, title: 'Wishlist is a mess', author: 'u/overwhelmed_user', daysAgo: 4 },
  { text: "My wishlist has become a dumping ground. 60 items, no folders, no notes on why I saved them. I've bought maybe 3 things from it in the last year. The feature needs a rethink.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 2, title: 'Wishlist needs folders', author: 'Riya K.', daysAgo: 16 },
  { text: "When I have 40 saved kurtis, how am I supposed to choose? There's no comparison feature. I end up buying nothing because comparing them manually is exhausting.", source: 'reddit', sourceLabel: 'r/myntra', author: 'u/indecisive', daysAgo: 21 },
  { text: "The wishlist is useless once it goes above 20 items. You can't sort, can't filter, can't compare. I just give up and search fresh every time. Why even save?", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 1, title: 'Wishlist is broken', author: 'frustrated_shopper', daysAgo: 2 },
  { text: "I save things intending to decide later but 'later' never comes because the list is too long. A 'top picks from your wishlist' feature would actually make me buy.", source: 'quora', sourceLabel: 'Quora Q&A', author: 'QuoraUser_5567', daysAgo: 19 },
  { text: "Comparison should be built-in. I saved 3 similar dresses and wanted to compare fabric, length, price side by side. No such feature. So I just... didn't decide.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 3, title: 'Need compare feature', author: 'Aarti M.', daysAgo: 26 },
  { text: "My wishlist is 90 items deep. I've accepted it's just a bookmarking tool at this point, not a shopping tool. Maybe 5% conversion rate if I'm honest.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', author: 'u/realist_shopper', daysAgo: 10 },
  { text: "Please add folders or tags to wishlist! I have wedding items mixed with gym clothes mixed with office wear. It's chaos. I never buy because I can't find what I wanted.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 2, title: 'Organize my wishlist', author: 'messy_maria', daysAgo: 13 },

  // === PRICE ANXIETY ===
  { text: "I save things and wait for the price to drop. But Myntra's sales are so random I sometimes miss them. Wish there was a price tracking feature so I know when to actually buy.", source: 'reddit', sourceLabel: 'r/myntra', rating: 3, author: 'u/bargain_hunter', daysAgo: 7 },
  { text: "The wishlist doesn't tell me if something I saved has gone on sale. I have to manually check every item. By the time I check, my size is gone. Frustrating.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 2, title: 'No sale alerts on wishlist', author: 'savings_sarah', daysAgo: 24 },
  { text: "I saved a jacket for 2 months waiting for it to go on sale. It never did. I finally bought it full price elsewhere. If I'd known it wouldn't drop, I'd have bought it sooner.", source: 'quora', sourceLabel: 'Quora Q&A', author: 'QuoraUser_1123', daysAgo: 31 },
  { text: "Price history would help so much. I save items but never know if the current price is good or if I should wait. Without that info I just... wait indefinitely.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', author: 'u/patient_buyer', daysAgo: 8 },
  { text: "I have 30 items in wishlist and I'm just waiting for the EORS sale. But I always forget which items I wanted and end up buying random sale stuff instead.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 3, title: 'Waiting for sales', author: 'sale_waiter', daysAgo: 15 },
  { text: "Saved items should show if they were ever cheaper. I don't want to buy at full price if it was 30% off last month. Transparency about pricing would help me decide faster.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 2, title: 'Show price history', author: 'smart_shopper', daysAgo: 27 },

  // === SOCIAL PROOF / REVIEWS ===
  { text: "I never buy from wishlist if there are no reviews or photos from real buyers. Model photos look great but I want to see how it looks on a normal person. No reviews = no purchase.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', rating: 3, author: 'u/cautious_buyer', daysAgo: 6 },
  { text: "New products on Myntra have zero reviews. I save them hoping reviews will come, but they never do for niche items. So I never buy them. Wish there was more social proof.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 2, title: 'Need more reviews', author: 'review_reader', daysAgo: 18 },
  { text: "I always check Instagram for real photos before buying from Myntra. If I can't find anyone wearing it, I don't buy. The app should integrate user photos somehow.", source: 'quora', sourceLabel: 'Quora Q&A', author: 'QuoraUser_4456', daysAgo: 23 },
  { text: "Customer photos in reviews are the only reason I buy anything. If a wishlist item has no photos, I skip it. Myntra should incentivize photo reviews to help people like me decide.", source: 'reddit', sourceLabel: 'r/myntra', author: 'u/visual_buyer', daysAgo: 12 },
  { text: "Why are there so few reviews on Myntra compared to Amazon? I save things and check back weeks later — still no reviews. Without social proof I can't commit to buying.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 2, title: 'Not enough reviews', author: 'doubting_thomas', daysAgo: 29 },

  // === APP UI / NAVIGATION ===
  { text: "The app crashes every time I open my wishlist. Have to restart 2-3 times. By then I've lost interest in shopping. Fix the bugs before adding features.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 1, title: 'Crashes on wishlist', author: 'crash_victim', daysAgo: 1 },
  { text: "Wishlist button is in a weird spot now after the update. Took me a week to find it. Probably missed buying things I wanted because I couldn't access my saved items.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 2, title: 'Where is wishlist?', author: 'lost_user', daysAgo: 14 },
  { text: "Loading takes forever. I open the app, try to check my wishlist, and it just spins. I give up and close it. Happens 3-4 times a week.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 1, title: 'Too slow', author: 'impatient', daysAgo: 5 },
  { text: "The search is terrible now. I can't find things I saved because they changed the category names. My wishlist items are just... lost in the app somewhere.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 2, title: "Can't find saved items", author: 'lost_and_found', daysAgo: 20 },

  // === DELIVERY / RETURNS ===
  { text: "Last order arrived 5 days late. Now I'm hesitant to buy time-sensitive items from my wishlist. If I need it for an occasion, I can't risk Myntra's delivery anymore.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 2, title: 'Late delivery', author: 'disappointed', daysAgo: 9 },
  { text: "Returns are such a hassle. I have to pack, print label, wait for pickup. Because of this I only buy from wishlist if I'm 90% sure I'll keep it. That means most things stay in wishlist.", source: 'reddit', sourceLabel: 'r/myntra', rating: 2, author: 'u/hates_returns', daysAgo: 16 },
  { text: "Return pickup never comes on time. I've stopped ordering anything I'm not sure about. My wishlist is full of 'maybe' items I'll never buy because returns are too painful.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 1, title: 'Returns are awful', author: 'return_phobic', daysAgo: 11 },
  { text: "If returns were easier I'd buy so much more from my wishlist. Right now the risk of being stuck with something I don't like is too high. Free and easy returns = more purchases.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 3, title: 'Make returns easier', author: 'risk_averse', daysAgo: 22 },

  // === QUALITY DOUBT ===
  { text: "Fabric quality is always a surprise. Photos look premium but the actual product feels cheap. I save items but hesitate to buy because I can't judge quality online.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', rating: 2, author: 'u/quality_conscious', daysAgo: 13 },
  { text: "Wish there were fabric swatches or detailed material descriptions. I saved a silk saree but wasn't sure if it was real silk or art silk. Didn't buy because of the uncertainty.", source: 'quora', sourceLabel: 'Quora Q&A', author: 'QuoraUser_7789', daysAgo: 25 },
  { text: "The product descriptions are so generic. 'Premium fabric' means nothing. I have items in wishlist for months because I can't tell if the quality will be worth the price.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 2, title: 'Vague descriptions', author: 'skeptical', daysAgo: 17 },
  { text: "Video reviews of products would help so much. I need to see the fabric move, see it in natural light. Without that I'm just gambling with my wishlist purchases.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', author: 'u/detail_oriented', daysAgo: 19 },

  // === POSITIVE / GENUINE INTENT CONVERSIONS ===
  { text: "Love the wishlist feature! I save items throughout the month and buy my favorites during sales. Bought 4 items from my wishlist last month, all fit perfectly.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 5, title: 'Love it', author: 'happy_customer', daysAgo: 3 },
  { text: "Myntra's wishlist is how I plan my seasonal shopping. Save through the month, review at month-end, buy the top 3-4. Works great for me. Conversion rate is decent if you're organized.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', rating: 5, author: 'u/organized_shopper', daysAgo: 8 },
  { text: "The app is genuinely good for fashion discovery. I save a lot but also buy a lot — maybe 30% of what I save. The key is knowing your size in each brand.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 4, title: 'Good app', author: 'satisfied_user', daysAgo: 12 },
  { text: "Been using Myntra for 3 years. Wishlist is my favorite feature. I save, wait for sales, and buy strategically. Got some amazing pieces this way.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 5, title: '3 year user', author: 'loyal_customer', daysAgo: 26 },

  // === ASPIRATIONAL / BOOKMARKING ===
  { text: "I use wishlist as a mood board basically. Save things I love but can't afford or don't need. It's more about inspiration than shopping. Probably buy 1 out of 50 saved items.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', author: 'u/dreamer', daysAgo: 7 },
  { text: "My wishlist is basically my Pinterest. I save aspirational pieces I'll never actually buy. It's a 'someday maybe' list, not a shopping list. And that's fine!", source: 'quora', sourceLabel: 'Quora Q&A', author: 'QuoraUser_3344', daysAgo: 21 },
  { text: "I save luxury items I can't afford just to look at them sometimes. It's window shopping. Myntra probably hates users like me but the wishlist is my dream board.", source: 'reddit', sourceLabel: 'r/myntra', author: 'u/window_shopper', daysAgo: 14 },

  // === TREND-DRIVEN ===
  { text: "I save trending items but by the time I decide, they're out of stock or the trend has passed. Wish wishlist alerted me when stock is low on my saved items.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 3, title: 'Stock alerts please', author: 'trend_follower', daysAgo: 10 },
  { text: "Saw a trend on Instagram, saved 5 similar items on Myntra, but couldn't decide which captured the trend best. Ended up buying from a fast fashion brand that was cheaper.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', author: 'u/trend_chaser', daysAgo: 18 },
  { text: "The 'trending' section is helpful but items sell out so fast. I save them but by the time I'm ready to buy, my size is gone. Need stock alerts on wishlist items.", source: 'app_store', sourceLabel: 'App Store Reviews', rating: 3, title: 'Stock issues', author: 'trend_victim', daysAgo: 6 },

  // === GIFT BUYING ===
  { text: "Shopping for my wife is impossible on Myntra. I save things she might like but can't share the wishlist with her to get her opinion. A share feature would help so much.", source: 'google_play', sourceLabel: 'Google Play Reviews', rating: 2, title: 'No wishlist sharing', author: 'gift_husband', daysAgo: 15 },
  { text: "I save items to gift to my sister but there's no way to mark them as 'gift' or add notes. When I come back weeks later I forget why I saved them or who they were for.", source: 'quora', sourceLabel: 'Quora Q&A', author: 'QuoraUser_9988', daysAgo: 28 },
  { text: "Wishlist sharing is a must-have. I want to save options for a gift and let my mom pick which one. Currently I have to screenshot everything and send on WhatsApp. So clunky.", source: 'reddit', sourceLabel: 'r/IndianFashionAddicts', author: 'u/gift_giver', daysAgo: 11 },
]

function hash(text: string, source: string, dateStr: string) {
  return crypto.createHash('sha256').update(`${text}|${source}|${dateStr}`).digest('hex')
}

async function seed() {
  console.log('Clearing existing reviews...')
  await db.review.deleteMany({})
  await db.chatMessage.deleteMany({})

  console.log(`Seeding ${templates.length} reviews...`)

  for (const t of templates) {
    const reviewDate = new Date()
    reviewDate.setDate(reviewDate.getDate() - t.daysAgo)
    const dateStr = reviewDate.toISOString().slice(0, 10)

    await db.review.create({
      data: {
        source: t.source,
        sourceLabel: t.sourceLabel,
        sourceUrl: t.source === 'reddit' ? `https://reddit.com/${t.sourceLabel}` : undefined,
        authorName: t.author,
        reviewDate,
        rating: t.rating ?? null,
        title: t.title,
        reviewText: t.text,
        language: 'en',
        contentHash: hash(t.text, t.source, dateStr),
        processingStatus: 'pending',
      },
    })
  }

  console.log(`✓ Seeded ${templates.length} reviews successfully.`)

  const bySource = await db.review.groupBy({ by: ['source'], _count: true })
  console.log('By source:', bySource.map(s => `${s.source}: ${s._count}`).join(', '))

  await db.$disconnect()
}

seed().catch((e) => {
  console.error(e)
  process.exit(1)
})
