import { useState } from 'react'
import { Link } from 'react-router-dom'

function Login() {
  const [role, setRole] = useState('Buyer')
  const [form, setForm] = useState({ email: '', password: '' })
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    if (!form.email || !form.password) {
      setIsError(true); setMessage('Please enter your email and password.'); return
    }
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, role }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      setIsError(false)
      setMessage(`Welcome back, ${data.user.fullName}!`)
    } catch (error) {
      setIsError(true)
      setMessage(error.message || 'Unable to connect to the server.')
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="auth-brand" to="/"><span>⚙</span> GearShare</Link>
        <h1>Welcome back</h1><p className="auth-subtitle">Sign in to continue to GearShare</p>
        <div className="role-tabs">
          {['Buyer', 'Seller'].map((item) => <button type="button" className={role === item ? 'active' : ''} onClick={() => setRole(item)} key={item}>{item}</button>)}
        </div>
        <form onSubmit={submit}>
          <label>Email Address<input type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={update} placeholder="Enter your password" /></label>
          {message && <div className={`form-message ${isError ? 'error' : 'success'}`}>{message}</div>}
          <button className="auth-submit" type="submit">Login as {role}</button>
        </form>
        <p className="auth-switch">New to GearShare? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  )
}

export default Login
