import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FieldError from '../components/FieldError'
import FormAlert from '../components/FormAlert'
import { useAuth } from '../context/AuthContext'
import { apiRequest } from '../services/api'
import { getFriendlyErrorMessage } from '../utils/errorHandler'
import { validateRegistration } from '../utils/validation'

const INITIAL_FORM = {
  fullName: '',
  email: '',
  mobileNumber: '',
  address: '',
  password: '',
  confirmPassword: '',
  role: 'Buyer',
}

function Register() {
  const { saveSession } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const update = (event) => {
    const updated = { ...form, [event.target.name]: event.target.value }
    setForm(updated)
    setMessage('')
    if (Object.keys(fieldErrors).length > 0) {
      setFieldErrors(validateRegistration(updated))
    }
  }

  const selectRole = (roleValue) => {
    const updated = { ...form, role: roleValue }
    setForm(updated)
    if (Object.keys(fieldErrors).length > 0) {
      setFieldErrors(validateRegistration(updated))
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    setIsError(false)

    const errors = validateRegistration(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      const data = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          location: form.address,
        }),
      })
      saveSession(data.token, data.user)
      setIsError(false)
      setMessage(`Registration successful! Redirecting to your ${data.user.role} dashboard...`)

      const target = data.user.role === 'Seller' ? '/seller/dashboard' : '/buyer/dashboard'
      setTimeout(() => navigate(target), 700)
    } catch (error) {
      setIsError(true)
      setMessage(getFriendlyErrorMessage(error, 'Registration failed.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card register-card">
        <Link className="auth-brand" to="/"><span>⚙</span> GearShare</Link>
        <h1>Create account</h1>
        <p className="auth-subtitle">Join the tool sharing community</p>

        <div className="role-tabs">
          {['Buyer', 'Seller'].map((item) => (
            <button type="button" className={form.role === item ? 'active' : ''} onClick={() => selectRole(item)} key={item}>
              {item}
            </button>
          ))}
        </div>
        <FieldError message={fieldErrors.role} />

        <form onSubmit={submit} noValidate>
          <label>
            Full Name
            <input
              name="fullName"
              className={fieldErrors.fullName ? 'input-invalid' : ''}
              value={form.fullName}
              onChange={update}
              placeholder="Your full name (min 3 characters)"
            />
            <FieldError message={fieldErrors.fullName} />
          </label>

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

          <div className="password-row">
            <label>
              Mobile Number
              <input
                name="mobileNumber"
                className={fieldErrors.mobileNumber ? 'input-invalid' : ''}
                value={form.mobileNumber}
                onChange={update}
                placeholder="10-digit mobile number"
              />
              <FieldError message={fieldErrors.mobileNumber} />
            </label>

            <label>
              Address / City
              <input
                name="address"
                className={fieldErrors.address ? 'input-invalid' : ''}
                value={form.address}
                onChange={update}
                placeholder="e.g. RS Puram, Coimbatore"
              />
              <FieldError message={fieldErrors.address} />
            </label>
          </div>

          <div className="password-row">
            <label>
              Password
              <input
                type="password"
                name="password"
                className={fieldErrors.password ? 'input-invalid' : ''}
                value={form.password}
                onChange={update}
                placeholder="Minimum 8 characters"
              />
              <FieldError message={fieldErrors.password} />
            </label>

            <label>
              Confirm Password
              <input
                type="password"
                name="confirmPassword"
                className={fieldErrors.confirmPassword ? 'input-invalid' : ''}
                value={form.confirmPassword}
                onChange={update}
                placeholder="Re-enter password"
              />
              <FieldError message={fieldErrors.confirmPassword} />
            </label>
          </div>

          <FormAlert type={isError ? 'error' : 'success'} message={message} />

          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Creating Account...' : `Register as ${form.role}`}
          </button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      </section>
    </main>
  )
}

export default Register
