// Real Reddit collector — uses Reddit's public JSON API (no auth required)
// Based on the mechanism from the reference ReviewPulse project

export interface CollectedPost {
  text: string
  title: string | null
  author: string | null
  date: Date
  source: string
  sourceLabel: string
  sourceUrl: string
  externalId: string
}

const SUBREDDITS = [
  { name: 'myntra', label: 'r/myntra', queries: ['wishlist', 'size', 'fit', 'return', 'sale'] },
  { name: 'IndianFashionAddicts', label: 'r/IndianFashionAddicts', queries: ['myntra', 'online shopping', 'wishlist', 'sizing'] },
]

export async function collectRedditPosts(maxPerSub: number = 25): Promise<CollectedPost[]> {
  const allPosts: CollectedPost[] = []
  const seen = new Set<string>()

  for (const sub of SUBREDDITS) {
    for (const query of sub.queries) {
      try {
        const url = `https://www.reddit.com/r/${sub.name}/search.json?q=${encodeURIComponent(query)}&restrict_sr=on&sort=new&limit=25&t=month`
        const res = await fetch(url, {
          headers: { 'User-Agent': 'MyntraDiscoveryEngine/1.0 (PM Fellowship Project)' },
        })

        if (!res.ok) {
          console.error(`Reddit fetch failed for ${sub.name} q=${query}: ${res.status}`)
          continue
        }

        const json = await res.json()
        const posts = json?.data?.children || []

        for (const post of posts) {
          const data = post.data
          if (!data) continue

          const id = `reddit_${data.id}`
          if (seen.has(id)) continue
          seen.add(id)

          // Combine title + selftext, skip if too short
          const title = data.title || ''
          const selftext = (data.selftext || '').slice(0, 5000)
          const text = (title + '. ' + selftext).trim()
          if (text.length < 15) continue

          allPosts.push({
            text,
            title: title || null,
            author: data.author ? `u/${data.author}` : null,
            date: new Date((data.created_utc || 0) * 1000),
            source: 'reddit',
            sourceLabel: sub.label,
            sourceUrl: `https://reddit.com${data.permalink || ''}`,
            externalId: id,
          })

          if (allPosts.length >= maxPerSub * SUBREDDITS.length) break
        }
      } catch (e) {
        console.error(`Reddit collection error for ${sub.name}:`, e)
      }
    }
  }

  return allPosts
}
