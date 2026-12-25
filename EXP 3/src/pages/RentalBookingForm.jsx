import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../services/api'

const MS_PER_DAY = 1000 * 60 * 60 * 24

function RentalBookingForm() {
  const { toolId: routeToolId } = useParams()
  const navigate = useNavigate()

  const [tools, setTools] = useState([])
  const [form, setForm] = useState({
    toolId: routeToolId || '',
    startDate: '',
    endDate: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [loadingTools, setLoadingTools] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/tools')
      .then((res) => {
        if (!active) return
        const list = res.data || []
        setTools(list)
        if (!routeToolId && list.length > 0) {
          setForm((prev) => (prev.toolId ? prev : { ...prev, toolId: list[0]._id }))
        }
      })
      .catch((err) => {
        if (active) setErrorMessage(err.message || 'Unable to load available tools.')
      })
      .finally(() => {
        if (active) setLoadingTools(false)
      })
    return () => {
      active = false
    }
  }, [routeToolId])

  const selectedTool = useMemo(
    () => tools.find((item) => item._id === form.toolId) || null,
    [tools, form.toolId]
  )

  const rentalDays = useMemo(() => {
    if (!form.startDate || !form.endDate) return 0
    const start = new Date(form.startDate)
    const end = new Date(form.endDate)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) return 0
    return Math.ceil((end - start) / MS_PER_DAY)
  }, [form.startDate, form.endDate])

  const totalAmount = selectedTool && rentalDays > 0 ? rentalDays * selectedTool.rentalPrice : 0

  const validateBooking = (values) => {
    const errors = {}
    if (!values.toolId) errors.toolId = 'Please select a tool.'
    if (selectedTool && selectedTool.availability === 'Unavailable') {
      errors.toolId = 'Selected tool is currently unavailable for booking.'
    }
    if (!values.startDate) errors.startDate = 'Rental start date is required.'
    if (!values.endDate) errors.endDate = 'Rental end date is required.'
    if (values.startDate && values.endDate) {
      const start = new Date(values.startDate)
      const end = new Date(values.endDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (start < today) errors.startDate = 'Start date cannot be in the past.'
      if (end <= start) errors.endDate = 'End date must be after start date.'
    }
    return errors
  }

  const handleChange = (event) => {
    const updated = { ...form, [event.target.name]: event.target.value }
    setForm(updated)
    setErrorMessage('')
    setSuccessMessage('')
    if (Object.keys(fieldErrors).length > 0) {
      setFieldErrors(validateBooking(updated))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    const errors = validateBooking(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      const response = await apiRequest('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      setSuccessMessage(
        `Booking requested for ${response.data?.toolId?.name || 'tool'} (${response.data?.numberOfDays} days · ₹${response.data?.totalAmount}).`
      )
      setTimeout(() => navigate('/buyer/dashboard'), 1200)
    } catch (err) {
      setErrorMessage(err.message || 'Unable to create booking.')
    } finally {
      setSubmitting(false)
    }
  }

  const todayIso = new Date().toISOString().split('T')[0]

  return (
    <main className="section page-container">
      <div className="form-shell">
        <span className="eyebrow">Rental Booking</span>
        <h1>Book Equipment</h1>
        <p className="auth-subtitle">Select your dates to calculate rental duration and total amount.</p>

        {loadingTools ? (
          <div className="state-box">Loading tools...</div>
        ) : (
          <form className="tool-form" onSubmit={handleSubmit} noValidate>
            <label>
              Select Tool *
              <select name="toolId" value={form.toolId} onChange={handleChange} className={fieldErrors.toolId ? 'input-invalid' : ''}>
                <option value="">-- Choose a tool --</option>
                {tools.map((tool) => (
                  <option key={tool._id} value={tool._id}>
                    {tool.name} ({tool.location}) — ₹{tool.rentalPrice}/day [{tool.availability}]
                  </option>
                ))}
              </select>
              {fieldErrors.toolId && <span className="field-error">{fieldErrors.toolId}</span>}
            </label>

            <div className="form-grid-2">
              <label>
                Rental Start Date *
                <input
                  type="date"
                  name="startDate"
                  min={todayIso}
                  value={form.startDate}
                  onChange={handleChange}
                  className={fieldErrors.startDate ? 'input-invalid' : ''}
                />
                {fieldErrors.startDate && <span className="field-error">{fieldErrors.startDate}</span>}
              </label>

              <label>
                Rental End Date *
                <input
                  type="date"
                  name="endDate"
                  min={form.startDate || todayIso}
                  value={form.endDate}
                  onChange={handleChange}
                  className={fieldErrors.endDate ? 'input-invalid' : ''}
                />
                {fieldErrors.endDate && <span className="field-error">{fieldErrors.endDate}</span>}
              </label>
            </div>

            <div className="booking-summary-box">
              <div><span>Rental Price</span><strong>₹{selectedTool ? selectedTool.rentalPrice : 0} / day</strong></div>
              <div><span>Number of Days</span><strong>{rentalDays} day(s)</strong></div>
              <div><span>Total Amount</span><strong className="total-highlight">₹{totalAmount}</strong></div>
            </div>

            {errorMessage && <div className="form-message error">{errorMessage}</div>}
            {successMessage && (
              <div className="form-message success">
                {successMessage} <Link className="inline-link" to="/buyer/dashboard">View Buyer Dashboard →</Link>
              </div>
            )}

            <button className="auth-submit" type="submit" disabled={submitting}>
              {submitting ? 'Submitting Booking Request...' : 'Confirm Rental Booking'}
            </button>
          </form>
        )}
      </div>
    </main>
  )
}

export default RentalBookingForm
