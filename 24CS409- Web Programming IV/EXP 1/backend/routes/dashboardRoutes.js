const express = require('express')
const Tool = require('../models/Tool')
const Booking = require('../models/Booking')
const { ACTIVE_BOOKING_STATUSES } = require('../models/Booking')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

const router = express.Router()

// GET /api/buyer/dashboard (Buyer only)
router.get('/buyer/dashboard', protect, authorizeRoles('Buyer'), async (req, res, next) => {
  try {
    const bookings = await Booking.find({ buyerId: req.user._id })
      .populate('toolId', 'name category rentalPrice location imageUrl availability')
      .populate('sellerId', 'fullName email mobileNumber address location')
      .sort({ createdAt: -1 })

    const now = new Date()
    const stats = {
      totalBookings: bookings.length,
      activeRentals: bookings.filter((b) => ACTIVE_BOOKING_STATUSES.includes(b.bookingStatus)).length,
      completedRentals: bookings.filter((b) => b.bookingStatus === 'Completed').length,
      upcomingReturns: bookings.filter(
        (b) =>
          ['Booking Accepted', 'Rental Active', 'Return Pending'].includes(b.bookingStatus) &&
          new Date(b.endDate) >= now
      ).length,
    }

    return res.status(200).json({
      success: true,
      user: { id: req.user._id, fullName: req.user.fullName, role: req.user.role },
      stats,
      bookings,
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/seller/dashboard (Seller only)
router.get('/seller/dashboard', protect, authorizeRoles('Seller'), async (req, res, next) => {
  try {
    const [tools, bookings] = await Promise.all([
      Tool.find({ sellerId: req.user._id }).sort({ createdAt: -1 }),
      Booking.find({ sellerId: req.user._id })
        .populate('toolId', 'name category rentalPrice location imageUrl availability')
        .populate('buyerId', 'fullName email mobileNumber address location')
        .sort({ createdAt: -1 }),
    ])

    const stats = {
      totalTools: tools.length,
      totalRentals: bookings.length,
      pendingRequests: bookings.filter((b) => b.bookingStatus === 'Booking Requested').length,
      activeRentals: bookings.filter((b) =>
        ['Booking Accepted', 'Rental Active', 'Return Pending'].includes(b.bookingStatus)
      ).length,
      completedRentals: bookings.filter((b) => b.bookingStatus === 'Completed').length,
      totalEarnings: bookings
        .filter((b) => b.bookingStatus === 'Completed')
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0),
    }

    return res.status(200).json({
      success: true,
      user: { id: req.user._id, fullName: req.user.fullName, role: req.user.role },
      stats,
      tools,
      bookings,
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
