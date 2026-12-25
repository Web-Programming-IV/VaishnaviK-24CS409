/**
 * EXP 4 JWT Authentication & Role-Based Authorization Test Script
 * Run while the integrated GearShare backend (EXP 1/backend/server.js) is running on port 5000.
 */
const fs = require('fs')
const path = require('path')
const assert = require('assert')

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000/api'

async function runAuthTests() {
  const logs = []
  const record = (label, status, data) => {
    const entry = `=== ${label} (HTTP ${status}) ===\n${JSON.stringify(data, null, 2)}\n`
    logs.push(entry)
    console.log(entry)
  }

  const ts = Date.now()
  const sellerEmail = `jwt_seller_${ts}@gearshare.in`
  const buyerEmail = `jwt_buyer_${ts}@gearshare.in`

  const rSellerReg = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Karthik Seller',
      email: sellerEmail,
      mobileNumber: '9876543210',
      address: 'RS Puram, Coimbatore',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'Seller',
    }),
  })
  const dSellerReg = await rSellerReg.json()
  assert.strictEqual(rSellerReg.status, 201)
  assert.ok(dSellerReg.token)
  record('1. POST /api/auth/register (Seller)', rSellerReg.status, dSellerReg)

  const rBuyerReg = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Arun Buyer',
      email: buyerEmail,
      mobileNumber: '9123456780',
      address: 'Gandhipuram, Coimbatore',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'Buyer',
    }),
  })
  const dBuyerReg = await rBuyerReg.json()
  assert.strictEqual(rBuyerReg.status, 201)
  assert.ok(dBuyerReg.token)
  record('2. POST /api/auth/register (Buyer)', rBuyerReg.status, dBuyerReg)

  const rBadLogin = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: buyerEmail, password: 'WrongPassword!' }),
  })
  assert.strictEqual(rBadLogin.status, 401)
  record('3. POST /api/auth/login (Invalid Password -> 401)', rBadLogin.status, await rBadLogin.json())

  const rGoodLogin = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: buyerEmail, password: 'Password@123' }),
  })
  const dGoodLogin = await rGoodLogin.json()
  assert.strictEqual(rGoodLogin.status, 200)
  record('4. POST /api/auth/login (Valid Buyer Login + JWT)', rGoodLogin.status, dGoodLogin)

  const rNoToken = await fetch(`${BASE_URL}/auth/profile`)
  assert.strictEqual(rNoToken.status, 401)
  record('5. GET /api/auth/profile (No Token -> 401)', rNoToken.status, await rNoToken.json())

  const rProfile = await fetch(`${BASE_URL}/auth/profile`, {
    headers: { Authorization: `Bearer ${dGoodLogin.token}` },
  })
  assert.strictEqual(rProfile.status, 200)
  record('6. GET /api/auth/profile (Valid JWT -> 200)', rProfile.status, await rProfile.json())

  const rBuyerDash = await fetch(`${BASE_URL}/buyer/dashboard`, {
    headers: { Authorization: `Bearer ${dGoodLogin.token}` },
  })
  assert.strictEqual(rBuyerDash.status, 200)
  record('7. GET /api/buyer/dashboard (Buyer Role -> 200)', rBuyerDash.status, await rBuyerDash.json())

  const rBuyerHitsSeller = await fetch(`${BASE_URL}/seller/dashboard`, {
    headers: { Authorization: `Bearer ${dGoodLogin.token}` },
  })
  assert.strictEqual(rBuyerHitsSeller.status, 403)
  record('8. GET /api/seller/dashboard (Buyer Role Blocked -> 403)', rBuyerHitsSeller.status, await rBuyerHitsSeller.json())

  const rSellerDash = await fetch(`${BASE_URL}/seller/dashboard`, {
    headers: { Authorization: `Bearer ${dSellerReg.token}` },
  })
  assert.strictEqual(rSellerDash.status, 200)
  record('9. GET /api/seller/dashboard (Seller Role -> 200)', rSellerDash.status, await rSellerDash.json())

  fs.mkdirSync(path.join(__dirname, 'images'), { recursive: true })
  fs.writeFileSync(path.join(__dirname, 'images', 'auth-test-results.txt'), logs.join('\n'))
  console.log('ALL 9 EXP 4 JWT & ROLE AUTHORIZATION TESTS PASSED')
}

runAuthTests().catch((err) => {
  console.error(err)
  process.exit(1)
})
