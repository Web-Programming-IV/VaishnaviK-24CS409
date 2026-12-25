/**
 * EXP 10 - Cloud Deployment Readiness Check Script
 * Checks build output, config files, and safe environment templates (never prints secrets).
 * Usage: node check-deployment.js
 */
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..')
const backendDir = path.join(root, 'EXP 1', 'backend')
const frontendDir = path.join(root, 'EXP 1', 'frontend')

const checks = [
  ['Frontend dist/index.html built', fs.existsSync(path.join(frontendDir, 'dist', 'index.html'))],
  ['Frontend vercel.json present', fs.existsSync(path.join(frontendDir, 'vercel.json'))],
  ['Frontend .env.example present', fs.existsSync(path.join(frontendDir, '.env.example'))],
  ['Backend render.yaml present', fs.existsSync(path.join(backendDir, 'render.yaml'))],
  ['Backend .env.example present', fs.existsSync(path.join(backendDir, '.env.example'))],
]

console.log('=== GearShare EXP 10 Deployment Readiness Check ===')
let failed = false
for (const [label, ok] of checks) {
  console.log(`${ok ? '[PASS]' : '[FAIL]'} ${label}`)
  if (!ok) failed = true
}

const backendExample = fs.readFileSync(path.join(backendDir, '.env.example'), 'utf8')
const hasPlaceholderSecret = backendExample.includes('your_jwt_secret_key_here')
console.log(`${hasPlaceholderSecret ? '[PASS]' : '[FAIL]'} Backend .env.example uses safe placeholder JWT secret`)
if (!hasPlaceholderSecret) failed = true

process.exitCode = failed ? 1 : 0
console.log('=== EXP 10 check finished ===')
