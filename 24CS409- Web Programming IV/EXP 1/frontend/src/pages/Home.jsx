import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../services/api'

const categories = [
  ['Power Tools', '⚡', 'Drills, grinders and saws'],
  ['Gardening', '🌿', 'Mowers and garden equipment'],
  ['Construction', '🏗️', 'Machines and heavy tools'],
  ['Cleaning', '🧹', 'Professional cleaning tools'],
  ['Home Appliances', '🏠', 'Useful household equipment'],
]

const fallbackProducts = [
  {
    _id: 'sample-drill',
    name: 'Electric Drill',
    rentalPrice: 250,
    location: 'Coimbatore',
    availability: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80',
    category: 'Power Tools',
  },
  {
    _id: 'sample-mower',
    name: 'Lawn Mower',
    rentalPrice: 450,
    location: 'Chennai',
    availability: 'Available',
    imageUrl: 'https://gogogarden.dk/images/blog/hvornaar-maa-man-slaa-graes-alt-om-regler-og-hensyn-til-din-graesplaene-og-naboerne-wide.png',
    category: 'Gardening',
  },
  {
    _id: 'sample-saw',
    name: 'Power Saw',
    rentalPrice: 350,
    location: 'Tiruppur',
    availability: 'Available',
    imageUrl: 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=700&q=80',
    category: 'Power Tools',
  },
  {
    _id: 'sample-cleaner',
    name: 'Cleaning Machine',
    rentalPrice: 300,
    location: 'Erode',
    availability: 'Limited',
    imageUrl: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=700&q=80',
    category: 'Cleaning',
  },
]

const faqs = [
  ['How do I rent a tool?', 'Search for a tool, view its details and submit a rental booking request to confirm availability and dates.'],
  ['Can I rent tools near me?', 'Yes. Use the location filter on Explore Tools to find equipment available in your city.'],
  ['How can I list my tools?', 'Create a Seller account, log in to your Seller Dashboard, and publish your tool listings with daily pricing.'],
]

function Home() {
  const navigate = useNavigate()
  const [openFaq, setOpenFaq] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLocation, setSelectedLocation] = useState('All')
  const [featuredTools, setFeaturedTools] = useState(fallbackProducts)
  const [backendStatus, setBackendStatus] = useState({
    loading: true,
    ok: false,
    message: 'Connecting to GearShare backend...',
    database: '',
  })

  useEffect(() => {
    let active = true
    apiRequest('/api/health')
      .then((data) => {
        if (active) {
          setBackendStatus({
            loading: false,
            ok: true,
            message: data.status || data.message,
            database: data.database || 'Connected',
          })
        }
      })
      .catch(() => {
        if (active) {
          setBackendStatus({
            loading: false,
            ok: false,
            message: 'Backend server unavailable (start Express server on port 5000)',
            database: 'Unavailable',
          })
        }
      })

    apiRequest('/api/tools')
      .then((res) => {
        if (active && Array.isArray(res.data) && res.data.length > 0) {
          setFeaturedTools(res.data.slice(0, 4))
        }
      })
      .catch(() => {
        // Keep fallback sample cards if backend is offline
      })

    return () => {
      active = false
    }
  }, [])

  const handleSearch = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (searchQuery.trim()) params.set('search', searchQuery.trim())
    if (selectedLocation !== 'All') params.set('location', selectedLocation)
    navigate(`/tools${params.toString() ? `?${params.toString()}` : ''}`)
  }

  return (
    <main>
      <section className="hero-section" id="home">
        <div className="hero-content">
          <span className="eyebrow">Local tools. Big possibilities.</span>
          <h1>Rent the Tools You Need, <em>When You Need Them.</em></h1>
          <p>Access quality tools from people near you and complete every project without the high cost of ownership.</p>
          <form className="search-bar" onSubmit={handleSearch}>
            <span>⌕</span>
            <input
              aria-label="Search tools"
              placeholder="Search for drills, mowers, saws..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <select
              aria-label="Location"
              value={selectedLocation}
              onChange={(event) => setSelectedLocation(event.target.value)}
            >
              <option value="All">All Locations</option>
              <option value="Coimbatore">Coimbatore</option>
              <option value="Chennai">Chennai</option>
              <option value="Tiruppur">Tiruppur</option>
              <option value="Erode">Erode</option>
            </select>
            <button type="submit">Explore Tools</button>
          </form>

          <div className={`backend-status ${backendStatus.ok ? 'online' : 'offline'}`} role="status">
            <span className="status-dot" />
            <span>
              <strong>Backend API:</strong> {backendStatus.message}
              {backendStatus.database ? ` · MongoDB: ${backendStatus.database}` : ''}
            </span>
          </div>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="section-heading">
          <div><span className="eyebrow">Browse by category</span><h2>Popular Categories</h2></div>
          <Link to="/tools">View all tools →</Link>
        </div>
        <div className="category-grid">
          {categories.map(([name, icon, text]) => (
            <article
              className="category-card"
              key={name}
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/tools?category=${encodeURIComponent(name)}`)}
            >
              <span className="category-icon">{icon}</span>
              <h3>{name}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="featured">
        <div className="section-heading">
          <div><span className="eyebrow">Handpicked for you</span><h2>Featured Tools</h2></div>
          <Link to="/tools">Explore more →</Link>
        </div>

        <div className="tool-grid">
          {featuredTools.map((tool) => (
            <article className="tool-card" key={tool._id}>
              <div className="tool-image">
                <img src={tool.imageUrl} alt={tool.name} />
                <span>{tool.availability || 'Available'}</span>
              </div>
              <div className="tool-info">
                <h3>{tool.name}</h3>
                <p className="location">📍 {tool.location}</p>
                <div className="price-row">
                  <strong>₹{tool.rentalPrice}<small>/ day</small></strong>
                  {String(tool._id).startsWith('sample-') ? (
                    <Link className="details-btn" to="/tools">View Details</Link>
                  ) : (
                    <Link className="details-btn" to={`/tools/${tool._id}`}>View Details</Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section how-section">
        <span className="eyebrow">Simple and convenient</span><h2>How It Works</h2>
        <div className="steps">
          <article><span>1</span><h3>Explore Tools</h3><p>Search nearby tools by category, location or name.</p></article>
          <article><span>2</span><h3>Select Your Tool</h3><p>Compare features, price and availability.</p></article>
          <article><span>3</span><h3>Connect and Rent</h3><p>Submit a booking request and track status live.</p></article>
        </div>
      </section>

      <section className="section benefits" id="about">
        <div className="benefits-image" />
        <div className="benefits-copy">
          <span className="eyebrow">Why Choose GearShare</span><h2>Share tools. Save money. Build more.</h2>
          <div className="benefit">✓ <div><strong>Affordable Rental</strong><p>Pay only for the time you need a tool.</p></div></div>
          <div className="benefit">✓ <div><strong>Easy Access</strong><p>Discover quality tools in your local area.</p></div></div>
          <div className="benefit">✓ <div><strong>Local Tool Sharing</strong><p>Make better use of equipment already nearby.</p></div></div>
          <div className="benefit">✓ <div><strong>Convenient Experience</strong><p>Dedicated Buyer and Seller dashboards with JWT security.</p></div></div>
        </div>
      </section>

      <section className="section testimonials">
        <span className="eyebrow">Customer Stories</span><h2>Trusted by Local Makers</h2>
        <div className="testimonial-grid">
          <blockquote><div className="stars">★★★★★</div><p>"GearShare made my home project affordable. I rented a drill for one day."</p><strong>Arun Kumar</strong><small>Coimbatore</small></blockquote>
          <blockquote><div className="stars">★★★★★</div><p>"A convenient platform for renting garden tools only when I need them."</p><strong>Meera Raj</strong><small>Chennai</small></blockquote>
          <blockquote><div className="stars">★★★★★</div><p>"My small contracting work is easier now with tools available nearby."</p><strong>Suriya B.</strong><small>Tiruppur</small></blockquote>
        </div>
      </section>

      <section className="section faq" id="faq">
        <div><span className="eyebrow">Need help?</span><h2>Frequently Asked Questions</h2></div>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <article className={openFaq === index ? 'open' : ''} key={question}>
              <button onClick={() => setOpenFaq(openFaq === index ? -1 : index)}><span>{question}</span><b>{openFaq === index ? '−' : '+'}</b></button>
              {openFaq === index && <p>{answer}</p>}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Home
