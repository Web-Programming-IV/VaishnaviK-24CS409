const mongoose = require('mongoose')

const BOOKING_STATUSES = [
  'Booking Requested',
  'Booking Accepted',
  'Rental Active',
  'Return Pending',
  'Completed',
  'Rejected',
  'Cancelled',
]

const ACTIVE_BOOKING_STATUSES = ['Booking Requested', 'Booking Accepted', 'Rental Active', 'Return Pending']

const bookingSchema = new mongoose.Schema(
  {
    toolId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tool', required: true },
    buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    numberOfDays: { type: Number, required: true, min: 1 },
    totalAmount: { type: Number, required: true, min: 1 },
    bookingStatus: { type: String, enum: BOOKING_STATUSES, default: 'Booking Requested' },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Booking', bookingSchema)
module.exports.BOOKING_STATUSES = BOOKING_STATUSES
module.exports.ACTIVE_BOOKING_STATUSES = ACTIVE_BOOKING_STATUSES
