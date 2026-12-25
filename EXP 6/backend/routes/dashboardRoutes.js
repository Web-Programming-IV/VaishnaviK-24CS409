const express = require('express')
const mongoose = require('mongoose')
const Tool = require('../models/Tool')
const Booking = require('../models/Booking')
const Notification = require('../models/Notification')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

const router = express.Router()

// GET /api/buyer/dashboard (Buyer only) — uses MongoDB aggregation pipelines (EXP 9)
router.get('/buyer/dashboard', protect, authorizeRoles('Buyer'), async (req, res, next) => {
  try {
    const buyerObjectId = new mongoose.Types.ObjectId(req.user._id)
    const now = new Date()

    const [bookings, statusAgg, upcomingReturnsCount, unreadNotifications] = await Promise.all([
      Booking.find({ buyerId: buyerObjectId })
        .populate('toolId', 'name category rentalPrice location imageUrl availability')
        .populate('sellerId', 'fullName email mobileNumber address location')
        .sort({ createdAt: -1 }),
      Booking.aggregate([
        { $match: { buyerId: buyerObjectId } },
        {
          $group: {
            _id: '$bookingStatus',
            count: { $sum: 1 },
            totalAmount: { $sum: '$totalAmount' },
          },
        },
        {
          $project: {
            _id: 0,
            status: '$_id',
            count: 1,
            totalAmount: 1,
          },
        },
      ]),
      Booking.countDocuments({
        buyerId: buyerObjectId,
        bookingStatus: { $in: ['Booking Accepted', 'Rental Active', 'Return Pending'] },
        endDate: { $gte: now },
      }),
      Notification.countDocuments({ recipientId: buyerObjectId, isRead: false }),
    ])

    const statusCounts = statusAgg.reduce((acc, row) => {
      acc[row.status] = row.count
      return acc
    }, {})

    const pendingBookings = statusCounts['Booking Requested'] || 0
    const acceptedBookings = statusCounts['Booking Accepted'] || 0
    const activeInProgress =
      (statusCounts['Rental Active'] || 0) + (statusCounts['Return Pending'] || 0)
    const completedRentals = statusCounts['Completed'] || 0
    const rejectedBookings = statusCounts['Rejected'] || 0
    const cancelledBookings = statusCounts['Cancelled'] || 0
    const totalBookings = statusAgg.reduce((sum, row) => sum + row.count, 0)

    const stats = {
      totalBookings,
      pendingBookings,
      acceptedBookings,
      activeRentals: pendingBookings + acceptedBookings + activeInProgress,
      completedRentals,
      rejectedBookings,
      cancelledBookings,
      upcomingReturns: upcomingReturnsCount,
      unreadNotifications,
    }

    return res.status(200).json({
      success: true,
      user: { id: req.user._id, fullName: req.user.fullName, role: req.user.role },
      stats,
      statusBreakdown: statusAgg,
      bookings,
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/seller/dashboard (Seller only) — uses MongoDB aggregation pipelines (EXP 9)
router.get('/seller/dashboard', protect, authorizeRoles('Seller'), async (req, res, next) => {
  try {
    const sellerObjectId = new mongoose.Types.ObjectId(req.user._id)

    const [tools, bookings, toolAgg, bookingAgg, unreadNotifications] = await Promise.all([
      Tool.find({ sellerId: sellerObjectId }).sort({ createdAt: -1 }),
      Booking.find({ sellerId: sellerObjectId })
        .populate('toolId', 'name category rentalPrice location imageUrl availability')
        .populate('buyerId', 'fullName email mobileNumber address location')
        .sort({ createdAt: -1 }),
      Tool.aggregate([
        { $match: { sellerId: sellerObjectId } },
        {
          $group: {
            _id: '$availability',
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
            availability: '$_id',
            count: 1,
          },
        },
      ]),
      Booking.aggregate([
        { $match: { sellerId: sellerObjectId } },
        {
          $group: {
            _id: '$bookingStatus',
            count: { $sum: 1 },
            revenue: { $sum: '$totalAmount' },
          },
        },
        {
          $project: {
            _id: 0,
            status: '$_id',
            count: 1,
            revenue: 1,
          },
        },
      ]),
      Notification.countDocuments({ recipientId: sellerObjectId, isRead: false }),
    ])

    const toolCounts = toolAgg.reduce((acc, row) => {
      acc[row.availability] = row.count
      return acc
    }, {})

    const bookingCounts = bookingAgg.reduce((acc, row) => {
      acc[row.status] = row.count
      return acc
    }, {})
    const revenueByStatus = bookingAgg.reduce((acc, row) => {
      acc[row.status] = row.revenue
      return acc
    }, {})

    const totalTools = toolAgg.reduce((sum, row) => sum + row.count, 0)
    const totalRentals = bookingAgg.reduce((sum, row) => sum + row.count, 0)
    const pendingRequests = bookingCounts['Booking Requested'] || 0
    const acceptedBookings = bookingCounts['Booking Accepted'] || 0
    const activeRentals =
      acceptedBookings + (bookingCounts['Rental Active'] || 0) + (bookingCounts['Return Pending'] || 0)
    const completedRentals = bookingCounts['Completed'] || 0

    const stats = {
      totalTools,
      availableTools: toolCounts['Available'] || 0,
      limitedTools: toolCounts['Limited'] || 0,
      unavailableTools: toolCounts['Unavailable'] || 0,
      totalRentals,
      pendingRequests,
      acceptedBookings,
      activeRentals,
      completedRentals,
      totalEarnings: revenueByStatus['Completed'] || 0,
      unreadNotifications,
    }

    return res.status(200).json({
      success: true,
      user: { id: req.user._id, fullName: req.user.fullName, role: req.user.role },
      stats,
      toolBreakdown: toolAgg,
      bookingBreakdown: bookingAgg,
      tools,
      bookings,
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
