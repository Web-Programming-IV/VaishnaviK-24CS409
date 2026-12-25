const jwt = require('jsonwebtoken')
const User = require('../models/User')

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || ''
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Access denied. Authorization Bearer token is missing.' })
    }
    const token = authHeader.split(' ')[1]
    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied. Token not provided.' })
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.id)
    if (!user) {
      return res.status(401).json({ success: false, message: 'User belonging to this token no longer exists.' })
    }
    req.user = user
    next()
  } catch (error) {
    const message = error.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid authentication token.'
    return res.status(401).json({ success: false, message })
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Only ${allowedRoles.join(' or ')} accounts can access this resource.`,
      })
    }
    next()
  }
}

module.exports = { protect, authorizeRoles }
