import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import FieldError from '../components/FieldError'
import FormAlert from '../components/FormAlert'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../services/api'
import { getFriendlyErrorMessage } from '../utils/errorHandler'
import { validateLogin } from '../utils/validation'

function Login() {
  const { saveSession } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectNotice = location.state?.authMessage || ''

  const [role, setRole] = useState('Buyer')
  const [form, setForm] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState(redirectNotice)
  const [isError, setIsError] = useState(Boolean(redirectNotice))

  const update = (event) => {
    const updated = { ...form, [event.target.name]: event.target.value }
    setForm(updated)
    setMessage('')
    if (Object.keys(fieldErrors).length > 0) {
      setFieldErrors(validateLogin(updated))
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    setIsError(false)

    const errors = validateLogin(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      saveSession(data.token, data.user)
      setIsError(false)
      setMessage(`Welcome back, ${data.user.fullName}! Redirecting to your ${data.user.role} dashboard...`)

      const target = data.user.role === 'Seller' ? '/seller/dashboard' : '/buyer/dashboard'
      setTimeout(() => navigate(target), 600)
    } catch (error) {
      setIsError(true)
      setMessage(getFriendlyErrorMessage(error, 'Invalid email or password.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="auth-brand" to="/"><span>⚙</span> GearShare</Link>
        <h1>Welcome back</h1>
        <p className="auth-subtitle">Sign in to continue to GearShare</p>

        <div className="role-tabs">
          {['Buyer', 'Seller'].map((item) => (
            <button type="button" className={role === item ? 'active' : ''} onClick={() => setRole(item)} key={item}>
              {item}
            </button>
          ))}
        </div>

        <form onSubmit={submit} noValidate>
          <label>
            Email Address
            <input
              type="email"
              name="email"
              className={fieldErrors.email ? 'input-invalid' : ''}
              value={form.email}
              onChange={update}
              placeholder="you@example.com"
            />
            <FieldError message={fieldErrors.email} />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              className={fieldErrors.password ? 'input-invalid' : ''}
              value={form.password}
              onChange={update}
              placeholder="Enter your password"
            />
            <FieldError message={fieldErrors.password} />
          </label>

          <FormAlert type={isError ? 'error' : 'success'} message={message} />

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Signing In...' : `Login as ${role}`}
          </button>
        </form>

        <p className="auth-switch">New to GearShare? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  )
}

export default Login
