/**
 * EXP 7 - Real-Time WebSocket & Socket.IO Notification Test Script
 * Run while the GearShare backend is running at http://localhost:5000
 * Usage: node test-realtime.js
 */
const { createRequire } = require('module')
const path = require('path')
const frontendRequire = createRequire(
  path.resolve(__dirname, '../EXP 1/frontend/package.json')
)
const { io } = frontendRequire('socket.io-client')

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
  if (cond) {
    console.log(`[PASS] ${label}`)
  } else {
    console.error(`[FAIL] ${label}${detail ? ` — ${detail}` : ''}`)
    process.exitCode = 1
  }
}

function waitForEvent(socket, eventName, timeoutMs = 4000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${eventName}`)), timeoutMs)
    socket.once(eventName, (data) => {
      clearTimeout(timer)
      resolve(data)
    })
  })
}

async function run() {
  console.log('=== GearShare EXP 7 Real-Time Socket.IO Tests ===')
  const stamp = Date.now()

  // Register seller, buyer, and an unrelated user
  const seller = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'EXP7 Seller',
      email: `exp7_seller_${stamp}@gearshare.in`,
      address: 'Coimbatore',
      location: 'Coimbatore',
      password: 'Password@123',
      role: 'Seller',
    }),
  })
  const buyer = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'EXP7 Buyer',
      email: `exp7_buyer_${stamp}@gearshare.in`,
      address: 'Erode',
      location: 'Erode',
      password: 'Password@123',
      role: 'Buyer',
    }),
  })
  const other = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'EXP7 Unrelated Buyer',
      email: `exp7_other_${stamp}@gearshare.in`,
      address: 'Madurai',
      location: 'Madurai',
      password: 'Password@123',
      role: 'Buyer',
    }),
  })

  const sellerToken = seller.data.token
  const buyerToken = buyer.data.token
  const otherToken = other.data.token

  // Connect all three Socket.IO clients
  const sellerSocket = io(BASE_URL, { auth: { token: sellerToken }, transports: ['websocket'] })
  const buyerSocket = io(BASE_URL, { auth: { token: buyerToken }, transports: ['websocket'] })
  const otherSocket = io(BASE_URL, { auth: { token: otherToken }, transports: ['websocket'] })

  await Promise.all([
    waitForEvent(sellerSocket, 'connect'),
    waitForEvent(buyerSocket, 'connect'),
    waitForEvent(otherSocket, 'connect'),
  ])
  assert(true, 'Authenticated Socket.IO connections established')

  let otherReceived = false
  otherSocket.on('notification_received', () => {
    otherReceived = true
  })

  // Create tool
  const toolRes = await req('/api/tools', {
    method: 'POST',
    headers: { Authorization: `Bearer ${sellerToken}` },
    body: JSON.stringify({
      name: `EXP7 Laser Level ${stamp}`,
      description: 'Real-time test tool',
      category: 'Construction',
      rentalPrice: 400,
      location: 'Coimbatore',
      availability: 'Available',
    }),
  })
  const toolId = toolRes.data.data._id

  // 1. Seller receives booking_created in real time
  const sellerEventPromise = waitForEvent(sellerSocket, 'booking_created')
  const start = new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]
  const end = new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
  const bookingRes = await req('/api/bookings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${buyerToken}` },
    body: JSON.stringify({ toolId, startDate: start, endDate: end }),
  })
  const bookingId = bookingRes.data.data._id
  const sellerEvent = await sellerEventPromise
  assert(Boolean(sellerEvent?.notification?._id), 'Seller received real-time booking_created event')

  // 2. Buyer receives booking_accepted in real time
  const buyerAcceptPromise = waitForEvent(buyerSocket, 'booking_accepted')
  await req(`/api/bookings/${bookingId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${sellerToken}` },
    body: JSON.stringify({ bookingStatus: 'Booking Accepted' }),
  })
  const buyerAcceptEvent = await buyerAcceptPromise
  assert(buyerAcceptEvent?.notification?.bookingStatus === 'Booking Accepted', 'Buyer received real-time booking_accepted event')

  // 3. Buyer receives booking_rejected in real time
  const buyerRejectPromise = waitForEvent(buyerSocket, 'booking_rejected')
  await req(`/api/bookings/${bookingId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${sellerToken}` },
    body: JSON.stringify({ bookingStatus: 'Rejected' }),
  })
  const buyerRejectEvent = await buyerRejectPromise
  assert(buyerRejectEvent?.notification?.bookingStatus === 'Rejected', 'Buyer received real-time booking_rejected event')

  // 4. Isolation check
  await new Promise((r) => setTimeout(r, 300))
  assert(!otherReceived, 'Unrelated user did NOT receive private booking notifications')

  // 5. Persisted notification history & unread count
  const buyerHistory = await req('/api/notifications', {
    headers: { Authorization: `Bearer ${buyerToken}` },
  })
  assert(buyerHistory.status === 200 && buyerHistory.data.unreadCount === 2, 'Notification history & unreadCount persisted in MongoDB')

  // 6. Mark one as read & mark all as read
  const firstId = buyerHistory.data.data[0]._id
  const markOne = await req(`/api/notifications/${firstId}/read`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${buyerToken}` },
  })
  assert(markOne.status === 200 && markOne.data.unreadCount === 1, 'Single notification marked as read')

  const markAll = await req('/api/notifications/read-all', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${buyerToken}` },
  })
  assert(markAll.status === 200 && markAll.data.unreadCount === 0, 'All notifications marked as read')

  // Cleanup
  await req(`/api/bookings/${bookingId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${sellerToken}` } })
  await req(`/api/tools/${toolId}`, { method: 'DELETE', headers: { Authorization: `Bearer ${sellerToken}` } })

  sellerSocket.disconnect()
  buyerSocket.disconnect()
  otherSocket.disconnect()
  console.log('=== EXP 7 tests finished ===')
}

run().catch((err) => {
  console.error('Test runner error:', err.message)
  process.exit(1)
})
