import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import FormAlert from '../components/FormAlert'
import { apiRequest } from '../services/api'
import { getFriendlyErrorMessage } from '../utils/errorHandler'

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80'

function ToolDetails() {
  const { id } = useParams()
  const [tool, setTool] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    apiRequest(`/api/tools/${id}`)
      .then((res) => {
        if (active) setTool(res.data)
      })
      .catch((err) => {
        if (active) setError(getFriendlyErrorMessage(err, 'Tool not found'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <main className="section page-container">
        <div className="state-box">Loading tool details...</div>
      </main>
    )
  }

  if (error || !tool) {
    return (
      <main className="section page-container">
        <FormAlert type="error" message={error || 'Tool not found.'} />
        <Link className="secondary-btn" to="/tools">← Back to Explore Tools</Link>
      </main>
    )
  }

  const seller = tool.sellerId || {}
  const canBook = tool.availability !== 'Unavailable'

  return (
    <main className="section page-container">
      <Link className="back-link" to="/tools">← Back to Explore Tools</Link>

      <section className="details-layout">
        <div className="details-image-wrap">
          <img
            src={tool.imageUrl || FALLBACK_IMAGE}
            alt={tool.name}
            onError={(event) => {
              event.currentTarget.src = FALLBACK_IMAGE
            }}
          />
        </div>

        <div className="details-content">
          <span className="eyebrow">{tool.category}</span>
          <h1>{tool.name}</h1>
          <p className="details-price">
            ₹{tool.rentalPrice} <small>/ day</small>
          </p>
          <p className="details-desc">{tool.description}</p>

          <dl className="details-meta">
            <div><dt>Category</dt><dd>{tool.category}</dd></div>
            <div><dt>Location</dt><dd>📍 {tool.location}</dd></div>
            <div>
              <dt>Availability</dt>
              <dd><span className={`availability-pill ${(tool.availability || 'Available').toLowerCase()}`}>{tool.availability}</span></dd>
            </div>
            <div><dt>Seller Name</dt><dd>{seller.fullName || 'GearShare Seller'}</dd></div>
            <div><dt>Seller Address</dt><dd>{seller.address || seller.location || tool.location}</dd></div>
            <div><dt>Seller Contact</dt><dd>{seller.mobileNumber || seller.email || 'Available after booking'}</dd></div>
          </dl>

          <div className="details-actions">
            {canBook ? (
              <Link className="primary-btn" to={`/book/${tool._id}`}>Rent Now</Link>
            ) : (
              <button type="button" className="primary-btn" disabled>Currently Unavailable</button>
            )}
            <Link className="secondary-btn" to="/tools">Browse More Tools</Link>
          </div>
        </div>
      </section>
    </main>
  )
}

export default ToolDetails
