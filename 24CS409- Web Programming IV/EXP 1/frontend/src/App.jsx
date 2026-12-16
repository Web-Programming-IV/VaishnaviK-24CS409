import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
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

function Layout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  )
}

function App() {
  return (
    <AuthProvider>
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
    </AuthProvider>
  )
}

export default App
