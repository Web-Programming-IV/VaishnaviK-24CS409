const mongoose = require('mongoose')
const Booking = require('../models/Booking')
const Tool = require('../models/Tool')
const User = require('../models/User')
const { BOOKING_STATUSES, ACTIVE_BOOKING_STATUSES } = require('../models/Booking')

const MS_PER_DAY = 1000 * 60 * 60 * 24

async function createBooking(req, res, next) {
  try {
    const { toolId, buyerId, startDate, endDate } = req.body
    if (!mongoose.isValidObjectId(toolId) || !mongoose.isValidObjectId(buyerId)) {
      return res.status(400).json({ success: false, message: 'Valid toolId and buyerId are required' })
    }
    const start = new Date(startDate)
    const end = new Date(endDate)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' })
    }
    const tool = await Tool.findById(toolId)
    if (!tool) return res.status(404).json({ success: false, message: 'Tool not found' })
    if (tool.availability === 'Unavailable') {
      return res.status(400).json({ success: false, message: 'Tool is currently unavailable' })
    }
    const buyer = await User.findById(buyerId)
    if (!buyer || buyer.role !== 'Buyer') {
      return res.status(403).json({ success: false, message: 'Valid Buyer account required' })
    }
    const overlap = await Booking.findOne({
      toolId: tool._id,
      bookingStatus: { $in: ACTIVE_BOOKING_STATUSES },
      startDate: { $lt: end },
      endDate: { $gt: start },
    })
    if (overlap) {
      return res.status(409).json({ success: false, message: 'Tool is already booked for these dates' })
    }
    const numberOfDays = Math.ceil((end - start) / MS_PER_DAY)
    const totalAmount = numberOfDays * tool.rentalPrice
    const booking = await Booking.create({
      toolId: tool._id,
      buyerId: buyer._id,
      sellerId: tool.sellerId,
      startDate: start,
      endDate: end,
      numberOfDays,
      totalAmount,
      bookingStatus: 'Booking Requested',
    })
    return res.status(201).json({ success: true, message: 'Rental booking created successfully', data: booking })
  } catch (error) {
    next(error)
  }
}

async function getAllBookings(req, res, next) {
  try {
    const bookings = await Booking.find()
      .populate('toolId', 'name category rentalPrice location imageUrl availability')
      .populate('buyerId', 'fullName email mobileNumber address')
      .populate('sellerId', 'fullName email mobileNumber address')
      .sort({ createdAt: -1 })
    return res.status(200).json({ success: true, count: bookings.length, data: bookings })
  } catch (error) {
    next(error)
  }
}

async function getBookingById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB booking ID format' })
    }
    const booking = await Booking.findById(req.params.id)
      .populate('toolId', 'name category rentalPrice location imageUrl availability')
      .populate('buyerId', 'fullName email mobileNumber address')
      .populate('sellerId', 'fullName email mobileNumber address')
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' })
    return res.status(200).json({ success: true, data: booking })
  } catch (error) {
    next(error)
  }
}

async function updateBooking(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB booking ID format' })
    }
    if (req.body.bookingStatus && !BOOKING_STATUSES.includes(req.body.bookingStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid booking status' })
    }
    const updated = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!updated) return res.status(404).json({ success: false, message: 'Booking not found' })
    return res.status(200).json({ success: true, message: 'Booking updated successfully', data: updated })
  } catch (error) {
    next(error)
  }
}

async function deleteBooking(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB booking ID format' })
    }
    const deleted = await Booking.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ success: false, message: 'Booking not found' })
    return res.status(200).json({ success: true, message: 'Booking deleted successfully', data: { id: deleted._id } })
  } catch (error) {
    next(error)
  }
}

module.exports = { createBooking, getAllBookings, getBookingById, updateBooking, deleteBooking }
