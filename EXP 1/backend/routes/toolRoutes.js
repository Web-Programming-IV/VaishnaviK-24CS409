const express = require('express')
const mongoose = require('mongoose')
const Tool = require('../models/Tool')
const { TOOL_CATEGORIES, AVAILABILITY_STATUSES } = require('../models/Tool')
const { protect, authorizeRoles } = require('../middleware/authMiddleware')

const router = express.Router()

function isValidHttpUrl(value) {
  if (!value) return true
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function validateToolPayload(body, isPartial = false) {
  const errors = []

  if (!isPartial || body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim().length < 2) {
      errors.push('Tool name is required and must be at least 2 characters')
    }
  }

  if (!isPartial || body.description !== undefined) {
    if (typeof body.description !== 'string' || !body.description.trim()) {
      errors.push('Description is required')
    }
  }

  if (!isPartial || body.category !== undefined) {
    if (!TOOL_CATEGORIES.includes(body.category)) {
      errors.push(`Category must be one of: ${TOOL_CATEGORIES.join(', ')}`)
    }
  }

  if (!isPartial || body.rentalPrice !== undefined) {
    const price = Number(body.rentalPrice)
    if (body.rentalPrice === '' || body.rentalPrice === null || body.rentalPrice === undefined || Number.isNaN(price) || price <= 0) {
      errors.push('Rental price must be a number greater than 0')
    }
  }

  if (!isPartial || body.location !== undefined) {
    if (typeof body.location !== 'string' || !body.location.trim()) {
      errors.push('Location is required')
    }
  }

  if (body.imageUrl !== undefined && body.imageUrl !== '' && !isValidHttpUrl(body.imageUrl)) {
    errors.push('Image URL must be a valid HTTP or HTTPS URL')
  }

  if (body.availability !== undefined && !AVAILABILITY_STATUSES.includes(body.availability)) {
    errors.push(`Availability must be one of: ${AVAILABILITY_STATUSES.join(', ')}`)
  }

  return errors
}

// POST /api/tools - Add a new tool (Authenticated Seller only)
router.post('/', protect, authorizeRoles('Seller'), async (req, res, next) => {
  try {
    const errors = validateToolPayload(req.body, false)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors })
    }

    const tool = await Tool.create({
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      category: req.body.category,
      rentalPrice: Number(req.body.rentalPrice),
      location: req.body.location.trim(),
      imageUrl: req.body.imageUrl?.trim() || undefined,
      availability: req.body.availability || 'Available',
      sellerId: req.user._id,
    })

    const populated = await Tool.findById(tool._id).populate(
      'sellerId',
      'fullName email mobileNumber address location role'
    )
    return res.status(201).json({
      success: true,
      message: 'Tool added successfully',
      data: populated,
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/tools - Retrieve all tools (public browsing with search, filter, sort, pagination)
router.get('/', async (req, res, next) => {
  try {
    const filter = {}
    if (req.query.category && req.query.category !== 'All') {
      if (!TOOL_CATEGORIES.includes(req.query.category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category filter. Valid categories: ${TOOL_CATEGORIES.join(', ')}`,
        })
      }
      filter.category = req.query.category
    }
    if (req.query.location && req.query.location !== 'All') {
      filter.location = { $regex: escapeRegex(req.query.location.trim()), $options: 'i' }
    }
    if (req.query.availability && req.query.availability !== 'All') {
      if (!AVAILABILITY_STATUSES.includes(req.query.availability)) {
        return res.status(400).json({
          success: false,
          message: `Invalid availability filter. Valid values: ${AVAILABILITY_STATUSES.join(', ')}`,
        })
      }
      filter.availability = req.query.availability
    }
    if (req.query.sellerId) {
      if (!mongoose.isValidObjectId(req.query.sellerId)) {
        return res.status(400).json({ success: false, message: 'Invalid sellerId format' })
      }
      filter.sellerId = req.query.sellerId
    }
    if (req.query.search) {
      const pattern = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' }
      filter.$or = [{ name: pattern }, { location: pattern }, { description: pattern }]
    }

    const hasMin = req.query.minPrice !== undefined && req.query.minPrice !== ''
    const hasMax = req.query.maxPrice !== undefined && req.query.maxPrice !== ''
    if (hasMin || hasMax) {
      const minVal = hasMin ? Number(req.query.minPrice) : null
      const maxVal = hasMax ? Number(req.query.maxPrice) : null

      if (hasMin && (Number.isNaN(minVal) || minVal < 0)) {
        return res.status(400).json({ success: false, message: 'minPrice must be a non-negative number.' })
      }
      if (hasMax && (Number.isNaN(maxVal) || maxVal <= 0)) {
        return res.status(400).json({ success: false, message: 'maxPrice must be a positive number.' })
      }
      if (hasMin && hasMax && minVal > maxVal) {
        return res.status(400).json({ success: false, message: 'minPrice cannot be greater than maxPrice.' })
      }

      filter.rentalPrice = {}
      if (hasMin) filter.rentalPrice.$gte = minVal
      if (hasMax) filter.rentalPrice.$lte = maxVal
    }

    let sortOption = { createdAt: -1 }
    if (req.query.sort === 'price_asc') sortOption = { rentalPrice: 1, createdAt: -1 }
    else if (req.query.sort === 'price_desc') sortOption = { rentalPrice: -1, createdAt: -1 }
    else if (req.query.sort === 'oldest') sortOption = { createdAt: 1 }

    const rawPage = req.query.page !== undefined ? Number(req.query.page) : 1
    const rawLimit = req.query.limit !== undefined ? Number(req.query.limit) : 0
    if (Number.isNaN(rawPage) || rawPage < 1 || !Number.isInteger(rawPage)) {
      return res.status(400).json({ success: false, message: 'page must be a positive integer.' })
    }
    if (Number.isNaN(rawLimit) || rawLimit < 0 || !Number.isInteger(rawLimit)) {
      return res.status(400).json({ success: false, message: 'limit must be a non-negative integer.' })
    }

    const totalCount = await Tool.countDocuments(filter)
    const shouldPaginate = rawLimit > 0
    const limit = shouldPaginate ? Math.min(rawLimit, 100) : totalCount || 1
    const page = shouldPaginate ? rawPage : 1
    const skip = shouldPaginate ? (page - 1) * limit : 0
    const totalPages = shouldPaginate ? Math.max(1, Math.ceil(totalCount / limit)) : 1

    let query = Tool.find(filter)
      .populate('sellerId', 'fullName email mobileNumber address location role')
      .sort(sortOption)

    if (shouldPaginate) {
      query = query.skip(skip).limit(limit)
    }

    const tools = await query

    return res.status(200).json({
      success: true,
      count: tools.length,
      totalCount,
      page,
      limit: shouldPaginate ? limit : totalCount,
      totalPages,
      hasNextPage: shouldPaginate && page < totalPages,
      hasPrevPage: shouldPaginate && page > 1,
      data: tools,
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/tools/stats/summary - MongoDB aggregation summary for tools (EXP 9)
router.get('/stats/summary', async (req, res, next) => {
  try {
    const [byCategory, byAvailability, bySeller, priceSummary] = await Promise.all([
      Tool.aggregate([
        {
          $group: {
            _id: '$category',
            totalTools: { $sum: 1 },
            avgPrice: { $avg: '$rentalPrice' },
            minPrice: { $min: '$rentalPrice' },
            maxPrice: { $max: '$rentalPrice' },
          },
        },
        {
          $project: {
            _id: 0,
            category: '$_id',
            totalTools: 1,
            avgPrice: { $round: ['$avgPrice', 0] },
            minPrice: 1,
            maxPrice: 1,
          },
        },
        { $sort: { totalTools: -1, category: 1 } },
      ]),
      Tool.aggregate([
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
        { $sort: { availability: 1 } },
      ]),
      Tool.aggregate([
        {
          $group: {
            _id: '$sellerId',
            totalTools: { $sum: 1 },
            availableTools: {
              $sum: { $cond: [{ $eq: ['$availability', 'Available'] }, 1, 0] },
            },
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'seller',
          },
        },
        {
          $project: {
            _id: 0,
            sellerId: '$_id',
            sellerName: { $ifNull: [{ $arrayElemAt: ['$seller.fullName', 0] }, 'GearShare Seller'] },
            totalTools: 1,
            availableTools: 1,
          },
        },
        { $sort: { totalTools: -1 } },
      ]),
      Tool.aggregate([
        {
          $group: {
            _id: null,
            totalTools: { $sum: 1 },
            avgPrice: { $avg: '$rentalPrice' },
            minPrice: { $min: '$rentalPrice' },
            maxPrice: { $max: '$rentalPrice' },
          },
        },
        {
          $project: {
            _id: 0,
            totalTools: 1,
            avgPrice: { $round: ['$avgPrice', 0] },
            minPrice: 1,
            maxPrice: 1,
          },
        },
      ]),
    ])

    return res.status(200).json({
      success: true,
      summary: priceSummary[0] || { totalTools: 0, avgPrice: 0, minPrice: 0, maxPrice: 0 },
      byCategory,
      byAvailability,
      bySeller,
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/tools/category/:category - Retrieve tools by category
router.get('/category/:category', async (req, res, next) => {
  try {
    const requested = decodeURIComponent(req.params.category).trim()
    const matchedCategory = TOOL_CATEGORIES.find(
      (cat) => cat.toLowerCase() === requested.toLowerCase()
    )

    if (!matchedCategory) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Valid categories: ${TOOL_CATEGORIES.join(', ')}`,
      })
    }

    const tools = await Tool.find({ category: matchedCategory })
      .populate('sellerId', 'fullName email mobileNumber address location role')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      category: matchedCategory,
      count: tools.length,
      data: tools,
    })
  } catch (error) {
    next(error)
  }
})

// GET /api/tools/:id - Retrieve one tool
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB tool ID format' })
    }

    const tool = await Tool.findById(req.params.id).populate(
      'sellerId',
      'fullName email mobileNumber address location role'
    )
    if (!tool) {
      return res.status(404).json({ success: false, message: 'Tool not found' })
    }

    return res.status(200).json({ success: true, data: tool })
  } catch (error) {
    next(error)
  }
})

// PUT /api/tools/:id - Update tool (Owner Seller only)
router.put('/:id', protect, authorizeRoles('Seller'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB tool ID format' })
    }

    const existing = await Tool.findById(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Tool not found' })
    }
    if (String(existing.sellerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You can only update your own listed tools.' })
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ success: false, message: 'Request body cannot be empty' })
    }

    const errors = validateToolPayload(req.body, true)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors })
    }

    for (const key of ['name', 'description', 'category', 'location', 'imageUrl', 'availability']) {
      if (req.body[key] !== undefined) {
        existing[key] = typeof req.body[key] === 'string' ? req.body[key].trim() : req.body[key]
      }
    }
    if (req.body.rentalPrice !== undefined) {
      existing.rentalPrice = Number(req.body.rentalPrice)
    }

    await existing.save()
    const populated = await Tool.findById(existing._id).populate(
      'sellerId',
      'fullName email mobileNumber address location role'
    )

    return res.status(200).json({
      success: true,
      message: 'Tool updated successfully',
      data: populated,
    })
  } catch (error) {
    next(error)
  }
})

// DELETE /api/tools/:id - Delete tool (Owner Seller only)
router.delete('/:id', protect, authorizeRoles('Seller'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB tool ID format' })
    }

    const existing = await Tool.findById(req.params.id)
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Tool not found' })
    }
    if (String(existing.sellerId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You can only delete your own listed tools.' })
    }

    await existing.deleteOne()

    return res.status(200).json({
      success: true,
      message: 'Tool deleted successfully',
      data: { id: existing._id, name: existing.name },
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
