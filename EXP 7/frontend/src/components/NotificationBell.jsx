import { useEffect, useRef, useState } from 'react'
import { useNotifications } from '../context/NotificationContext'

function formatTime(value) {
  if (!value) return ''
  const date = new Date(value)
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function NotificationBell() {
  const {
    notifications,
    unreadCount,
    connected,
    markAsRead,
    markAllAsRead,
    fetchNotifications,
  } = useNotifications()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const toggleOpen = () => {
    const next = !open
    setOpen(next)
    if (next) fetchNotifications()
  }

  return (
    <div className="notif-wrap" ref={containerRef}>
      <button
        type="button"
        className="notif-bell-btn"
        aria-label={`Notifications (${unreadCount} unread)`}
        onClick={toggleOpen}
        title={connected ? 'Real-time notifications active' : 'Notifications'}
      >
        <span aria-hidden="true">🔔</span>
        {unreadCount > 0 && <span className="notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
      </button>

      {open && (
        <div className="notif-dropdown" role="region" aria-label="Notifications panel">
          <div className="notif-dropdown-header">
            <div>
              <strong>Notifications</strong>
              <span className={`notif-status-dot ${connected ? 'online' : ''}`}>
                {connected ? 'Live' : 'Offline'}
              </span>
            </div>
            {unreadCount > 0 && (
              <button type="button" className="text-link-btn" onClick={markAllAsRead}>
                Mark all read
              </button>
            )}
          </div>

          <div className="notif-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">No notifications yet.</div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item._id}
                  className={`notif-item ${item.isRead ? 'read' : 'unread'}`}
                >
                  <div className="notif-item-top">
                    <strong>{item.title}</strong>
                    <small>{formatTime(item.createdAt)}</small>
                  </div>
                  <p>{item.message}</p>
                  {!item.isRead && (
                    <button
                      type="button"
                      className="notif-read-btn"
                      onClick={() => markAsRead(item._id)}
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
