const mongoose = require('mongoose')

const TOOL_CATEGORIES = [
  'Power Tools',
  'Gardening',
  'Construction',
  'Cleaning',
  'Home Appliances',
]

const AVAILABILITY_STATUSES = ['Available', 'Limited', 'Unavailable']

const toolSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tool name is required'],
      trim: true,
      minlength: [2, 'Tool name must be at least 2 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: TOOL_CATEGORIES,
        message: `Category must be one of: ${TOOL_CATEGORIES.join(', ')}`,
      },
    },
    rentalPrice: {
      type: Number,
      required: [true, 'Rental price is required'],
      min: [1, 'Rental price must be greater than 0'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      default:
        'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80',
    },
    availability: {
      type: String,
      enum: {
        values: AVAILABILITY_STATUSES,
        message: `Availability must be one of: ${AVAILABILITY_STATUSES.join(', ')}`,
      },
      default: 'Available',
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Seller ID is required'],
    },
  },
  { timestamps: true }
)

// Indexes for fast search, category/location/price filtering, sorting, and seller queries (EXP 9)
toolSchema.index({ name: 1 })
toolSchema.index({ category: 1, availability: 1 })
toolSchema.index({ location: 1 })
toolSchema.index({ rentalPrice: 1 })
toolSchema.index({ sellerId: 1, createdAt: -1 })

module.exports = mongoose.model('Tool', toolSchema)
module.exports.TOOL_CATEGORIES = TOOL_CATEGORIES
module.exports.AVAILABILITY_STATUSES = AVAILABILITY_STATUSES
