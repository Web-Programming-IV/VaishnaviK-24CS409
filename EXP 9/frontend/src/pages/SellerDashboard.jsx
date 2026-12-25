import { useCallback, useEffect, useState } from 'react'
import StatusBadge from '../components/StatusBadge'
import FieldError from '../components/FieldError'
import FormAlert from '../components/FormAlert'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { apiRequest } from '../services/api'
import { getFriendlyErrorMessage } from '../utils/errorHandler'
import { validateToolForm } from '../utils/validation'

const EMPTY_TOOL = {
  name: '',
  category: '',
  description: '',
  rentalPrice: '',
  location: '',
  imageUrl: '',
  availability: '',
}

const NEXT_STATUS_OPTIONS = [
  'Booking Accepted',
  'Rental Active',
  'Return Pending',
  'Completed',
  'Rejected',
]

function SellerDashboard() {
  const { user } = useAuth()
  const { notifications, unreadCount, lastBookingEvent, markAsRead, markAllAsRead } = useNotifications()
  const [dashboard, setDashboard] = useState({
    stats: {
      totalTools: 0,
      availableTools: 0,
      unavailableTools: 0,
      totalRentals: 0,
      pendingRequests: 0,
      acceptedBookings: 0,
      activeRentals: 0,
      completedRentals: 0,
      totalEarnings: 0,
    },
    tools: [],
    bookings: [],
  })
  const [toolForm, setToolForm] = useState(EMPTY_TOOL)
  const [editingId, setEditingId] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [submittingTool, setSubmittingTool] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiRequest('/api/seller/dashboard')
      setDashboard({
        stats: data.stats || {
          totalTools: 0,
          totalRentals: 0,
          pendingRequests: 0,
          activeRentals: 0,
          completedRentals: 0,
          totalEarnings: 0,
        },
        tools: data.tools || [],
        bookings: data.bookings || [],
      })
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Unable to load seller dashboard.'))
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

  const handleFormChange = (event) => {
    const updated = { ...toolForm, [event.target.name]: event.target.value }
    setToolForm(updated)
    setError('')
    setSuccess('')
    if (Object.keys(fieldErrors).length > 0) {
      setFieldErrors(validateToolForm(updated))
    }
  }

  const handleToolSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const errors = validateToolForm(toolForm)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmittingTool(true)
    try {
      const payload = {
        ...toolForm,
        rentalPrice: Number(toolForm.rentalPrice),
      }
      if (editingId) {
        await apiRequest(`/api/tools/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        setSuccess('Tool details updated successfully.')
      } else {
        await apiRequest('/api/tools', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setSuccess('New tool listed successfully.')
      }
      setToolForm(EMPTY_TOOL)
      setEditingId('')
      setFieldErrors({})
      loadDashboard()
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Unable to save tool.'))
    } finally {
      setSubmittingTool(false)
    }
  }

  const startEditTool = (tool) => {
    setEditingId(tool._id)
    setToolForm({
      name: tool.name,
      category: tool.category,
      description: tool.description,
      rentalPrice: String(tool.rentalPrice),
      location: tool.location,
      imageUrl: tool.imageUrl || '',
      availability: tool.availability,
    })
    setFieldErrors({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteTool = async (toolId) => {
    setError('')
    setSuccess('')
    try {
      await apiRequest(`/api/tools/${toolId}`, { method: 'DELETE' })
      setSuccess('Tool deleted successfully.')
      loadDashboard()
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Failed to delete tool.'))
    }
  }

  const handleBookingStatus = async (bookingId, bookingStatus) => {
    setError('')
    setSuccess('')
    try {
      await apiRequest(`/api/bookings/${bookingId}`, {
        method: 'PUT',
        body: JSON.stringify({ bookingStatus }),
      })
      setSuccess(`Booking status updated to "${bookingStatus}".`)
      loadDashboard()
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Failed to update booking status.'))
    }
  }

  return (
    <main className="section page-container">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Seller Portal</span>
          <h2>Welcome, {user?.fullName || 'Seller'}</h2>
        </div>
        <button type="button" className="secondary-btn" onClick={loadDashboard}>Refresh Data</button>
      </div>

      <div className="stats-grid six-cols">
        <article className="stat-card"><span>Total Tools</span><strong>{dashboard.stats.totalTools}</strong></article>
        <article className="stat-card"><span>Available Tools</span><strong>{dashboard.stats.availableTools ?? 0}</strong></article>
        <article className="stat-card"><span>Pending Requests</span><strong>{dashboard.stats.pendingRequests}</strong></article>
        <article className="stat-card"><span>Accepted Bookings</span><strong>{dashboard.stats.acceptedBookings ?? 0}</strong></article>
        <article className="stat-card"><span>Completed</span><strong>{dashboard.stats.completedRentals}</strong></article>
        <article className="stat-card highlight"><span>Total Earnings</span><strong>₹{dashboard.stats.totalEarnings}</strong></article>
      </div>

      <FormAlert type="error" message={error} />
      <FormAlert type="success" message={success} />

      <section className="panel-card">
        <div className="panel-header">
          <h3>{editingId ? 'Edit Tool Listing' : 'Add New Tool Listing'}</h3>
          {editingId && (
            <button
              type="button"
              className="text-link-btn"
              onClick={() => {
                setEditingId('')
                setToolForm(EMPTY_TOOL)
                setFieldErrors({})
              }}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form className="tool-form" onSubmit={handleToolSubmit} noValidate>
          <div className="form-grid-2">
            <label>
              Tool Name *
              <input name="name" value={toolForm.name} onChange={handleFormChange} placeholder="e.g. Electric Drill" className={fieldErrors.name ? 'input-invalid' : ''} />
              <FieldError message={fieldErrors.name} />
            </label>
            <label>
              Category *
              <select name="category" value={toolForm.category} onChange={handleFormChange} className={fieldErrors.category ? 'input-invalid' : ''}>
                <option value="">-- Select category --</option>
                <option value="Power Tools">Power Tools</option>
                <option value="Gardening">Gardening</option>
                <option value="Construction">Construction</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Home Appliances">Home Appliances</option>
              </select>
              <FieldError message={fieldErrors.category} />
            </label>
          </div>

          <label>
            Description *
            <textarea name="description" rows="2" value={toolForm.description} onChange={handleFormChange} placeholder="Condition, wattage, accessories..." className={fieldErrors.description ? 'input-invalid' : ''} />
            <FieldError message={fieldErrors.description} />
          </label>

          <div className="form-grid-2">
            <label>
              Rental Price (₹/day) *
              <input type="number" name="rentalPrice" value={toolForm.rentalPrice} onChange={handleFormChange} placeholder="e.g. 250" className={fieldErrors.rentalPrice ? 'input-invalid' : ''} />
              <FieldError message={fieldErrors.rentalPrice} />
            </label>
            <label>
              Location *
              <input name="location" value={toolForm.location} onChange={handleFormChange} placeholder="e.g. Coimbatore" className={fieldErrors.location ? 'input-invalid' : ''} />
              <FieldError message={fieldErrors.location} />
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              Tool Image URL
              <input name="imageUrl" value={toolForm.imageUrl} onChange={handleFormChange} placeholder="https://images.unsplash.com/..." className={fieldErrors.imageUrl ? 'input-invalid' : ''} />
              <FieldError message={fieldErrors.imageUrl} />
            </label>
            <label>
              Availability *
              <select name="availability" value={toolForm.availability} onChange={handleFormChange} className={fieldErrors.availability ? 'input-invalid' : ''}>
                <option value="">-- Select availability --</option>
                <option value="Available">Available</option>
                <option value="Limited">Limited</option>
                <option value="Unavailable">Unavailable</option>
              </select>
              <FieldError message={fieldErrors.availability} />
            </label>
          </div>

          <button className="auth-submit" type="submit" disabled={submittingTool}>
            {submittingTool ? 'Saving Tool...' : editingId ? 'Update Tool' : 'Add Tool'}
          </button>
        </form>
      </section>

      <section className="panel-card">
        <h3>My Listed Tools ({dashboard.tools.length})</h3>
        {loading ? (
          <div className="state-box">Loading your listed tools...</div>
        ) : dashboard.tools.length === 0 ? (
          <div className="state-box">No tools listed yet. Add your first tool above!</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Category</th>
                  <th>Price / Day</th>
                  <th>Location</th>
                  <th>Availability</th>
                  <th>Manage</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.tools.map((tool) => (
                  <tr key={tool._id}>
                    <td><strong>{tool.name}</strong></td>
                    <td>{tool.category}</td>
                    <td>₹{tool.rentalPrice}</td>
                    <td>{tool.location}</td>
                    <td>{tool.availability}</td>
                    <td className="action-cell">
                      <button type="button" className="small-btn" onClick={() => startEditTool(tool)}>Edit</button>
                      <button type="button" className="danger-outline-btn" onClick={() => handleDeleteTool(tool._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel-card">
        <h3>Rental Requests &amp; Tracking ({dashboard.bookings.length})</h3>
        {loading ? (
          <div className="state-box">Loading rental requests...</div>
        ) : dashboard.bookings.length === 0 ? (
          <div className="state-box">No rental requests received yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Buyer</th>
                  <th>Dates</th>
                  <th>Amount</th>
                  <th>Current Status</th>
                  <th>Actions / Update Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td><strong>{booking.toolId?.name || 'Tool'}</strong></td>
                    <td>
                      {booking.buyerId?.fullName || 'Buyer'}
                      <div className="cell-sub">{booking.buyerId?.mobileNumber || booking.buyerId?.email}</div>
                    </td>
                    <td>{new Date(booking.startDate).toLocaleDateString()} → {new Date(booking.endDate).toLocaleDateString()} ({booking.numberOfDays}d)</td>
                    <td><strong>₹{booking.totalAmount}</strong></td>
                    <td><StatusBadge status={booking.bookingStatus} /></td>
                    <td className="action-cell">
                      {booking.bookingStatus === 'Booking Requested' ? (
                        <>
                          <button type="button" className="small-btn" onClick={() => handleBookingStatus(booking._id, 'Booking Accepted')}>Accept</button>
                          <button type="button" className="danger-outline-btn" onClick={() => handleBookingStatus(booking._id, 'Rejected')}>Reject</button>
                        </>
                      ) : (
                        <select
                          aria-label={`Update status for ${booking.toolId?.name || 'booking'}`}
                          value={booking.bookingStatus}
                          onChange={(event) => handleBookingStatus(booking._id, event.target.value)}
                        >
                          <option value={booking.bookingStatus}>{booking.bookingStatus}</option>
                          {NEXT_STATUS_OPTIONS.filter((s) => s !== booking.bookingStatus).map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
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
          <div className="state-box">No notifications yet. New buyer booking requests will appear here in real time.</div>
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

export default SellerDashboard
