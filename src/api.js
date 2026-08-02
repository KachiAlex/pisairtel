const API_BASE = '/api'

function getToken() {
  return localStorage.getItem('pisairtel_admin_token')
}

export function setToken(token) {
  localStorage.setItem('pisairtel_admin_token', token)
}

export function clearToken() {
  localStorage.removeItem('pisairtel_admin_token')
}

export function isLoggedIn() {
  return !!getToken()
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

/* ---------- public ---------- */

export async function fetchSolutions() {
  return request('/solutions')
}

/* ---------- auth ---------- */

export async function adminLogin(email, password) {
  const data = await request('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  })
  setToken(data.token)
  localStorage.setItem('pisairtel_admin_email', data.email)
  return data
}

/* ---------- admin CRUD ---------- */

export async function createSolution(solution) {
  return request('/admin/solutions', {
    method: 'POST',
    body: JSON.stringify(solution)
  })
}

export async function updateSolution(id, updates) {
  return request(`/admin/solutions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  })
}

export async function deleteSolution(id) {
  return request(`/admin/solutions/${id}`, {
    method: 'DELETE'
  })
}

export async function reorderSolutions(orderedIds) {
  return request('/admin/solutions/reorder', {
    method: 'PUT',
    body: JSON.stringify({ orderedIds })
  })
}

export async function changePassword(currentPassword, newPassword) {
  return request('/admin/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword })
  })
}

export async function sendContactMessage({ name, email, subject, message }) {
  const res = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, subject, message })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Failed to send message')
  return data
}

export function getAdminEmail() {
  return localStorage.getItem('pisairtel_admin_email') || ''
}

export async function uploadThumbnail(file) {
  const formData = new FormData()
  formData.append('thumbnail', file)
  const res = await fetch(`${API_BASE}/admin/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${getToken()}` },
    body: formData
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Failed to upload image')
  return data
}

/* ---------- user auth ---------- */

function getUserToken() {
  return localStorage.getItem('pisairtel_user_token')
}

export function isUserLoggedIn() {
  return !!getUserToken()
}

export function getUserEmail() {
  return localStorage.getItem('pisairtel_user_email') || ''
}

export function clearUserToken() {
  localStorage.removeItem('pisairtel_user_token')
  localStorage.removeItem('pisairtel_user_email')
}

export async function userLogin(email, password) {
  const res = await fetch(`${API_BASE}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Login failed')
  localStorage.setItem('pisairtel_user_token', data.token)
  localStorage.setItem('pisairtel_user_email', data.email)
  return data
}

/* ---------- admin user management ---------- */

export async function fetchUsers() {
  return request('/admin/users')
}

export async function createUser(email, password, name) {
  return request('/admin/users', {
    method: 'POST',
    body: JSON.stringify({ email, password, name })
  })
}

export async function deleteUser(id) {
  return request(`/admin/users/${id}`, {
    method: 'DELETE'
  })
}
