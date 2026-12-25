const express = require('express')
const mongoose = require('mongoose')
const Booking = require('../models/Booking')
const Tool = require('../models/Tool')
const { BOOKING_STATUSES, ACTIVE_BOOKING_STATUSES } = require('../models/Booking')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')
const { createAndEmitNotification } = require('../socket')

const router = express.Router()

const MS_PER_DAY = 1000 * 60 * 60 * 24

function parseRentalDates(startValue, endValue) {
  const start = new Date(startValue)
  const end = new Date(endValue)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { error: 'Valid rental startDate and endDate are required.' }
  }
  if (end <= start) {
    return { error: 'Rental end date must be after start date.' }
  }
  const numberOfDays = Math.ceil((end - start) / MS_PER_DAY)
  return { start, end, numberOfDays }
}

// POST /api/bookings - Create rental booking (Authenticated Buyer only)
router.post('/', protect, authorizeRoles('Buyer'), async (req, res, next) => {
  try {
    const { toolId, startDate, endDate } = req.body

    if (!toolId || !mongoose.isValidObjectId(toolId)) {
      return res.status(400).json({ success: false, message: 'Valid toolId is required' })
    }

    const parsed = parseRentalDates(startDate, endDate)
    if (parsed.error) {
      return res.status(400).json({ success: false, message: parsed.error })
    }

    const tool = await Tool.findById(toolId)
    if (!tool) {
      return res.status(404).json({ success: false, message: 'Tool not found' })
    }
    if (tool.availability === 'Unavailable') {
      return res.status(400).json({ success: false, message: 'This tool is currently unavailable for booking.' })
    }
    if (String(tool.sellerId) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot rent your own listed tool.' })
    }

    const overlapping = await Booking.findOne({
      toolId: tool._id,
      bookingStatus: { $in: ACTIVE_BOOKING_STATUSES },
      startDate: { $lt: parsed.end },
      endDate: { $gt: parsed.start },
    })
    if (overlapping) {
      return res.status(409).json({
        success: false,
        message: 'Tool is already booked for the selected date range.',
      })
    }

    const totalAmount = parsed.numberOfDays * tool.rentalPrice

    const booking = await Booking.create({
      toolId: tool._id,
      buyerId: req.user._id,
      sellerId: tool.sellerId,
      startDate: parsed.start,
      endDate: parsed.end,
      numberOfDays: parsed.numberOfDays,
      totalAmount,
      bookingStatus: 'Booking Requested',
    })

    const populated = await Booking.findById(booking._id)
      .populate('toolId', 'name category rentalPrice location imageUrl availability')
      .populate('buyerId', 'fullName email mobileNumber address location role')
      .populate('sellerId', 'fullName email mobileNumber address location role')

    // Notify seller in real time and persist notification in MongoDB
    await createAndEmitNotification({
      recipientId: tool.sellerId,
      senderId: req.user._id,
      bookingId: booking._id,
      toolId: tool._id,
      type: 'booking_created',
      title: 'New Booking Request',
      message: `${req.user.fullName} requested to rent "${tool.name}" for ${parsed.numberOfDays} day(s) (₹${totalAmount}).`,
      bookingStatus: booking.bookingStatus,
      payload: { booking: populated },
    })

    return res.status(201).json({
      success: true,
      message: 'Rental booking created successfully',
      data: populated,
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/bookings - Retrieve caller's own bookings (Buyer sees own bookings; Seller sees own tool bookings)
router.get('/', protect, async (req, res, next) => {
  try {
    const filter = req.user.role === 'Buyer' ? { buyerId: req.user._id } : { sellerId: req.user._id }
    if (req.query.status && req.query.status !== 'All') {
      filter.bookingStatus = req.query.status
    }

    const bookings = await Booking.find(filter)
      .populate('toolId', 'name category rentalPrice location imageUrl availability')
      .populate('buyerId', 'fullName email mobileNumber address location role')
      .populate('sellerId', 'fullName email mobileNumber address location role')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/bookings/:id - Retrieve one booking (Owner Buyer or Seller only)
router.get('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB booking ID format' })
    }

    const booking = await Booking.findById(req.params.id)
      .populate('toolId', 'name category rentalPrice location imageUrl availability')
      .populate('buyerId', 'fullName email mobileNumber address location role')
      .populate('sellerId', 'fullName email mobileNumber address location role')

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' })
    }

    const isOwner =
      String(booking.buyerId?._id) === String(req.user._id) ||
      String(booking.sellerId?._id) === String(req.user._id)
    if (!isOwner) {
      return res.status(403).json({ success: false, message: 'Access denied to this booking record.' })
    }

    return res.status(200).json({ success: true, data: booking })
  } catch (error) {
    next(error)
  }
})

// PUT /api/bookings/:id - Update booking status (Role & ownership enforced)
router.put('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB booking ID format' })
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ success: false, message: 'Request body cannot be empty' })
    }

    const existing = await Booking.findById(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Booking not found' })
    }

    const isBuyer = String(existing.buyerId) === String(req.user._id)
    const isSeller = String(existing.sellerId) === String(req.user._id)
    if (!isBuyer && !isSeller) {
      return res.status(403).json({ success: false, message: 'You are not authorized to modify this booking.' })
    }

    if (req.body.bookingStatus !== undefined) {
      if (!BOOKING_STATUSES.includes(req.body.bookingStatus)) {
        return res.status(400).json({
          success: false,
          message: `Invalid bookingStatus. Allowed values: ${BOOKING_STATUSES.join(', ')}`,
        })
      }

      if (isBuyer && !isSeller) {
        if (req.body.bookingStatus !== 'Cancelled' || existing.bookingStatus !== 'Booking Requested') {
          return res.status(403).json({
            success: false,
            message: 'Buyers can only cancel a booking while it is in "Booking Requested" status.',
          })
        }
      }
      existing.bookingStatus = req.body.bookingStatus
    }

    await existing.save()

    const populated = await Booking.findById(existing._id)
      .populate('toolId', 'name category rentalPrice location imageUrl availability')
      .populate('buyerId', 'fullName email mobileNumber address location role')
      .populate('sellerId', 'fullName email mobileNumber address location role')

    // Determine recipient and Socket.IO event name based on status change
    const status = populated.bookingStatus
    const toolName = populated.toolId?.name || 'Tool'
    if (isSeller) {
      let eventType = 'booking_status_updated'
      let title = 'Booking Status Updated'
      let message = `Your booking for "${toolName}" is now "${status}".`

      if (status === 'Booking Accepted') {
        eventType = 'booking_accepted'
        title = 'Booking Accepted'
        message = `${req.user.fullName} accepted your booking request for "${toolName}".`
      } else if (status === 'Rejected') {
        eventType = 'booking_rejected'
        title = 'Booking Rejected'
        message = `${req.user.fullName} rejected your booking request for "${toolName}".`
      }

      await createAndEmitNotification({
        recipientId: existing.buyerId,
        senderId: req.user._id,
        bookingId: existing._id,
        toolId: existing.toolId,
        type: eventType,
        title,
        message,
        bookingStatus: status,
        payload: { booking: populated },
      })
    } else if (isBuyer && status === 'Cancelled') {
      await createAndEmitNotification({
        recipientId: existing.sellerId,
        senderId: req.user._id,
        bookingId: existing._id,
        toolId: existing.toolId,
        type: 'booking_status_updated',
        title: 'Booking Cancelled',
        message: `${req.user.fullName} cancelled their booking request for "${toolName}".`,
        bookingStatus: status,
        payload: { booking: populated },
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Booking updated successfully',
      data: populated,
    })
  } catch (error) {
    next(error)
  }
})

// DELETE /api/bookings/:id - Delete booking (Owner Buyer or Seller only)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB booking ID format' })
    }

    const existing = await Booking.findById(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Booking not found' })
    }
    const isOwner =
      String(existing.buyerId) === String(req.user._id) ||
      String(existing.sellerId) === String(req.user._id)
    if (!isOwner) {
      return res.status(403).json({ success: false, message: 'You are not authorized to delete this booking.' })
    }

    await existing.deleteOne()

    return res.status(200).json({
      success: true,
      message: 'Booking deleted successfully',
      data: { id: existing._id },
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
