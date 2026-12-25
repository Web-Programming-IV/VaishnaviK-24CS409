/**
 * EXP 9 - Advanced MongoDB Operations Verification Script
 * Tests search, filtering, validation, sorting, pagination, and aggregation pipelines.
 * Usage: node test-advanced-mongo.js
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

function assert(cond, label, detail = '') {
  if (cond) console.log(`[PASS] ${label}`)
  else {
    console.error(`[FAIL] ${label}${detail ? ` — ${detail}` : ''}`)
    process.exitCode = 1
  }
}

async function run() {
  console.log('=== GearShare EXP 9 Advanced MongoDB Operations Tests ===')

  // 1. Pagination
  const page1 = await req('/api/tools?page=1&limit=2')
  assert(
    page1.status === 200 &&
      page1.data.page === 1 &&
      page1.data.limit === 2 &&
      typeof page1.data.totalCount === 'number' &&
      typeof page1.data.totalPages === 'number',
    'Pagination metadata returned (page, limit, totalCount, totalPages)'
  )

  // 2. Sorting
  const sortedAsc = await req('/api/tools?sort=price_asc')
  const ascPrices = (sortedAsc.data.data || []).map((t) => t.rentalPrice)
  const isAsc = ascPrices.every((p, i) => i === 0 || p >= ascPrices[i - 1])
  assert(sortedAsc.status === 200 && isAsc, 'Sorting by price ascending (price_asc) works')

  const sortedDesc = await req('/api/tools?sort=price_desc')
  const descPrices = (sortedDesc.data.data || []).map((t) => t.rentalPrice)
  const isDesc = descPrices.every((p, i) => i === 0 || p <= descPrices[i - 1])
  assert(sortedDesc.status === 200 && isDesc, 'Sorting by price descending (price_desc) works')

  // 3. Invalid filter validation
  const badRange = await req('/api/tools?minPrice=500&maxPrice=100')
  assert(badRange.status === 400, 'Invalid price range (minPrice > maxPrice) rejected with 400')

  const badCategory = await req('/api/tools?category=InvalidCat')
  assert(badCategory.status === 400, 'Invalid category filter rejected with 400')

  const badPage = await req('/api/tools?page=0')
  assert(badPage.status === 400, 'Invalid page number (0) rejected with 400')

  // 4. Aggregation summary endpoint
  const summary = await req('/api/tools/stats/summary')
  assert(
    summary.status === 200 &&
      Array.isArray(summary.data.byCategory) &&
      Array.isArray(summary.data.byAvailability) &&
      Array.isArray(summary.data.bySeller) &&
      typeof summary.data.summary?.totalTools === 'number',
    'MongoDB aggregation endpoint (/api/tools/stats/summary) returned category, availability, seller & price stats'
  )

  console.log('Aggregation snapshot:', JSON.stringify(summary.data.summary))
  console.log('=== EXP 9 tests finished ===')
}

run().catch((err) => {
  console.error('Test runner error:', err.message)
  process.exit(1)
})
