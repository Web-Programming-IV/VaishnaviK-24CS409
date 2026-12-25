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

const ACTIVE_BOOKING_STATUSES = [
  'Booking Requested',
  'Booking Accepted',
  'Rental Active',
  'Return Pending',
]

const bookingSchema = new mongoose.Schema(
  {
    toolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tool',
      required: [true, 'Tool ID is required'],
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Buyer ID is required'],
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller ID is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Rental start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'Rental end date is required'],
    },
    numberOfDays: {
      type: Number,
      required: [true, 'Number of days is required'],
      min: [1, 'Rental duration must be at least 1 day'],
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [1, 'Total amount must be greater than 0'],
    },
    bookingStatus: {
      type: String,
      enum: {
        values: BOOKING_STATUSES,
        message: `Booking status must be one of: ${BOOKING_STATUSES.join(', ')}`,
      },
      default: 'Booking Requested',
    },
  },
  { timestamps: true }
)

// Indexes for dashboard statistics, overlap checks, and status filtering (EXP 9)
bookingSchema.index({ buyerId: 1, bookingStatus: 1, createdAt: -1 })
bookingSchema.index({ sellerId: 1, bookingStatus: 1, createdAt: -1 })
bookingSchema.index({ toolId: 1, bookingStatus: 1, startDate: 1, endDate: 1 })

module.exports = mongoose.model('Booking', bookingSchema)
module.exports.BOOKING_STATUSES = BOOKING_STATUSES
module.exports.ACTIVE_BOOKING_STATUSES = ACTIVE_BOOKING_STATUSES
