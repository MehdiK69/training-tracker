import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

function Register() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const response = await api.post('auth/register/', { username, password })
      localStorage.setItem('token', response.data.token)
      navigate('/sessions')
    } catch (err) {
      const data = err.response?.data
      setError(
        data?.username?.[0] || data?.password?.[0] || 'Could not create the account'
      )
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <div className="auth-brand">TRAINING<span>TRACKER</span></div>
        <form onSubmit={handleSubmit}>
          <h1>Register</h1>
          {error && <p className="error">{error}</p>}
          <label className="field">
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>
          <label className="field">
            Password
            <input
              type="password"
              placeholder="8 characters min"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="btn-primary btn-block">Create account</button>
        </form>
        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
