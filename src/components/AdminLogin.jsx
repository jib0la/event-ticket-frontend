import { useState } from 'react'
import api from '../services/api'

function AdminLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    try {
      setLoading(true)

      const response = await api.post('/auth/login', {
        email,
        password,
      })

      const token =
        response.data.data?.token ||
        response.data.data?.accessToken ||
        response.data.token ||
        response.data.accessToken

      if (!token) {
        throw new Error('Login succeeded, but no authentication token was returned.')
      }

      localStorage.setItem('adminToken', token)

      onLoginSuccess()
    } catch (err) {
      console.error('Admin login failed:', err)

      setError(
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please check your details.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-container">
      <form className="admin-login-form" onSubmit={handleLogin}>
        <h1>Admin Login</h1>
        <p>Sign in to access ticket verification.</p>

        {error && <div className="admin-login-error">{error}</div>}

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  )
}

export default AdminLogin