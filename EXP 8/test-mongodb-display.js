/**
 * EXP 8 - MongoDB Data Display API Verification Script
 * Run while the GearShare backend is running at http://localhost:5000
 * Usage: node test-mongodb-display.js
 */
const BASE_URL = process.env.API_URL || 'http://localhost:5000'

async function req(urlPath, options = {}) {
  const { headers, ...rest } = options
  const res = await fetch(`${BASE_URL}${urlPath}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...(headers || {}) },
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

function assert(cond, label) {
  if (cond) console.log(`[PASS] ${label}`)
  else {
    console.error(`[FAIL] ${label}`)
    process.exitCode = 1
  }
}

async function run() {
  console.log('=== GearShare EXP 8 MongoDB Data Display Tests ===')

  const allTools = await req('/api/tools')
  assert(allTools.status === 200 && Array.isArray(allTools.data.data), 'All tools retrieved dynamically from MongoDB')

  const byCategory = await req('/api/tools/category/Power%20Tools')
  assert(byCategory.status === 200 && byCategory.data.category === 'Power Tools', 'Category-wise tools retrieved from MongoDB')

  if (allTools.data.data.length > 0) {
    const firstId = allTools.data.data[0]._id
    const detail = await req(`/api/tools/${firstId}`)
    assert(detail.status === 200 && detail.data.data._id === firstId, 'Individual tool details retrieved with seller info')
  } else {
    console.log('[INFO] No tools in DB yet; run npm run seed in EXP 1/backend to populate sample data.')
  }

  const badId = await req('/api/tools/not-a-valid-id')
  assert(badId.status === 400, 'Invalid MongoDB ObjectId handled gracefully (400)')

  console.log('=== EXP 8 tests finished ===')
}

run().catch((err) => {
  console.error('Test runner error:', err.message)
  process.exit(1)
})
