const express = require('express')
const mongoose = require('mongoose')
const Notification = require('../models/Notification')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

// GET /api/notifications - Retrieve authenticated user's notification history and unread count
router.get('/', protect, async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 25, 1), 100)
    const filter = { recipientId: req.user._id }
    if (req.query.unreadOnly === 'true') {
      filter.isRead = false
    }

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(limit),
      Notification.countDocuments({ recipientId: req.user._id, isRead: false }),
    ])

    return res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications,
    })
  } catch (error) {
    next(error)
  }
})

// PUT /api/notifications/read-all - Mark all notifications for the authenticated user as read
router.put('/read-all', protect, async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { recipientId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    )

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      modifiedCount: result.modifiedCount,
      unreadCount: 0,
    })
  } catch (error) {
    next(error)
  }
})

// PUT /api/notifications/:id/read - Mark a single notification as read (owner only)
router.put('/:id/read', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification ID format' })
    }

    const notification = await Notification.findById(req.params.id)
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' })
    }
    if (String(notification.recipientId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied to this notification.' })
    }

    notification.isRead = true
    await notification.save()

    const unreadCount = await Notification.countDocuments({
      recipientId: req.user._id,
      isRead: false,
    })

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      unreadCount,
      data: notification,
    })
  } catch (error) {
    next(error)
  }
})

// DELETE /api/notifications/:id - Delete a notification (owner only)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification ID format' })
    }

    const notification = await Notification.findById(req.params.id)
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' })
    }
    if (String(notification.recipientId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Access denied to this notification.' })
    }

    await notification.deleteOne()
    const unreadCount = await Notification.countDocuments({
      recipientId: req.user._id,
      isRead: false,
    })

    return res.status(200).json({
      success: true,
      message: 'Notification deleted',
      unreadCount,
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
