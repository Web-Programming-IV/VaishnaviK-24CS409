const { Server } = require('socket.io')
const jwt = require('jsonwebtoken')
const Notification = require('./models/Notification')

let ioInstance = null

function initSocket(httpServer, allowedOrigins = []) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins.length > 0 ? allowedOrigins : true,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    },
  })

  // Authenticate every WebSocket connection using JWT
  ioInstance.use((socket, next) => {
    try {
      const authToken =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, '') ||
        ''

      if (!authToken) {
        return next(new Error('Authentication token is required for Socket.IO connection.'))
      }

      const decoded = jwt.verify(authToken, process.env.JWT_SECRET)
      socket.user = {
        id: String(decoded.id),
        email: decoded.email,
        role: decoded.role,
      }
      return next()
    } catch (error) {
      return next(new Error('Invalid or expired authentication token.'))
    }
  })

  ioInstance.on('connection', (socket) => {
    const userRoom = `user:${socket.user.id}`
    socket.join(userRoom)
    console.log(`Socket connected: ${socket.user.email} (${socket.user.role}) joined ${userRoom}`)

    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.user.email}:`, error.message)
    })

    socket.on('disconnect', (reason) => {
      console.log(`Socket disconnected: ${socket.user.email} (${reason})`)
    })
  })

  return ioInstance
}

function getIO() {
  return ioInstance
}

/**
 * Stores a notification in MongoDB and emits real-time events strictly to the recipient's room.
 */
async function createAndEmitNotification({
  recipientId,
  senderId = null,
  bookingId = null,
  toolId = null,
  type,
  title,
  message,
  bookingStatus = '',
  payload = {},
}) {
  if (!recipientId) return null

  const saved = await Notification.create({
    recipientId,
    senderId,
    bookingId,
    toolId,
    type,
    title,
    message,
    bookingStatus,
    isRead: false,
  })

  const notificationData = {
    _id: saved._id,
    recipientId: saved.recipientId,
    senderId: saved.senderId,
    bookingId: saved.bookingId,
    toolId: saved.toolId,
    type: saved.type,
    title: saved.title,
    message: saved.message,
    bookingStatus: saved.bookingStatus,
    isRead: saved.isRead,
    createdAt: saved.createdAt,
  }

  if (ioInstance) {
    const room = `user:${String(recipientId)}`
    const eventPayload = {
      notification: notificationData,
      ...payload,
    }
    ioInstance.to(room).emit(type, eventPayload)
    ioInstance.to(room).emit('notification_received', notificationData)
  }

  return notificationData
}

module.exports = {
  initSocket,
  getIO,
  createAndEmitNotification,
}
