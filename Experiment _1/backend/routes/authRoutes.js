const express = require('express')
const User = require('../models/User')

const router = express.Router()

router.post('/register', async (request, response) => {
  try {
    const { fullName, email, location, password, role } = request.body
    if (!fullName || !email || !location || !password || !role) {
      return response.status(400).json({ message: 'Please provide all required fields.' })
    }
    if (!['Buyer', 'Seller'].includes(role)) {
      return response.status(400).json({ message: 'Role must be Buyer or Seller.' })
    }
    if (password.length < 6) {
      return response.status(400).json({ message: 'Password must be at least 6 characters.' })
    }
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return response.status(409).json({ message: 'An account with this email already exists.' })
    }
    const user = await User.create({ fullName, email, location, password, role })
    response.status(201).json({
      message: 'Registration successful.',
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role },
    })
  } catch (error) {
    response.status(500).json({ message: error.message })
  }
})

router.post('/login', async (request, response) => {
  try {
    const { email, password, role } = request.body
    if (!email || !password || !role) {
      return response.status(400).json({ message: 'Please provide email, password and role.' })
    }
    const user = await User.findOne({ email: email.toLowerCase(), role })
    if (!user || user.password !== password) {
      return response.status(401).json({ message: 'Invalid email, password or account type.' })
    }
    response.json({
      message: 'Login successful.',
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role },
    })
  } catch (error) {
    response.status(500).json({ message: error.message })
  }
})

module.exports = router
