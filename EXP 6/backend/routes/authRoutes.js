const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

function generateToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

function formatUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    mobileNumber: user.mobileNumber,
    address: user.address || user.location,
    location: user.location || user.address,
    role: user.role,
    createdAt: user.createdAt,
  }
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, mobileNumber, address, location, password, confirmPassword, role } = req.body
    const resolvedAddress = (address || location || '').trim()

    if (!fullName || !email || !resolvedAddress || !password || !role) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields.' })
    }
    if (!['Buyer', 'Seller'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be Buyer or Seller.' })
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' })
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' })
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() })
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      mobileNumber: (mobileNumber || '').trim(),
      address: resolvedAddress,
      location: (location || resolvedAddress).trim(),
      password: hashedPassword,
      role,
    })

    const token = generateToken(user)
    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: formatUser(user),
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' })
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' })
    }

    const token = generateToken(user)
    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUser(user),
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
})

// GET /api/auth/profile (Protected)
router.get('/profile', protect, (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Protected profile retrieved successfully.',
    user: formatUser(req.user),
  })
})

module.exports = router
