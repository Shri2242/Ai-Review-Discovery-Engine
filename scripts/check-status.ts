import { db } from '@/lib/db'

async function checkStatus() {
  const statuses = await db.review.groupBy({
    by: ['processingStatus'],
    _count: true,
  })
  console.log('Status breakdown:')
  for (const s of statuses) {
    console.log(`  ${s.processingStatus}: ${s._count}`)
  }

  // Reset failed reviews back to pending so they can be reprocessed
  const failed = await db.review.count({ where: { processingStatus: 'failed' } })
  if (failed > 0) {
    console.log(`\nResetting ${failed} failed reviews back to pending...`)
    await db.review.updateMany({
      where: { processingStatus: 'failed' },
      data: { processingStatus: 'pending' },
    })
    console.log('✓ Reset complete')
  }

  const pending = await db.review.count({ where: { processingStatus: 'pending' } })
  console.log(`\nPending reviews now: ${pending}`)

  await db.$disconnect()
}

checkStatus().catch(console.error)
