import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join, extname } from 'path'
import { randomUUID, randomBytes } from 'crypto'
import multer from 'multer'

const __dirname = dirname(fileURLToPath(import.meta.url))

// load .env manually (no dotenv dependency needed)
const envPath = join(__dirname, '..', '.env')
if (existsSync(envPath)) {
  readFileSync(envPath, 'utf-8').split('\n').forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) return
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim()
    if (!process.env[key]) process.env[key] = val
  })
}

const DATA_FILE = join(__dirname, 'data', 'solutions.json')
const ADMIN_FILE = join(__dirname, 'data', 'admin.json')
const USERS_FILE = join(__dirname, 'data', 'users.json')
const JWT_SECRET = process.env.JWT_SECRET || 'rKwvtj13EhoMZd2ypfGYUaCNzWmcxHk4Fu59iVROsl7BgQnILbDXq6ST0APeJ8'
const PORT = process.env.PORT || 3001

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID
const R2_BUCKET = process.env.R2_BUCKET || 'pisairtel'
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || 'https://pub-0445866a710a4e4289b98ffbb4abd14e.r2.dev'

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
})

const app = express()
app.use(cors())
app.use(express.json())

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (allowed.includes(file.mimetype)) cb(null, true)
    else cb(new Error('Only JPG, PNG, WebP, and GIF images are allowed'))
  }
})

/* ---------- helpers ---------- */

function readSolutions() {
  try {
    return JSON.parse(readFileSync(DATA_FILE, 'utf-8'))
  } catch {
    return []
  }
}

function writeSolutions(data) {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2))
}

function readAdmins() {
  try {
    return JSON.parse(readFileSync(ADMIN_FILE, 'utf-8'))
  } catch {
    return []
  }
}

function writeAdmins(data) {
  writeFileSync(ADMIN_FILE, JSON.stringify(data, null, 2))
}

function readUsers() {
  try {
    return JSON.parse(readFileSync(USERS_FILE, 'utf-8'))
  } catch {
    return []
  }
}

function writeUsers(data) {
  writeFileSync(USERS_FILE, JSON.stringify(data, null, 2))
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }
  const token = header.slice(7)
  try {
    req.admin = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

/* ---------- public routes ---------- */

app.get('/api/solutions', (req, res) => {
  const solutions = readSolutions()
  const sorted = [...solutions].sort((a, b) => a.order - b.order)
  res.json(sorted)
})

/* ---------- auth routes ---------- */

app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  const admins = readAdmins()
  const admin = admins.find((a) => a.email.toLowerCase() === email.trim().toLowerCase())
  if (!admin) return res.status(401).json({ error: 'Invalid email or password' })

  const valid = await bcrypt.compare(password, admin.password_hash)
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' })

  const token = jwt.sign({ role: 'admin', email: admin.email }, JWT_SECRET, { expiresIn: '24h' })
  res.json({ token, email: admin.email })
})

/* ---------- change password ---------- */

app.post('/api/admin/change-password', authMiddleware, async (req, res) => {
  const { currentPassword, newPassword } = req.body
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new password required' })
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters' })
  }
  const admins = readAdmins()
  const email = req.admin.email
  const idx = admins.findIndex((a) => a.email.toLowerCase() === email.toLowerCase())
  if (idx === -1) return res.status(404).json({ error: 'Admin account not found' })

  const valid = await bcrypt.compare(currentPassword, admins[idx].password_hash)
  if (!valid) return res.status(401).json({ error: 'Current password is incorrect' })

  admins[idx].password_hash = bcrypt.hashSync(newPassword, 10)
  writeAdmins(admins)
  res.json({ success: true })
})

/* ---------- upload thumbnail to R2 ---------- */

app.post('/api/admin/upload', authMiddleware, upload.single('thumbnail'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })

  const ext = extname(req.file.originalname)
  const key = 'thumbnails/thumb_' + randomBytes(8).toString('hex') + ext

  try {
    await s3.send(new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    }))

    const publicUrl = `${R2_PUBLIC_URL}/${key}`
    res.json({ url: publicUrl })
  } catch (err) {
    console.error('R2 upload error:', err.message)
    res.status(500).json({ error: 'Failed to upload image to storage' })
  }
})

/* ---------- protected routes ---------- */

app.post('/api/admin/solutions', authMiddleware, (req, res) => {
  const { name, description, status, url, icon, thumbnail } = req.body
  if (!name || !description || !status) {
    return res.status(400).json({ error: 'name, description, and status are required' })
  }
  const solutions = readSolutions()
  const newSolution = {
    id: randomUUID(),
    name,
    description,
    status,
    url: url || '',
    icon: icon || 'info',
    thumbnail: thumbnail || '',
    order: solutions.length
  }
  solutions.push(newSolution)
  writeSolutions(solutions)
  res.status(201).json(newSolution)
})

app.put('/api/admin/solutions/:id', authMiddleware, (req, res) => {
  const { id } = req.params
  const { name, description, status, url, icon, thumbnail, order } = req.body
  const solutions = readSolutions()
  const idx = solutions.findIndex((s) => s.id === id)
  if (idx === -1) return res.status(404).json({ error: 'Solution not found' })

  solutions[idx] = {
    ...solutions[idx],
    ...(name !== undefined && { name }),
    ...(description !== undefined && { description }),
    ...(status !== undefined && { status }),
    ...(url !== undefined && { url }),
    ...(icon !== undefined && { icon }),
    ...(thumbnail !== undefined && { thumbnail }),
    ...(order !== undefined && { order })
  }
  writeSolutions(solutions)
  res.json(solutions[idx])
})

app.delete('/api/admin/solutions/:id', authMiddleware, (req, res) => {
  const { id } = req.params
  const solutions = readSolutions()
  const filtered = solutions.filter((s) => s.id !== id)
  if (filtered.length === solutions.length) {
    return res.status(404).json({ error: 'Solution not found' })
  }
  writeSolutions(filtered)
  res.json({ success: true })
})

app.put('/api/admin/solutions/reorder', authMiddleware, (req, res) => {
  const { orderedIds } = req.body
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds array required' })
  }
  const solutions = readSolutions()
  const reordered = orderedIds
    .map((id, i) => {
      const sol = solutions.find((s) => s.id === id)
      if (sol) return { ...sol, order: i }
      return null
    })
    .filter(Boolean)
  writeSolutions(reordered)
  res.json(reordered)
})

/* ---------- user login ---------- */

app.post('/api/users/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

  const users = readUsers()
  const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (!user) return res.status(401).json({ error: 'Invalid email or password' })

  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' })

  const token = jwt.sign({ role: 'user', email: user.email }, JWT_SECRET, { expiresIn: '24h' })
  res.json({ token, email: user.email })
})

/* ---------- admin user management ---------- */

app.get('/api/admin/users', authMiddleware, (req, res) => {
  const users = readUsers().map((u) => ({ id: u.id, email: u.email, name: u.name || '' }))
  res.json(users)
})

app.post('/api/admin/users', authMiddleware, async (req, res) => {
  const { email, password, name } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' })
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' })

  const users = readUsers()
  if (users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
    return res.status(409).json({ error: 'User with this email already exists' })
  }

  const newUser = {
    id: randomUUID(),
    email: email.trim().toLowerCase(),
    name: (name || '').trim(),
    password_hash: bcrypt.hashSync(password, 10)
  }
  users.push(newUser)
  writeUsers(users)
  res.status(201).json({ id: newUser.id, email: newUser.email, name: newUser.name })
})

app.delete('/api/admin/users/:id', authMiddleware, (req, res) => {
  const { id } = req.params
  const users = readUsers()
  const filtered = users.filter((u) => u.id !== id)
  if (filtered.length === users.length) {
    return res.status(404).json({ error: 'User not found' })
  }
  writeUsers(filtered)
  res.json({ success: true })
})

/* ---------- public contact form ---------- */

const smtpConfig = {
  host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || '999d89001@smtp-brevo.com',
    pass: process.env.SMTP_PASS || ''
  }
}

const transporter = nodemailer.createTransport(smtpConfig)

app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required' })
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' })
  }

  try {
    await transporter.sendMail({
      from: `"${process.env.SMTP_FROM_NAME || 'Pisairtel Contact Form'}" <${process.env.SMTP_FROM_EMAIL || 'noreply@pisairtel.com'}>`,
      to: process.env.CONTACT_TO_EMAIL || 'info@pisairtel.com',
      replyTo: `"${name}" <${email}>`,
      subject: `[Contact Form] ${subject}`,
      text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
      html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Subject:</strong> ${subject}</p><p><strong>Message:</strong></p><p>${message.replace(/\n/g, '<br>')}</p>`
    })
    res.json({ success: true })
  } catch (err) {
    console.error('Email send error:', err.message)
    res.status(500).json({ error: 'Failed to send email. Please try again later.' })
  }
})

/* ---------- serve static files in production ---------- */

const distPath = join(__dirname, '..', 'dist')
app.use(express.static(distPath))

app.get('{*path}', (req, res) => {
  res.sendFile(join(distPath, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Pisairtel server running on port ${PORT}`)
})
