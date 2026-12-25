import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge'
import FormAlert from '../components/FormAlert'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { apiRequest } from '../services/api'
import { getFriendlyErrorMessage } from '../utils/errorHandler'

function BuyerDashboard() {
  const { user } = useAuth()
  const { notifications, unreadCount, lastBookingEvent, markAsRead, markAllAsRead } = useNotifications()
  const [dashboard, setDashboard] = useState({
    stats: {
      totalBookings: 0,
      pendingBookings: 0,
      acceptedBookings: 0,
      activeRentals: 0,
      completedRentals: 0,
      upcomingReturns: 0,
    },
    bookings: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMsg, setActionMsg] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiRequest('/api/buyer/dashboard')
      setDashboard({
        stats: data.stats || {
          totalBookings: 0,
          pendingBookings: 0,
          acceptedBookings: 0,
          activeRentals: 0,
          completedRentals: 0,
          upcomingReturns: 0,
        },
        bookings: data.bookings || [],
      })
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Unable to load buyer dashboard.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  useEffect(() => {
    if (lastBookingEvent) {
      loadDashboard()
    }
  }, [lastBookingEvent, loadDashboard])

  const handleCancelBooking = async (bookingId) => {
    setActionMsg('')
    setError('')
    try {
      await apiRequest(`/api/bookings/${bookingId}`, {
        method: 'PUT',
        body: JSON.stringify({ bookingStatus: 'Cancelled' }),
      })
      setActionMsg('Booking cancelled successfully.')
      loadDashboard()
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Failed to cancel booking.'))
    }
  }

  return (
    <main className="section page-container">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Buyer Portal</span>
          <h2>Welcome, {user?.fullName || 'Buyer'}</h2>
        </div>
        <div className="header-cta-group">
          <Link className="secondary-btn" to="/tools">Explore Tools</Link>
          <Link className="primary-btn" to="/book">+ New Booking</Link>
        </div>
      </div>

      <div className="stats-grid six-cols">
        <article className="stat-card"><span>Total Bookings</span><strong>{dashboard.stats.totalBookings}</strong></article>
        <article className="stat-card"><span>Pending</span><strong>{dashboard.stats.pendingBookings ?? 0}</strong></article>
        <article className="stat-card"><span>Accepted</span><strong>{dashboard.stats.acceptedBookings ?? 0}</strong></article>
        <article className="stat-card"><span>Active Rentals</span><strong>{dashboard.stats.activeRentals}</strong></article>
        <article className="stat-card"><span>Completed</span><strong>{dashboard.stats.completedRentals}</strong></article>
        <article className="stat-card highlight"><span>Upcoming Returns</span><strong>{dashboard.stats.upcomingReturns}</strong></article>
      </div>

      <FormAlert type="success" message={actionMsg} />
      <FormAlert type="error" message={error} />

      <section className="panel-card">
        <div className="panel-header">
          <h3>Recent Bookings &amp; Rental History</h3>
          <button type="button" className="text-link-btn" onClick={loadDashboard}>Refresh</button>
        </div>

        {loading ? (
          <div className="state-box">Loading your rental history...</div>
        ) : dashboard.bookings.length === 0 ? (
          <div className="state-box">
            You have no rental bookings yet. <Link className="inline-link" to="/tools">Explore tools to rent →</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Seller</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Total</th>
                  <th>Tracking Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>
                      <strong>{booking.toolId?.name || 'Tool'}</strong>
                      <div className="cell-sub">{booking.toolId?.location}</div>
                    </td>
                    <td>
                      {booking.sellerId?.fullName || 'Seller'}
                      <div className="cell-sub">{booking.sellerId?.mobileNumber}</div>
                    </td>
                    <td>
                      {new Date(booking.startDate).toLocaleDateString()} → {new Date(booking.endDate).toLocaleDateString()}
                    </td>
                    <td>{booking.numberOfDays}</td>
                    <td><strong>₹{booking.totalAmount}</strong></td>
                    <td><StatusBadge status={booking.bookingStatus} /></td>
                    <td>
                      {booking.bookingStatus === 'Booking Requested' ? (
                        <button
                          type="button"
                          className="danger-outline-btn"
                          onClick={() => handleCancelBooking(booking._id)}
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="cell-sub">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel-card">
        <div className="panel-header">
          <h3>Real-Time Notifications ({unreadCount} unread)</h3>
          {unreadCount > 0 && (
            <button type="button" className="text-link-btn" onClick={markAllAsRead}>Mark all read</button>
          )}
        </div>
        {notifications.length === 0 ? (
          <div className="state-box">No notifications yet. You will see instant updates when sellers accept or reject your bookings.</div>
        ) : (
          <div className="notif-history-list">
            {notifications.slice(0, 8).map((item) => (
              <div key={item._id} className={`notif-history-item ${item.isRead ? 'read' : 'unread'}`}>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.message}</p>
                  <small>{new Date(item.createdAt).toLocaleString()}</small>
                </div>
                {!item.isRead && (
                  <button type="button" className="small-btn" onClick={() => markAsRead(item._id)}>
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default BuyerDashboard
