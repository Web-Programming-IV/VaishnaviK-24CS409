import { useState } from 'react'
import { Link } from 'react-router-dom'

function Register() {
  const [role, setRole] = useState('Buyer')
  const [form, setForm] = useState({ fullName: '', email: '', location: '', password: '', confirmPassword: '' })
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    if (!form.fullName || !form.email || !form.location || !form.password || !form.confirmPassword) {
      setIsError(true); setMessage('Please fill in every field.'); return
    }
    if (form.password.length < 6) {
      setIsError(true); setMessage('Password must be at least 6 characters.'); return
    }
    if (form.password !== form.confirmPassword) {
      setIsError(true); setMessage('Passwords do not match.'); return
    }
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: form.fullName, email: form.email, location: form.location, password: form.password, role }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setIsError(false)
      setMessage('Registration successful! You can now log in.')
      setForm({ fullName: '', email: '', location: '', password: '', confirmPassword: '' })
    } catch (error) {
      setIsError(true)
      setMessage(error.message || 'Unable to connect to the server.')
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card register-card">
        <Link className="auth-brand" to="/"><span>⚙</span> GearShare</Link>
        <h1>Create account</h1><p className="auth-subtitle">Join the tool sharing community</p>
        <div className="role-tabs">
          {['Buyer', 'Seller'].map((item) => <button type="button" className={role === item ? 'active' : ''} onClick={() => setRole(item)} key={item}>{item}</button>)}
        </div>
        <form onSubmit={submit}>
          <label>Full Name<input name="fullName" value={form.fullName} onChange={update} placeholder="Your full name" /></label>
          <label>Email Address<input type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" /></label>
          <label>Location<input name="location" value={form.location} onChange={update} placeholder="City, State" /></label>
          <div className="password-row">
            <label>Password<input type="password" name="password" value={form.password} onChange={update} placeholder="Minimum 6 characters" /></label>
            <label>Confirm Password<input type="password" name="confirmPassword" value={form.confirmPassword} onChange={update} placeholder="Re-enter password" /></label>
          </div>
          {message && <div className={`form-message ${isError ? 'error' : 'success'}`}>{message}</div>}
          <button className="auth-submit" type="submit">Register as {role}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      </section>
    </main>
  )
}

export default Register
