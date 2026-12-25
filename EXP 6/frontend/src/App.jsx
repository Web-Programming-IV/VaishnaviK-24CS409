import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider, useNotifications } from './context/NotificationContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ExploreTools from './pages/ExploreTools'
import ToolDetails from './pages/ToolDetails'
import RentalBookingForm from './pages/RentalBookingForm'
import BuyerDashboard from './pages/BuyerDashboard'
import SellerDashboard from './pages/SellerDashboard'
import Profile from './pages/Profile'
import './App.css'
import './styles/gearshare-pages.css'

function LiveNotificationToast() {
  const { latestNotification, dismissLatest } = useNotifications()
  if (!latestNotification) return null
  return (
    <div className="live-toast" role="status" aria-live="polite">
      <div className="live-toast-body">
        <strong>{latestNotification.title}</strong>
        <p>{latestNotification.message}</p>
      </div>
      <button type="button" className="live-toast-close" onClick={dismissLatest} aria-label="Dismiss notification">
        ×
      </button>
    </div>
  )
}

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <LiveNotificationToast />
      {children}
      <Footer />
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/tools" element={<Layout><ExploreTools /></Layout>} />
          <Route path="/tools/:id" element={<Layout><ToolDetails /></Layout>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/book"
            element={
              <Layout>
                <ProtectedRoute allowedRoles={['Buyer']}>
                  <RentalBookingForm />
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/book/:toolId"
            element={
              <Layout>
                <ProtectedRoute allowedRoles={['Buyer']}>
                  <RentalBookingForm />
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/buyer/dashboard"
            element={
              <Layout>
                <ProtectedRoute allowedRoles={['Buyer']}>
                  <BuyerDashboard />
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/seller/dashboard"
            element={
              <Layout>
                <ProtectedRoute allowedRoles={['Seller']}>
                  <SellerDashboard />
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/profile"
            element={
              <Layout>
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              </Layout>
            }
          />
        </Routes>
      </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  )
}

export default App
