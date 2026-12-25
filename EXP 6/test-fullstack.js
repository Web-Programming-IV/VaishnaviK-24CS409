/**
 * EXP 6 - Full-Stack Integration Test Script
 * Run while the GearShare backend is running at http://localhost:5000
 * Usage: node test-fullstack.js
 */
const BASE_URL = process.env.API_URL || 'http://localhost:5000'

async function req(path, options = {}) {
  const { headers, ...rest } = options
  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...(headers || {}) },
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

function assert(cond, label, detail = '') {
  if (cond) {
    console.log(`[PASS] ${label}`)
  } else {
    console.error(`[FAIL] ${label}${detail ? ` — ${detail}` : ''}`)
    process.exitCode = 1
  }
}

async function run() {
  console.log('=== GearShare EXP 6 Full-Stack Integration Tests ===')
  const stamp = Date.now()

  // 1. Health check
  const health = await req('/api/health')
  assert(health.status === 200 && health.data.database === 'Connected', 'Health check & MongoDB connected', JSON.stringify(health.data))

  // 2. Register seller & buyer
  const sellerReg = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'EXP6 Test Seller',
      email: `exp6_seller_${stamp}@gearshare.in`,
      mobileNumber: '9876543210',
      address: 'Coimbatore',
      location: 'Coimbatore',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'Seller',
    }),
  })
  assert(sellerReg.status === 201 && sellerReg.data.token, 'Seller registration & JWT issued')
  const sellerToken = sellerReg.data.token

  const buyerReg = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'EXP6 Test Buyer',
      email: `exp6_buyer_${stamp}@gearshare.in`,
      mobileNumber: '9876543211',
      address: 'Chennai',
      location: 'Chennai',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'Buyer',
    }),
  })
  assert(buyerReg.status === 201 && buyerReg.data.token, 'Buyer registration & JWT issued')
  const buyerToken = buyerReg.data.token

  // 3. Profile
  const profile = await req('/api/auth/profile', {
    headers: { Authorization: `Bearer ${buyerToken}` },
  })
  assert(profile.status === 200 && profile.data.user.role === 'Buyer', 'Protected profile retrieved')

  // 4. Add tool (Seller)
  const addTool = await req('/api/tools', {
    method: 'POST',
    headers: { Authorization: `Bearer ${sellerToken}` },
    body: JSON.stringify({
      name: `EXP6 Hammer Drill ${stamp}`,
      description: 'Corded heavy-duty hammer drill for testing',
      category: 'Power Tools',
      rentalPrice: 300,
      location: 'Coimbatore',
      availability: 'Available',
    }),
  })
  assert(addTool.status === 201 && addTool.data.data?._id, 'Seller added new tool')
  const toolId = addTool.data.data._id

  // 5. Update tool (Seller)
  const updateTool = await req(`/api/tools/${toolId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${sellerToken}` },
    body: JSON.stringify({ rentalPrice: 350 }),
  })
  assert(updateTool.status === 200 && updateTool.data.data?.rentalPrice === 350, 'Seller updated tool rental price')

  // 6. Buyer blocked from adding tool (role protection)
  const buyerAddBlocked = await req('/api/tools', {
    method: 'POST',
    headers: { Authorization: `Bearer ${buyerToken}` },
    body: JSON.stringify({
      name: 'Blocked Tool',
      description: 'Should fail',
      category: 'Power Tools',
      rentalPrice: 100,
      location: 'Chennai',
    }),
  })
  assert(buyerAddBlocked.status === 403, 'Buyer restricted from seller-only tool creation (403)')

  // 7. Create booking (Buyer)
  const start = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  const end = new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
  const booking = await req('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${buyerToken}` },
    body: JSON.stringify({ toolId, startDate: start, endDate: end }),
  })
  assert(booking.status === 201 && booking.data.data?.totalAmount === 1050, 'Buyer created booking with server-side price calc (3 * 350 = 1050)')
  const bookingId = booking.data.data._id

  // 8. Dashboards
  const buyerDash = await req('/api/buyer/dashboard', { headers: { Authorization: `Bearer ${buyerToken}` } })
  assert(buyerDash.status === 200 && buyerDash.data.stats.totalBookings >= 1, 'Buyer dashboard loaded from MongoDB')

  const sellerDash = await req('/api/seller/dashboard', { headers: { Authorization: `Bearer ${sellerToken}` } })
  assert(sellerDash.status === 200 && sellerDash.data.stats.totalTools >= 1 && sellerDash.data.stats.pendingRequests >= 1, 'Seller dashboard loaded from MongoDB')

  // 9. Cleanup test records
  await req(`/api/bookings/${bookingId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${sellerToken}` } })
  const delTool = await req(`/api/tools/${toolId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${sellerToken}` } })
  assert(delTool.status === 200, 'Seller deleted test tool successfully')

  console.log('=== EXP 6 tests finished ===')
}

run().catch((err) => {
  console.error('Test runner error:', err.message)
  process.exit(1)
})
