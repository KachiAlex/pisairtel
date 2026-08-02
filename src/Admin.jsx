import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  fetchSolutions, adminLogin, createSolution, updateSolution, deleteSolution,
  changePassword, isLoggedIn, clearToken, getAdminEmail,
  fetchUsers, createUser, deleteUser, uploadThumbnail
} from './api.js'

const ICONS = {
  grid: { label: 'Grid', svg: <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.4" /><rect x="14" y="3" width="7" height="7" rx="1.4" /><rect x="3" y="14" width="7" height="7" rx="1.4" /><rect x="14" y="14" width="7" height="7" rx="1.4" /></svg> },
  school: { label: 'School', svg: <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="18" height="13" rx="1.6" /><path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7" /><line x1="3" y1="12" x2="21" y2="12" /></svg> },
  info: { label: 'Info', svg: <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg> },
}

export default function Admin() {
  const [authed, setAuthed] = useState(isLoggedIn())
  const [tab, setTab] = useState('solutions')
  const [solutions, setSolutions] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showUserModal, setShowUserModal] = useState(false)

  const loadSolutions = () => {
    fetchSolutions().then(setSolutions).catch(() => setError('Failed to load solutions'))
  }

  const loadUsers = () => {
    fetchUsers().then(setUsers).catch(() => setError('Failed to load users'))
  }

  useEffect(() => {
    if (authed) {
      loadSolutions()
      loadUsers()
    }
  }, [authed])

  if (!authed) {
    return <LoginScreen onSuccess={() => setAuthed(true)} />
  }

  const handleLogout = () => {
    clearToken()
    setAuthed(false)
  }

  const handleSave = async (data) => {
    setError('')
    try {
      if (editing && editing.id) {
        await updateSolution(editing.id, data)
      } else {
        await createSolution(data)
      }
      setEditing(null)
      loadSolutions()
    } catch (e) {
      setError(e.message)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this solution?')) return
    setError('')
    try {
      await deleteSolution(id)
      loadSolutions()
    } catch (e) {
      setError(e.message)
    }
  }

  const handleDeleteUser = async (id) => {
    if (!confirm('Delete this user account?')) return
    setError('')
    try {
      await deleteUser(id)
      loadUsers()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="wrap admin-header-inner">
          <div className="logo"><span className="pi">π</span>&nbsp;sairtel <span className="admin-badge">Admin</span></div>
          <div className="admin-actions">
            <button className="btn btn-ghost" onClick={() => setShowPasswordModal(true)}>Change password</button>
            <Link to="/" className="btn btn-ghost">View site</Link>
            <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>

      <div className="wrap">
        <div className="admin-tabs">
          <button className={`admin-tab ${tab === 'solutions' ? 'active' : ''}`} onClick={() => setTab('solutions')}>Solutions</button>
          <button className={`admin-tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>Users</button>
        </div>

        {error && <div className="admin-error">{error}</div>}

        {tab === 'solutions' && (
          <>
            <div className="admin-bar">
              <h1>Solutions Directory</h1>
              <button className="btn btn-solid" onClick={() => setEditing({})}>+ Add solution</button>
            </div>

            <div className="admin-list">
              {solutions.map((s) => (
                <div className="admin-card" key={s.id}>
                  <div className="admin-card-icon">{ICONS[s.icon]?.svg || ICONS.info.svg}</div>
                  <div className="admin-card-info">
                    <div className="admin-card-name">
                      {s.name}
                      <span className={`admin-status admin-status-${s.status}`}>{s.status}</span>
                    </div>
                    <div className="admin-card-desc">{s.description}</div>
                    {s.url && s.url !== '#' && <div className="admin-card-url">{s.url}</div>}
                  </div>
                  <div className="admin-card-actions">
                    <button className="btn btn-ghost" onClick={() => setEditing(s)}>Edit</button>
                    <button className="btn btn-ghost admin-delete" onClick={() => handleDelete(s.id)}>Delete</button>
                  </div>
                </div>
              ))}
              {solutions.length === 0 && <div className="admin-empty">No solutions yet. Click \"Add solution\" to create one.</div>}
            </div>
          </>
        )}

        {tab === 'users' && (
          <>
            <div className="admin-bar">
              <h1>User Accounts</h1>
              <button className="btn btn-solid" onClick={() => setShowUserModal(true)}>+ Add user</button>
            </div>

            <div className="admin-list">
              {users.map((u) => (
                <div className="admin-card" key={u.id}>
                  <div className="admin-card-icon" style={{ borderRadius: '50%' }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></svg>
                  </div>
                  <div className="admin-card-info">
                    <div className="admin-card-name">
                      {u.name || u.email}
                    </div>
                    <div className="admin-card-desc">{u.email}</div>
                  </div>
                  <div className="admin-card-actions">
                    <button className="btn btn-ghost admin-delete" onClick={() => handleDeleteUser(u.id)}>Delete</button>
                  </div>
                </div>
              ))}
              {users.length === 0 && <div className="admin-empty">No users yet. Click \"Add user\" to create one.</div>}
            </div>
          </>
        )}
      </div>

      {editing && (
        <SolutionModal
          solution={editing}
          icons={ICONS}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}

      {showPasswordModal && (
        <PasswordModal onClose={() => setShowPasswordModal(false)} />
      )}

      {showUserModal && (
        <UserModal
          onSave={async (data) => {
            setError('')
            try {
              await createUser(data.email, data.password, data.name)
              setShowUserModal(false)
              loadUsers()
            } catch (e) {
              setError(e.message)
            }
          }}
          onClose={() => setShowUserModal(false)}
        />
      )}
    </div>
  )
}

/* ---------- login ---------- */

function LoginScreen({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await adminLogin(email, password)
      onSuccess()
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="logo" style={{ justifyContent: 'center', marginBottom: 28 }}>
          <span className="pi">π</span>&nbsp;sairtel
        </div>
        <h1 className="admin-login-title">Admin Portal</h1>
        <p className="admin-login-sub">Sign in to manage solutions.</p>
        <form onSubmit={handleSubmit}>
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

/* ---------- modal ---------- */

function SolutionModal({ solution, icons, onSave, onClose }) {
  const [name, setName] = useState(solution.name || '')
  const [description, setDescription] = useState(solution.description || '')
  const [status, setStatus] = useState(solution.status || 'live')
  const [url, setUrl] = useState(solution.url || '')
  const [icon, setIcon] = useState(solution.icon || 'grid')
  const [thumbnail, setThumbnail] = useState(solution.thumbnail || '')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setUploadError('')
    try {
      const result = await uploadThumbnail(file)
      setThumbnail(result.url)
    } catch (err) {
      setUploadError(err.message)
    }
    setUploading(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({ name, description, status, url, icon, thumbnail })
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <h2>{solution.id ? 'Edit solution' : 'Add solution'}</h2>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="admin-field">
            <span>Name</span>
            <input className="admin-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Pisairtel ERP" required />
          </label>
          <label className="admin-field">
            <span>Description</span>
            <textarea className="admin-input admin-textarea" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this solution do?" required />
          </label>
          <label className="admin-field">
            <span>Status</span>
            <select className="admin-input" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="live">Live</option>
              <option value="soon">Coming soon</option>
            </select>
          </label>
          <label className="admin-field">
            <span>URL (leave empty if not live)</span>
            <input className="admin-input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://erp.pisairtel.com" />
          </label>
          <label className="admin-field">
            <span>Thumbnail image</span>
            <div className="admin-upload-area">
              {thumbnail && (
                <div className="admin-upload-preview">
                  <img src={thumbnail} alt="Thumbnail preview" />
                </div>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                disabled={uploading}
                className="admin-file-input"
              />
              {uploading && <div className="admin-upload-status">Uploading...</div>}
              {uploadError && <div className="admin-error">{uploadError}</div>}
              {thumbnail && !uploading && (
                <button type="button" className="btn btn-ghost admin-upload-remove" onClick={() => setThumbnail('')}>Remove image</button>
              )}
            </div>
          </label>
          <label className="admin-field">
            <span>Icon</span>
            <div className="admin-icon-picker">
              {Object.entries(icons).map(([key, val]) => (
                <button
                  type="button"
                  key={key}
                  className={`admin-icon-option ${icon === key ? 'selected' : ''}`}
                  onClick={() => setIcon(key)}
                >
                  {val.svg}
                  <span>{val.label}</span>
                </button>
              ))}
            </div>
          </label>
          <div className="admin-modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-solid">{solution.id ? 'Save changes' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ---------- change password modal ---------- */

function PasswordModal({ onClose }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match')
      return
    }

    setLoading(true)
    try {
      await changePassword(currentPassword, newPassword)
      setSuccess('Password changed successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(onClose, 1500)
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <h2>Change password</h2>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="admin-field">
            <span>Current password</span>
            <input type="password" className="admin-input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required autoFocus />
          </label>
          <label className="admin-field">
            <span>New password</span>
            <input type="password" className="admin-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          </label>
          <label className="admin-field">
            <span>Confirm new password</span>
            <input type="password" className="admin-input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
          </label>
          {error && <div className="admin-error">{error}</div>}
          {success && <div className="admin-success">{success}</div>}
          <div className="admin-modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-solid" disabled={loading}>{loading ? 'Saving...' : 'Change password'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}

/* ---------- user modal ---------- */

function UserModal({ onSave, onClose }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    onSave({ name, email, password })
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <h2>Add user</h2>
          <button className="admin-modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="admin-field">
            <span>Name</span>
            <input className="admin-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
          </label>
          <label className="admin-field">
            <span>Email</span>
            <input type="email" className="admin-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="user@pisairtel.com" required />
          </label>
          <label className="admin-field">
            <span>Password</span>
            <input type="password" className="admin-input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" required />
          </label>
          {error && <div className="admin-error">{error}</div>}
          <div className="admin-modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-solid">Create user</button>
          </div>
        </form>
      </div>
    </div>
  )
}
