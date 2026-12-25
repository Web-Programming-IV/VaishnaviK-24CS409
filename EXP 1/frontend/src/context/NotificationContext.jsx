import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'
import { apiRequest } from '../services/api'

const NotificationContext = createContext(null)

const SOCKET_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '')

export function NotificationProvider({ children }) {
  const { token, isAuthenticated } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [connected, setConnected] = useState(false)
  const [loading, setLoading] = useState(false)
  const [latestNotification, setLatestNotification] = useState(null)
  const [lastBookingEvent, setLastBookingEvent] = useState(null)

  const fetchNotifications = useCallback(async () => {
    if (!token) {
      setNotifications([])
      setUnreadCount(0)
      return
    }
    setLoading(true)
    try {
      const res = await apiRequest('/api/notifications?limit=30')
      setNotifications(res.data || [])
      setUnreadCount(res.unreadCount || 0)
    } catch {
      // Ignore transient fetch errors while offline or logging out
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setNotifications([])
      setUnreadCount(0)
      setConnected(false)
      setLatestNotification(null)
      return
    }

    fetchNotifications()

    const socket = io(SOCKET_URL || undefined, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    })

    const handleConnect = () => setConnected(true)
    const handleDisconnect = () => setConnected(false)

    const handleNotificationReceived = (notification) => {
      if (!notification?._id) return
      setNotifications((prev) => {
        if (prev.some((item) => item._id === notification._id)) return prev
        return [notification, ...prev]
      })
      setUnreadCount((prev) => prev + (notification.isRead ? 0 : 1))
      setLatestNotification(notification)
    }

    const handleBookingEvent = (type) => (payload) => {
      setLastBookingEvent({
        type,
        timestamp: Date.now(),
        payload,
      })
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleDisconnect)
    socket.on('notification_received', handleNotificationReceived)
    socket.on('booking_created', handleBookingEvent('booking_created'))
    socket.on('booking_accepted', handleBookingEvent('booking_accepted'))
    socket.on('booking_rejected', handleBookingEvent('booking_rejected'))
    socket.on('booking_status_updated', handleBookingEvent('booking_status_updated'))

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleDisconnect)
      socket.off('notification_received', handleNotificationReceived)
      socket.off('booking_created')
      socket.off('booking_accepted')
      socket.off('booking_rejected')
      socket.off('booking_status_updated')
      socket.disconnect()
      setConnected(false)
    }
  }, [isAuthenticated, token, fetchNotifications])

  const markAsRead = useCallback(async (notificationId) => {
    try {
      const res = await apiRequest(`/api/notifications/${notificationId}/read`, {
        method: 'PUT',
      })
      setNotifications((prev) =>
        prev.map((item) => (item._id === notificationId ? { ...item, isRead: true } : item))
      )
      setUnreadCount(typeof res.unreadCount === 'number' ? res.unreadCount : 0)
    } catch {
      // Keep UI responsive if request fails
    }
  }, [])

  const markAllAsRead = useCallback(async () => {
    try {
      await apiRequest('/api/notifications/read-all', { method: 'PUT' })
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })))
      setUnreadCount(0)
    } catch {
      // Keep UI responsive if request fails
    }
  }, [])

  const dismissLatest = useCallback(() => {
    setLatestNotification(null)
  }, [])

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        connected,
        loading,
        latestNotification,
        lastBookingEvent,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        dismissLatest,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationContext)
}
