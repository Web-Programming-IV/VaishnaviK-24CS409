const mongoose = require('mongoose')
const Tool = require('../models/Tool')
const User = require('../models/User')
const { TOOL_CATEGORIES, AVAILABILITY_STATUSES } = require('../models/Tool')

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function createTool(req, res, next) {
  try {
    const { name, description, category, rentalPrice, location, imageUrl, availability, sellerId } = req.body
    if (!name || !description || !category || !rentalPrice || !location || !sellerId) {
      return res.status(400).json({ success: false, message: 'All required tool fields must be provided' })
    }
    if (!mongoose.isValidObjectId(sellerId)) {
      return res.status(400).json({ success: false, message: 'Valid sellerId is required' })
    }
    const seller = await User.findById(sellerId)
    if (!seller || seller.role !== 'Seller') {
      return res.status(403).json({ success: false, message: 'Valid Seller account is required' })
    }
    const tool = await Tool.create({
      name: name.trim(),
      description: description.trim(),
      category,
      rentalPrice: Number(rentalPrice),
      location: location.trim(),
      imageUrl: imageUrl?.trim() || undefined,
      availability: AVAILABILITY_STATUSES.includes(availability) ? availability : 'Available',
      sellerId: seller._id,
    })
    return res.status(201).json({ success: true, message: 'Tool added successfully', data: tool })
  } catch (error) {
    next(error)
  }
}

async function getAllTools(req, res, next) {
  try {
    const filter = {}
    if (req.query.category && req.query.category !== 'All') filter.category = req.query.category
    if (req.query.availability && req.query.availability !== 'All') filter.availability = req.query.availability
    if (req.query.search) {
      const pattern = { $regex: escapeRegex(req.query.search.trim()), $options: 'i' }
      filter.$or = [{ name: pattern }, { location: pattern }]
    }
    const tools = await Tool.find(filter).populate('sellerId', 'fullName email mobileNumber address location').sort({ createdAt: -1 })
    return res.status(200).json({ success: true, count: tools.length, data: tools })
  } catch (error) {
    next(error)
  }
}

async function getToolsByCategory(req, res, next) {
  try {
    const requested = decodeURIComponent(req.params.category).trim()
    const matched = TOOL_CATEGORIES.find((cat) => cat.toLowerCase() === requested.toLowerCase())
    if (!matched) {
      return res.status(400).json({ success: false, message: `Invalid category: ${requested}` })
    }
    const tools = await Tool.find({ category: matched }).populate('sellerId', 'fullName email mobileNumber address location')
    return res.status(200).json({ success: true, category: matched, count: tools.length, data: tools })
  } catch (error) {
    next(error)
  }
}

async function getToolById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB tool ID format' })
    }
    const tool = await Tool.findById(req.params.id).populate('sellerId', 'fullName email mobileNumber address location')
    if (!tool) return res.status(404).json({ success: false, message: 'Tool not found' })
    return res.status(200).json({ success: true, data: tool })
  } catch (error) {
    next(error)
  }
}

async function updateTool(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB tool ID format' })
    }
    const updated = await Tool.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!updated) return res.status(404).json({ success: false, message: 'Tool not found' })
    return res.status(200).json({ success: true, message: 'Tool updated successfully', data: updated })
  } catch (error) {
    next(error)
  }
}

async function deleteTool(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid MongoDB tool ID format' })
    }
    const deleted = await Tool.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ success: false, message: 'Tool not found' })
    return res.status(200).json({ success: true, message: 'Tool deleted successfully', data: { id: deleted._id } })
  } catch (error) {
    next(error)
  }
}

module.exports = { createTool, getAllTools, getToolsByCategory, getToolById, updateTool, deleteTool }
