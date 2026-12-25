import { Link } from 'react-router-dom'

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80'

function ToolCard({ tool }) {
  const sellerName = tool.sellerId?.fullName || 'Verified Seller'
  const statusClass = (tool.availability || 'Available').toLowerCase()

  return (
    <article className="tool-card">
      <div className="tool-image">
        <img
          src={tool.imageUrl || FALLBACK_IMAGE}
          alt={tool.name}
          onError={(event) => {
            event.currentTarget.src = FALLBACK_IMAGE
          }}
        />
        <span className={`availability-badge ${statusClass}`}>{tool.availability || 'Available'}</span>
      </div>

      <div className="tool-info">
        <p className="tool-category-tag">{tool.category}</p>
        <h3>{tool.name}</h3>
        <p className="tool-desc-snippet">{tool.description}</p>
        <p className="location">📍 {tool.location} · Seller: {sellerName}</p>
        <div className="price-row">
          <strong>
            ₹{tool.rentalPrice}
            <small>/ day</small>
          </strong>
          <Link className="details-btn" to={`/tools/${tool._id}`}>
            View Details
          </Link>
        </div>
      </div>
    </article>
  )
}

export default ToolCard
