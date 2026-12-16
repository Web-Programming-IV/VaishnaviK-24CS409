import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ToolCard from '../components/ToolCard'
import FormAlert from '../components/FormAlert'
import { apiRequest } from '../services/api'
import { getFriendlyErrorMessage } from '../utils/errorHandler'

const CATEGORIES = [
  'All',
  'Power Tools',
  'Gardening',
  'Construction',
  'Cleaning',
  'Home Appliances',
]

function ExploreTools() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') || 'All')
  const [category, setCategory] = useState(searchParams.get('category') || 'All')
  const [availability, setAvailability] = useState('All')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortOrder, setSortOrder] = useState('latest')
  const [tools, setTools] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadTools = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      if (search.trim()) params.set('search', search.trim())
      if (locationFilter !== 'All') params.set('location', locationFilter)
      if (category !== 'All') params.set('category', category)
      if (availability !== 'All') params.set('availability', availability)
      if (maxPrice && Number(maxPrice) > 0) params.set('maxPrice', maxPrice)
      if (sortOrder !== 'latest') params.set('sort', sortOrder)

      const result = await apiRequest(`/api/tools?${params.toString()}`)
      setTools(result.data || [])
    } catch (err) {
      setError(getFriendlyErrorMessage(err, 'Failed to load tools from the server.'))
    } finally {
      setLoading(false)
    }
  }, [search, locationFilter, category, availability, maxPrice, sortOrder])

  useEffect(() => {
    loadTools()
  }, [loadTools])

  const handleCategorySelect = (selected) => {
    setCategory(selected)
    const next = new URLSearchParams(searchParams)
    if (selected === 'All') next.delete('category')
    else next.set('category', selected)
    setSearchParams(next)
  }

  const resetFilters = () => {
    setSearch('')
    setLocationFilter('All')
    setCategory('All')
    setAvailability('All')
    setMaxPrice('')
    setSortOrder('latest')
    setSearchParams({})
  }

  return (
    <main className="section page-container">
      <div className="section-heading">
        <div>
          <span className="eyebrow">GearShare Marketplace</span>
          <h2>Explore Available Tools</h2>
        </div>
        <span className="count-chip">{tools.length} tool(s) found</span>
      </div>

      <div className="explore-filters">
        <input
          type="text"
          aria-label="Search tools by name or location"
          placeholder="Search by tool name or city (e.g., Drill, Coimbatore)..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select aria-label="Filter by location" value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)}>
          <option value="All">All Locations</option>
          <option value="Coimbatore">Coimbatore</option>
          <option value="Chennai">Chennai</option>
          <option value="Tiruppur">Tiruppur</option>
          <option value="Erode">Erode</option>
          <option value="Madurai">Madurai</option>
        </select>
        <select aria-label="Filter by availability" value={availability} onChange={(event) => setAvailability(event.target.value)}>
          <option value="All">Any Availability</option>
          <option value="Available">Available</option>
          <option value="Limited">Limited</option>
          <option value="Unavailable">Unavailable</option>
        </select>
        <input
          type="number"
          min="1"
          aria-label="Maximum rental price per day"
          placeholder="Max ₹/day"
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
        />
        <select aria-label="Sort by rental price" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
          <option value="latest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      <div className="category-pills" role="tablist" aria-label="Tool categories">
        {CATEGORIES.map((item) => (
          <button
            type="button"
            key={item}
            className={category === item ? 'pill active' : 'pill'}
            onClick={() => handleCategorySelect(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {loading && <div className="state-box">Loading tools from MongoDB...</div>}

      {!loading && error && (
        <div>
          <FormAlert type="error" message={error} />
          <button type="button" className="retry-btn" onClick={loadTools}>Retry</button>
        </div>
      )}

      {!loading && !error && tools.length === 0 && (
        <div className="state-box">
          No tools matched your search filters.{' '}
          <button type="button" className="text-link-btn" onClick={resetFilters}>
            Clear all filters
          </button>
        </div>
      )}

      {!loading && !error && tools.length > 0 && (
        <div className="tool-grid">
          {tools.map((tool) => (
            <ToolCard key={tool._id} tool={tool} />
          ))}
        </div>
      )}
    </main>
  )
}

export default ExploreTools
