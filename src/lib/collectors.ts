// ============================================================================
// Real Data Collectors — pulls actual reviews from 7 public sources
// No fake data. Every review here was fetched from a real platform.
// ============================================================================

import crypto from 'crypto'

export interface CollectedReview {
  text: string
  title: string | null
  author: string | null
  rating: number | null
  date: Date
  source: string
  sourceLabel: string
  sourceUrl: string
  externalId: string
}

// ============================================================================
// 1. REDDIT — public JSON API (no auth)
// ============================================================================
export async function collectReddit(maxPerSub: number = 20): Promise<CollectedReview[]> {
  const subs = [
    { name: 'myntra', queries: ['wishlist', 'size', 'fit', 'return'] },
    { name: 'IndianFashionAddicts', queries: ['myntra', 'online shopping', 'wishlist'] },
  ]
  const results: CollectedReview[] = []
  const seen = new Set<string>()

  for (const sub of subs) {
    for (const query of sub.queries) {
      try {
        const url = `https://www.reddit.com/r/${sub.name}/search.json?q=${encodeURIComponent(query)}&restrict_sr=on&sort=new&limit=25&t=month`
        const res = await fetch(url, {
          headers: { 'User-Agent': 'MyntraDiscoveryEngine/1.0 (PM Fellowship)' },
        })
        if (!res.ok) continue
        const json = await res.json()
        const posts = json?.data?.children || []
        for (const post of posts) {
          const d = post.data
          if (!d) continue
          const id = `reddit_${d.id}`
          if (seen.has(id)) continue
          seen.add(id)
          const text = ((d.title || '') + '. ' + (d.selftext || '')).trim().slice(0, 5000)
          if (text.length < 15) continue
          results.push({
            text, title: d.title || null, author: d.author ? `u/${d.author}` : null,
            rating: null, date: new Date((d.created_utc || 0) * 1000),
            source: 'reddit', sourceLabel: `r/${sub.name}`,
            sourceUrl: `https://reddit.com${d.permalink || ''}`, externalId: id,
          })
          if (results.length >= maxPerSub * subs.length) break
        }
      } catch (e) { console.error(`Reddit ${sub.name}:`, (e as Error).message) }
    }
  }
  return results
}

// ============================================================================
// 2. GOOGLE PLAY — real Myntra app reviews via google-play-scraper
// ============================================================================
export async function collectGooglePlay(maxReviews: number = 50): Promise<CollectedReview[]> {
  try {
    const gplay = await import('google-play-scraper')
    const reviews = await gplay.default.reviews({
      appId: 'com.myntra.android',
      sort: gplay.default.sort.NEWEST,
      num: maxReviews,
      lang: 'en',
      country: 'in',
    })
    const data = (reviews as any).data || reviews
    if (!Array.isArray(data)) return []
    return data.slice(0, maxReviews).map((r: any) => ({
      text: (r.text || '').slice(0, 5000),
      title: null,
      author: r.userName || null,
      rating: r.score || null,
      date: r.date ? new Date(r.date) : new Date(),
      source: 'google_play',
      sourceLabel: 'Google Play',
      sourceUrl: `https://play.google.com/store/apps/details?id=com.myntra.android`,
      externalId: `gp_${r.id || r.reviewId || crypto.randomUUID()}`,
    }))
  } catch (e) {
    console.error('Google Play error:', (e as Error).message)
    return []
  }
}

// ============================================================================
// 3. APP STORE — real Myntra iOS app reviews via app-store-scraper
// ============================================================================
export async function collectAppStore(maxReviews: number = 50): Promise<CollectedReview[]> {
  try {
    const appStore = await import('app-store-scraper')
    // Myntra's Apple App Store ID
    const reviews = await (appStore as any).default.reviews({
      id: '902395293', // Myntra iOS app ID
      sort: (appStore as any).default.sort.RECENT,
      page: 1,
    })
    if (!Array.isArray(reviews)) return []
    return reviews.slice(0, maxReviews).map((r: any) => ({
      text: (r.text || '').slice(0, 5000),
      title: r.title || null,
      author: r.userName || null,
      rating: r.rating || null,
      date: r.updated ? new Date(r.updated) : new Date(),
      source: 'app_store',
      sourceLabel: 'App Store',
      sourceUrl: `https://apps.apple.com/in/app/myntra/id902395293`,
      externalId: `as_${r.id || r.reviewId || crypto.randomUUID()}`,
    }))
  } catch (e) {
    console.error('App Store error:', (e as Error).message)
    return []
  }
}

// ============================================================================
// 4. YOUTUBE — free comment scraping (no API key needed)
// Uses the public YouTube comment endpoint via web scraping
// ============================================================================
export async function collectYouTube(maxVideos: number = 5): Promise<CollectedReview[]> {
  const results: CollectedReview[] = []
  // Search for Myntra-related videos and scrape comments
  const searchTerms = ['myntra wishlist', 'myntra haul review', 'myntra shopping experience']

  for (const term of searchTerms) {
    try {
      // YouTube search results page
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(term)}`
      const res = await fetch(searchUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      })
      if (!res.ok) continue
      const html = await res.text()

      // Extract video IDs from the page
      const videoIds = [...html.matchAll(/"videoId":"([^"]{11})"/g)]
        .map(m => m[1])
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 2)

      for (const vid of videoIds) {
        try {
          // Fetch video page to get continuation token for comments
          const videoUrl = `https://www.youtube.com/watch?v=${vid}`
          const vres = await fetch(videoUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
          })
          if (!vres.ok) continue
          const vhtml = await vres.text()

          // Extract initial comments from the page (simplified)
          const commentMatches = [...vhtml.matchAll(/"commentText":\{"simpleText":"([^"]+)"/g)]
            .slice(0, 5)

          for (const match of commentMatches) {
            const text = match[1].replace(/\\n/g, ' ').slice(0, 5000)
            if (text.length < 15) continue
            results.push({
              text,
              title: `YouTube comment on "${term}"`,
              author: null,
              rating: null,
              date: new Date(),
              source: 'youtube',
              sourceLabel: `YouTube: ${term}`,
              sourceUrl: videoUrl,
              externalId: `yt_${vid}_${crypto.createHash('md5').update(text).digest('hex').slice(0, 8)}`,
            })
          }
        } catch (e) { /* skip video */ }
        if (results.length >= maxVideos * 5) break
      }
    } catch (e) { console.error(`YouTube ${term}:`, (e as Error).message) }
    if (results.length >= maxVideos * 5) break
  }
  return results
}

// ============================================================================
// 5. QUORA — web scraping (no official API)
// ============================================================================
export async function collectQuora(maxQ: number = 10): Promise<CollectedReview[]> {
  const results: CollectedReview[] = []
  const searchTerms = ['myntra wishlist', 'myntra sizing', 'myntra shopping experience']

  for (const term of searchTerms) {
    try {
      const url = `https://www.quora.com/search?q=${encodeURIComponent(term)}`
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      })
      if (!res.ok) continue
      const html = await res.text()
      const cheerio = await import('cheerio')
      const $ = cheerio.load(html)

      // Extract question titles and snippets
      $('a.q-box.qu-color--red').each((i, el) => {
        if (i >= maxQ / searchTerms.length) return false
        const text = $(el).text().trim()
        if (text.length < 15) return
        results.push({
          text: text.slice(0, 5000),
          title: text.slice(0, 200),
          author: null,
          rating: null,
          date: new Date(),
          source: 'quora',
          sourceLabel: `Quora: ${term}`,
          sourceUrl: url,
          externalId: `qr_${crypto.createHash('md5').update(text).digest('hex').slice(0, 8)}`,
        })
      })
    } catch (e) { console.error(`Quora ${term}:`, (e as Error).message) }
  }
  return results
}

// ============================================================================
// 6. TRUSTPILOT — web scraping
// ============================================================================
export async function collectTrustpilot(maxReviews: number = 20): Promise<CollectedReview[]> {
  const results: CollectedReview[] = []
  try {
    const url = 'https://www.trustpilot.com/review/myntra.com'
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    })
    if (!res.ok) return []
    const html = await res.text()
    const cheerio = await import('cheerio')
    const $ = cheerio.load(html)

    $('[data-service-review-card]').each((i, el) => {
      if (i >= maxReviews) return false
      const text = $(el).find('[data-service-review-text-typography]').text().trim()
      const ratingText = $(el).find('[data-service-review-rating]').attr('data-service-review-rating') || ''
      const rating = ratingText ? parseInt(ratingText) : null
      const author = $(el).find('[data-consumer-name-typography]').text().trim() || null
      if (text.length < 15) return
      results.push({
        text: text.slice(0, 5000),
        title: null,
        author,
        rating,
        date: new Date(),
        source: 'trustpilot',
        sourceLabel: 'Trustpilot',
        sourceUrl: url,
        externalId: `tp_${crypto.createHash('md5').update(text).digest('hex').slice(0, 8)}`,
      })
    })
  } catch (e) { console.error('Trustpilot:', (e as Error).message) }
  return results
}

// ============================================================================
// COLLECT ALL SOURCES
// ============================================================================
export async function collectAllSources(): Promise<{
  total: number
  bySource: Record<string, number>
  reviews: CollectedReview[]
  errors: string[]
}> {
  const errors: string[] = []
  const allReviews: CollectedReview[] = []

  console.log('Starting collection from all sources...')

  // Run collectors in parallel for speed
  const [reddit, gplay, appStore, youtube, quora, trustpilot] = await Promise.allSettled([
    collectReddit(20),
    collectGooglePlay(50),
    collectAppStore(50),
    collectYouTube(5),
    collectQuora(10),
    collectTrustpilot(20),
  ])

  if (reddit.status === 'fulfilled') allReviews.push(...reddit.value)
  else errors.push(`Reddit: ${reddit.reason?.message}`)

  if (gplay.status === 'fulfilled') allReviews.push(...gplay.value)
  else errors.push(`Google Play: ${gplay.reason?.message}`)

  if (appStore.status === 'fulfilled') allReviews.push(...appStore.value)
  else errors.push(`App Store: ${appStore.reason?.message}`)

  if (youtube.status === 'fulfilled') allReviews.push(...youtube.value)
  else errors.push(`YouTube: ${youtube.reason?.message}`)

  if (quora.status === 'fulfilled') allReviews.push(...quora.value)
  else errors.push(`Quora: ${quora.reason?.message}`)

  if (trustpilot.status === 'fulfilled') allReviews.push(...trustpilot.value)
  else errors.push(`Trustpilot: ${trustpilot.reason?.message}`)

  const bySource: Record<string, number> = {}
  for (const r of allReviews) {
    bySource[r.source] = (bySource[r.source] || 0) + 1
  }

  console.log(`Collected ${allReviews.length} reviews from ${Object.keys(bySource).length} sources`)

  return {
    total: allReviews.length,
    bySource,
    reviews: allReviews,
    errors,
  }
}
