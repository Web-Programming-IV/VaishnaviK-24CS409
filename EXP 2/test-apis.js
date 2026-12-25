/**
 * EXP 2 REST API Verification Script
 * Run while the integrated GearShare backend (EXP 1/backend/server.js) is running on port 5000.
 * Usage: node test-apis.js
 */
const fs = require('fs')
const path = require('path')
const assert = require('assert')

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000/api'

async function runTests() {
  const logs = []
  const record = (label, status, payload) => {
    const entry = `=== ${label} (HTTP ${status}) ===\n${JSON.stringify(payload, null, 2)}\n`
    logs.push(entry)
    console.log(entry)
  }

  const ts = Date.now()
  const sellerRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Meera Raj',
      email: `exp2_seller_${ts}@gearshare.in`,
      mobileNumber: '9876500111',
      address: 'T Nagar, Chennai',
      location: 'Chennai',
      password: 'Password123',
      role: 'Seller',
    }),
  })
  const sellerData = await sellerRes.json()
  assert.strictEqual(sellerRes.status, 201)
  record('1. POST /api/auth/register (Seller)', sellerRes.status, sellerData)

  const buyerRes = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Suriya B',
      email: `exp2_buyer_${ts}@gearshare.in`,
      mobileNumber: '9123400222',
      address: 'Avinashi Road, Tiruppur',
      location: 'Tiruppur',
      password: 'Password123',
      role: 'Buyer',
    }),
  })
  const buyerData = await buyerRes.json()
  assert.strictEqual(buyerRes.status, 201)
  record('2. POST /api/auth/register (Buyer)', buyerRes.status, buyerData)

  const sellerHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${sellerData.token}`,
  }
  const buyerHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${buyerData.token}`,
  }

  const toolRes = await fetch(`${BASE_URL}/tools`, {
    method: 'POST',
    headers: sellerHeaders,
    body: JSON.stringify({
      name: 'Angle Grinder',
      description: '850W compact angle grinder with safety guard.',
      category: 'Power Tools',
      rentalPrice: 280,
      location: 'Coimbatore',
      availability: 'Available',
      sellerId: sellerData.user.id,
    }),
  })
  const toolData = await toolRes.json()
  assert.strictEqual(toolRes.status, 201)
  record('3. POST /api/tools', toolRes.status, toolData)
  const toolId = toolData.data._id

  const allToolsRes = await fetch(`${BASE_URL}/tools`)
  assert.strictEqual(allToolsRes.status, 200)
  record('4. GET /api/tools', allToolsRes.status, await allToolsRes.json())

  const catRes = await fetch(`${BASE_URL}/tools/category/${encodeURIComponent('Power Tools')}`)
  assert.strictEqual(catRes.status, 200)
  record('5. GET /api/tools/category/Power Tools', catRes.status, await catRes.json())

  const oneToolRes = await fetch(`${BASE_URL}/tools/${toolId}`)
  assert.strictEqual(oneToolRes.status, 200)
  record('6. GET /api/tools/:id', oneToolRes.status, await oneToolRes.json())

  const putToolRes = await fetch(`${BASE_URL}/tools/${toolId}`, {
    method: 'PUT',
    headers: sellerHeaders,
    body: JSON.stringify({ rentalPrice: 300, availability: 'Limited' }),
  })
  assert.strictEqual(putToolRes.status, 200)
  record('7. PUT /api/tools/:id', putToolRes.status, await putToolRes.json())

  const bookRes = await fetch(`${BASE_URL}/bookings`, {
    method: 'POST',
    headers: buyerHeaders,
    body: JSON.stringify({
      toolId,
      buyerId: buyerData.user.id,
      startDate: '2026-12-20',
      endDate: '2026-12-23',
    }),
  })
  const bookData = await bookRes.json()
  assert.strictEqual(bookRes.status, 201)
  record('8. POST /api/bookings', bookRes.status, bookData)
  const bookingId = bookData.data._id

  const allBookingsRes = await fetch(`${BASE_URL}/bookings`, { headers: sellerHeaders })
  assert.strictEqual(allBookingsRes.status, 200)
  record('9. GET /api/bookings', allBookingsRes.status, await allBookingsRes.json())

  const putBookRes = await fetch(`${BASE_URL}/bookings/${bookingId}`, {
    method: 'PUT',
    headers: sellerHeaders,
    body: JSON.stringify({ bookingStatus: 'Booking Accepted' }),
  })
  assert.strictEqual(putBookRes.status, 200)
  record('10. PUT /api/bookings/:id', putBookRes.status, await putBookRes.json())

  const delBookRes = await fetch(`${BASE_URL}/bookings/${bookingId}`, {
    method: 'DELETE',
    headers: sellerHeaders,
  })
  assert.strictEqual(delBookRes.status, 200)
  record('11. DELETE /api/bookings/:id', delBookRes.status, await delBookRes.json())

  const delToolRes = await fetch(`${BASE_URL}/tools/${toolId}`, {
    method: 'DELETE',
    headers: sellerHeaders,
  })
  assert.strictEqual(delToolRes.status, 200)
  record('12. DELETE /api/tools/:id', delToolRes.status, await delToolRes.json())

  const badIdRes = await fetch(`${BASE_URL}/tools/invalid-id`)
  assert.strictEqual(badIdRes.status, 400)
  record('13. Invalid MongoDB ID (400)', badIdRes.status, await badIdRes.json())

  const outFile = path.join(__dirname, 'images', 'api-test-results.txt')
  fs.writeFileSync(outFile, logs.join('\n'))
  console.log(`Saved API test transcript to ${outFile}`)
}

runTests().catch((err) => {
  console.error(err)
  process.exit(1)
})
