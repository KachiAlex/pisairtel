import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sendContactMessage } from './api.js'
import Seo from './Seo.jsx'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [status, setStatus] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus({ type: '', text: '' })
    try {
      await sendContactMessage(form)
      setStatus({ type: 'success', text: 'Thank you. Your message has been sent.' })
      setForm({ name: '', email: '', subject: '', message: '' })
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    }
    setLoading(false)
  }

  return (
    <div className="page-wrapper">
      <Seo title="Contact" description="Get in touch with Pisairtel Technologies. Email us at info@pisairtel.com or visit our office in Ogba, Lagos, Nigeria. We'd love to hear from you." path="/contact" />
      <header>
        <div className="wrap header-inner">
          <Link to="/" className="logo"><span className="pi">π</span>&nbsp;sairtel</Link>
          <div className="nav-right">
            <Link className="nav-link" to="/solutions">Solutions</Link>
            <Link className="nav-link" to="/about">About</Link>
            <Link className="nav-link" to="/contact">Contact</Link>
            <div className="header-ctas">
              <Link className="btn btn-solid" to="/login">Sign in</Link>
            </div>
          </div>
        </div>
      </header>

      <main className="page-content">
        <div className="wrap">
          <div className="page-head reveal in">
            <div className="dir-eyebrow">Get in touch</div>
            <h1>Let's build something <em>great.</em></h1>
          </div>

          <div className="contact-layout reveal in">
            <div className="contact-info">
              <div className="contact-card">
                <div className="contact-icon">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                </div>
                <h3>Email</h3>
                <a href="mailto:info@pisairtel.com">info@pisairtel.com</a>
              </div>

              <div className="contact-card">
                <div className="contact-icon">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                </div>
                <h3>Address</h3>
                <p>27 Joseph Odunlami Street,<br />Ogba, Lagos, Nigeria</p>
              </div>

              <div className="contact-card">
                <div className="contact-icon">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                </div>
                <h3>Office hours</h3>
                <p>Monday – Friday<br />9:00 AM – 5:00 PM (WAT)</p>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <h3>Send us a message</h3>
              <label className="admin-field">
                <span>Name</span>
                <input className="admin-input" name="name" value={form.name} onChange={handleChange} placeholder="Your name" required />
              </label>
              <label className="admin-field">
                <span>Email</span>
                <input type="email" className="admin-input" name="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
              </label>
              <label className="admin-field">
                <span>Subject</span>
                <input className="admin-input" name="subject" value={form.subject} onChange={handleChange} placeholder="How can we help?" required />
              </label>
              <label className="admin-field">
                <span>Message</span>
                <textarea className="admin-input admin-textarea" name="message" value={form.message} onChange={handleChange} placeholder="Tell us about your project..." required />
              </label>
              {status.text && (
                <div className={status.type === 'success' ? 'admin-success' : 'admin-error'}>{status.text}</div>
              )}
              <button type="submit" className="btn btn-solid" disabled={loading}>
                {loading ? 'Sending...' : 'Send message'}
              </button>
            </form>
          </div>
        </div>
      </main>

      <footer>
        <div className="wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', width: '100%' }}>
          <div className="footer-status">
            <span className="d"></span>All systems operational · © 2026 Pisairtel Technologies
          </div>
          <div className="footer-links">
            <Link to="/contact">Contact</Link>
            <Link to="/about">About</Link>
            <Link to="/solutions">Solutions</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
