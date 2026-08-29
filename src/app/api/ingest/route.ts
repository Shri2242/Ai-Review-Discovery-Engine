import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import crypto from 'crypto'

// POST /api/ingest — manual CSV upload
export async function POST(req: NextRequest) {
  try {
    const { csv } = await req.json()
    if (!csv || typeof csv !== 'string') {
      return NextResponse.json({ success: false, error: 'CSV text is required' }, { status: 400 })
    }

    // Parse CSV (simple parser — handles basic CSV with headers)
    const lines = csv.trim().split('\n')
    if (lines.length < 2) {
      return NextResponse.json({ success: false, error: 'CSV must have a header row and at least one data row' }, { status: 400 })
    }

    const headers = parseCsvLine(lines[0]).map(h => h.trim().toLowerCase())
    const textIdx = headers.indexOf('text')
    const ratingIdx = headers.indexOf('rating')
    const sourceIdx = headers.indexOf('source')
    const authorIdx = headers.indexOf('author')
    const titleIdx = headers.indexOf('title')

    if (textIdx === -1) {
      return NextResponse.json({ success: false, error: 'CSV must have a "text" column' }, { status: 400 })
    }

    let inserted = 0
    let duplicates = 0
    let errors = 0

    for (let i = 1; i < lines.length; i++) {
      try {
        const cols = parseCsvLine(lines[i])
        const text = cols[textIdx]?.trim()
        if (!text || text.length < 5) { errors++; continue }

        const rating = ratingIdx >= 0 ? parseInt(cols[ratingIdx]) || null : null
        const source = sourceIdx >= 0 ? cols[sourceIdx]?.trim() || 'manual_upload' : 'manual_upload'
        const author = authorIdx >= 0 ? cols[authorIdx]?.trim() || null : null
        const title = titleIdx >= 0 ? cols[titleIdx]?.trim() || null : null

        const dateStr = new Date().toISOString().slice(0, 10)
        const contentHash = crypto.createHash('sha256').update(`${text}|${source}|${dateStr}`).digest('hex')

        try {
          await db.review.create({
            data: {
              source,
              sourceLabel: source,
              authorName: author,
              reviewDate: new Date(),
              rating,
              title,
              reviewText: text,
              language: 'en',
              contentHash,
              processingStatus: 'pending',
            },
          })
          inserted++
        } catch (e: any) {
          if (e.code === 'P2002') duplicates++
          else errors++
        }
      } catch {
        errors++
      }
    }

    return NextResponse.json({
      success: true,
      inserted,
      duplicates,
      errors,
      total: lines.length - 1,
    })
  } catch (error: any) {
    console.error('Ingest error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

// Simple CSV line parser (handles quoted fields)
function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }
  result.push(current)
  return result
}
