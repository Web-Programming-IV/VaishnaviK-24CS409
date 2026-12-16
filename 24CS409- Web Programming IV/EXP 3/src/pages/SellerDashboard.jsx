import { useCallback, useEffect, useState } from 'react'
import StatusBadge from '../components/StatusBadge'
import { apiRequest } from '../services/api'

const EMPTY_TOOL = {
  name: '',
  category: 'Power Tools',
  description: '',
  rentalPrice: '',
  location: '',
  imageUrl: '',
  availability: 'Available',
}

const NEXT_STATUS_OPTIONS = [
  'Booking Accepted',
  'Rental Active',
  'Return Pending',
  'Completed',
  'Rejected',
]

function SellerDashboard({ user }) {
  const [dashboard, setDashboard] = useState({
    stats: {
      totalTools: 0,
      totalRentals: 0,
      pendingRequests: 0,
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
        stats: data.stats || dashboard.stats,
        tools: data.tools || [],
        bookings: data.bookings || [],
      })
    } catch (err) {
      setError(err.message || 'Unable to load seller dashboard.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const validateToolForm = (values) => {
    const errors = {}
    if (!values.name.trim()) errors.name = 'Tool name is required.'
    if (!values.category) errors.category = 'Category is required.'
    if (!values.description.trim()) errors.description = 'Description is required.'
    const price = Number(values.rentalPrice)
    if (!values.rentalPrice || Number.isNaN(price) || price <= 0) {
      errors.rentalPrice = 'Rental price must be greater than zero.'
    }
    if (!values.location.trim()) errors.location = 'Location is required.'
    if (!values.availability) errors.availability = 'Availability must be selected.'
    if (values.imageUrl.trim()) {
      try {
        const parsed = new URL(values.imageUrl.trim())
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          errors.imageUrl = 'Image URL must start with http:// or https://'
        }
      } catch {
        errors.imageUrl = 'Please enter a valid image URL.'
      }
    }
    return errors
  }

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
      setError(err.message || 'Unable to save tool.')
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
      setError(err.message || 'Failed to delete tool.')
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
      setError(err.message || 'Failed to update booking status.')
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
        <article className="stat-card"><span>Listed Tools</span><strong>{dashboard.stats.totalTools}</strong></article>
        <article className="stat-card"><span>Total Rentals</span><strong>{dashboard.stats.totalRentals}</strong></article>
        <article className="stat-card"><span>Pending Requests</span><strong>{dashboard.stats.pendingRequests}</strong></article>
        <article className="stat-card"><span>Active Rentals</span><strong>{dashboard.stats.activeRentals}</strong></article>
        <article className="stat-card"><span>Completed</span><strong>{dashboard.stats.completedRentals}</strong></article>
        <article className="stat-card highlight"><span>Total Earnings</span><strong>₹{dashboard.stats.totalEarnings}</strong></article>
      </div>

      {error && <div className="form-message error">{error}</div>}
      {success && <div className="form-message success">{success}</div>}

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
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </label>
            <label>
              Category *
              <select name="category" value={toolForm.category} onChange={handleFormChange} className={fieldErrors.category ? 'input-invalid' : ''}>
                <option value="Power Tools">Power Tools</option>
                <option value="Gardening">Gardening</option>
                <option value="Construction">Construction</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Home Appliances">Home Appliances</option>
              </select>
              {fieldErrors.category && <span className="field-error">{fieldErrors.category}</span>}
            </label>
          </div>

          <label>
            Description *
            <textarea name="description" rows="2" value={toolForm.description} onChange={handleFormChange} placeholder="Condition, wattage, accessories..." className={fieldErrors.description ? 'input-invalid' : ''} />
            {fieldErrors.description && <span className="field-error">{fieldErrors.description}</span>}
          </label>

          <div className="form-grid-2">
            <label>
              Rental Price (₹/day) *
              <input type="number" name="rentalPrice" value={toolForm.rentalPrice} onChange={handleFormChange} placeholder="e.g. 250" className={fieldErrors.rentalPrice ? 'input-invalid' : ''} />
              {fieldErrors.rentalPrice && <span className="field-error">{fieldErrors.rentalPrice}</span>}
            </label>
            <label>
              Location *
              <input name="location" value={toolForm.location} onChange={handleFormChange} placeholder="e.g. Coimbatore" className={fieldErrors.location ? 'input-invalid' : ''} />
              {fieldErrors.location && <span className="field-error">{fieldErrors.location}</span>}
            </label>
          </div>

          <div className="form-grid-2">
            <label>
              Tool Image URL
              <input name="imageUrl" value={toolForm.imageUrl} onChange={handleFormChange} placeholder="https://images.unsplash.com/..." className={fieldErrors.imageUrl ? 'input-invalid' : ''} />
              {fieldErrors.imageUrl && <span className="field-error">{fieldErrors.imageUrl}</span>}
            </label>
            <label>
              Availability *
              <select name="availability" value={toolForm.availability} onChange={handleFormChange} className={fieldErrors.availability ? 'input-invalid' : ''}>
                <option value="Available">Available</option>
                <option value="Limited">Limited</option>
                <option value="Unavailable">Unavailable</option>
              </select>
              {fieldErrors.availability && <span className="field-error">{fieldErrors.availability}</span>}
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
    </main>
  )
}

export default SellerDashboard
