import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FormAlert from '../components/FormAlert'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../services/api'
import { getFriendlyErrorMessage } from '../utils/errorHandler'

function Profile() {
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(user)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/auth/profile')
      .then((res) => {
        if (active) setProfile(res.user)
      })
      .catch((err) => {
        if (active) setError(getFriendlyErrorMessage(err, 'Unable to verify profile'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const dashboardRoute = profile?.role === 'Seller' ? '/seller/dashboard' : '/buyer/dashboard'

  return (
    <main className="section page-container">
      <section className="panel-card" style={{ maxWidth: '760px', margin: 'auto' }}>
        <div className="panel-header">
          <div>
            <span className="eyebrow">Authenticated Profile · JWT Protected</span>
            <h2>{profile?.fullName || 'GearShare Member'}</h2>
          </div>
          <div className="header-cta-group">
            <Link className="primary-btn" to={dashboardRoute}>Open {profile?.role} Dashboard</Link>
            <button type="button" className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>

        {loading && <div className="state-box">Fetching verified profile from Express JWT middleware...</div>}
        <FormAlert type="error" message={error} />

        {!loading && !error && profile && (
          <>
            <div className="form-message success">
              JWT token verified via <code>GET /api/auth/profile</code>.
            </div>
            <dl className="details-meta">
              <div><dt>Full Name</dt><dd>{profile.fullName}</dd></div>
              <div><dt>Role</dt><dd>{profile.role}</dd></div>
              <div><dt>Email</dt><dd>{profile.email}</dd></div>
              <div><dt>Mobile Number</dt><dd>{profile.mobileNumber || 'Not provided'}</dd></div>
              <div><dt>Address</dt><dd>{profile.address || profile.location}</dd></div>
              <div><dt>Active JWT</dt><dd><code>{token.slice(0, 24)}...</code></dd></div>
            </dl>
          </>
        )}
      </section>
    </main>
  )
}

export default Profile
