/**
 * EXP 5 Automated Form Validation & Error Handling Verification Script
 * Usage: node test-validation.js
 */
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert'
import { fileURLToPath } from 'node:url'
import {
  validateRegistration,
  validateLogin,
  validateToolForm,
  validateBookingForm,
} from './src/utils/validation.js'
import { getFriendlyErrorMessage } from './src/utils/errorHandler.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const logs = []
const log = (title, data) => {
  const block = `=== ${title} ===\n${JSON.stringify(data, null, 2)}\n`
  logs.push(block)
  console.log(block)
}

// 1. Empty Registration
const regEmpty = validateRegistration({
  fullName: '',
  email: '',
  mobileNumber: '',
  address: '',
  password: '',
  confirmPassword: '',
  role: '',
})
assert.strictEqual(Object.keys(regEmpty).length, 7)
log('1. Empty Registration Form Errors (7 fields)', regEmpty)

// 2. Invalid Email, Mobile, Short Password (<8), Password Mismatch
const regInvalid = validateRegistration({
  fullName: 'Va',
  email: 'invalid-email',
  mobileNumber: '12345',
  address: 'Coimbatore',
  password: 'short',
  confirmPassword: 'different',
  role: 'Buyer',
})
assert.ok(regInvalid.fullName && regInvalid.email && regInvalid.mobileNumber && regInvalid.password && regInvalid.confirmPassword)
log('2. Short Name, Invalid Email, Invalid Mobile, Short Password (<8), Password Mismatch', regInvalid)

// 3. Valid Registration
const regValid = validateRegistration({
  fullName: 'Vaishnavi K',
  email: 'vaishnavi@gearshare.in',
  mobileNumber: '9876543210',
  address: 'Coimbatore',
  password: 'Password@123',
  confirmPassword: 'Password@123',
  role: 'Seller',
})
assert.strictEqual(Object.keys(regValid).length, 0)
log('3. Valid Registration (0 errors)', regValid)

// 4. Login Validation
const loginInvalid = validateLogin({ email: 'bad', password: '' })
assert.ok(loginInvalid.email && loginInvalid.password)
log('4. Invalid Login Input', loginInvalid)

// 5. Add / Update Tool Validation
const toolInvalid = validateToolForm({
  name: '',
  category: '',
  description: '',
  rentalPrice: '-50',
  location: '',
  imageUrl: 'not-a-url',
  availability: '',
})
assert.strictEqual(Object.keys(toolInvalid).length, 7)
log('5. Invalid Add/Update Tool Form (Negative Price, Invalid URL, Missing Fields)', toolInvalid)

// 6. Rental Booking Validation (Invalid dates & Unavailable tool)
const bookInvalidDates = validateBookingForm(
  { toolId: 't1', startDate: '2026-12-25', endDate: '2026-12-20' },
  { _id: 't1', availability: 'Available' }
)
assert.ok(bookInvalidDates.endDate)
log('6. Invalid Rental Booking Dates (End <= Start)', bookInvalidDates)

const bookUnavailable = validateBookingForm(
  { toolId: 't2', startDate: '2026-12-25', endDate: '2026-12-27' },
  { _id: 't2', availability: 'Unavailable' }
)
assert.ok(bookUnavailable.toolId)
log('7. Unavailable Tool Booking Prevented', bookUnavailable)

// 7. Network & API Error Handler
const netMsg = getFriendlyErrorMessage(new TypeError('Failed to fetch'))
assert.ok(netMsg.includes('Network error'))
log('8. Friendly Network Error Message', { message: netMsg })

fs.mkdirSync(path.join(__dirname, 'images'), { recursive: true })
fs.writeFileSync(path.join(__dirname, 'images', 'validation-test-results.txt'), logs.join('\n'))
console.log('ALL 8 EXP 5 VALIDATION CHECKS PASSED')
