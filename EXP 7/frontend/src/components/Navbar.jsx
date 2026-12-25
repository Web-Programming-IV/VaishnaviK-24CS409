import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'

function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <>
      <div className="announcement">
        <span>Rent Smart. Save More. Share Better.</span>
      </div>

      <header className="navbar">
        <Link className="brand" to="/">
          <span className="brand-mark">⚙</span> GearShare
        </Link>

        <nav>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/tools">Explore Tools</NavLink>
          <a href="/#categories">Categories</a>
          <a href="/#about">About Us</a>
          {user?.role === 'Buyer' && <NavLink to="/buyer/dashboard">Buyer Dashboard</NavLink>}
          {user?.role === 'Seller' && <NavLink to="/seller/dashboard">Seller Dashboard</NavLink>}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <NotificationBell />
              <Link className="user-pill" to="/profile">
                {user.fullName} ({user.role})
              </Link>
              <button type="button" className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="login-link" to="/login">Login</Link>
              <Link className="register-link" to="/register">Register</Link>
            </>
          )}
        </div>
      </header>
    </>
  )
}

export default Navbar
