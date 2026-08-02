import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { userLogin, getUserEmail, clearUserToken, isUserLoggedIn } from './api.js'
import { fetchSolutions } from './api.js'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [loggedIn, setLoggedIn] = useState(isUserLoggedIn())
  const [solutions, setSolutions] = useState([])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await userLogin(email, password)
      setLoggedIn(true)
      const data = await fetchSolutions()
      setSolutions(data)
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  const handleLogout = () => {
    clearUserToken()
    setLoggedIn(false)
    setSolutions([])
  }

  if (loggedIn) {
    const liveSolutions = solutions.filter((s) => s.status === 'live')
    return (
      <div className="admin-login-page">
        <div className="admin-login-card" style={{ maxWidth: 560 }}>
          <div className="logo" style={{ justifyContent: 'center', marginBottom: 20 }}>
            <span className="pi">π</span>&nbsp;sairtel
          </div>
          <h1 className="admin-login-title">Welcome back</h1>
          <p className="admin-login-sub">Signed in as {getUserEmail()}</p>

          <div className="user-solution-list">
            {liveSolutions.length === 0 && (
              <div className="admin-empty">No solutions available yet.</div>
            )}
            {liveSolutions.map((s) => {
              const isLink = s.url && s.url !== '#'
              return isLink ? (
                <a className="user-solution-card" href={s.url} key={s.id}>
                  <div className="user-solution-name">{s.name}</div>
                  <div className="user-solution-desc">{s.description}</div>
                  <div className="user-solution-arrow">Open →</div>
                </a>
              ) : (
                <div className="user-solution-card disabled" key={s.id}>
                  <div className="user-solution-name">{s.name}</div>
                  <div className="user-solution-desc">{s.description}</div>
                </div>
              )
            })}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 24, justifyContent: 'center' }}>
            <Link to="/" className="btn btn-ghost">Back to home</Link>
            <button className="btn btn-ghost" onClick={handleLogout}>Sign out</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="logo" style={{ justifyContent: 'center', marginBottom: 28 }}>
          <span className="pi">π</span>&nbsp;sairtel
        </div>
        <h1 className="admin-login-title">Sign in</h1>
        <p className="admin-login-sub">Access your Pisairtel workspace.</p>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            className="admin-input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
            required
          />
          <input
            type="password"
            className="admin-input"
            style={{ marginTop: 12 }}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <div className="admin-error">{error}</div>}
          <button type="submit" className="btn btn-solid admin-login-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <Link to="/" className="admin-login-back">← Back to portal</Link>
      </div>
    </div>
  )
}
