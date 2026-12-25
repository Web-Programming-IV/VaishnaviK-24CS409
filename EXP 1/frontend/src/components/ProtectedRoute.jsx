import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, checkingAuth } = useAuth()
  const location = useLocation()

  if (checkingAuth) {
    return (
      <main className="section page-container">
        <div className="state-box">Verifying JWT session...</div>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ authMessage: `Please log in to access ${location.pathname}.` }}
      />
    )
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallback = user?.role === 'Seller' ? '/seller/dashboard' : '/buyer/dashboard'
    return <Navigate to={fallback} replace />
  }

  return children
}

export default ProtectedRoute
