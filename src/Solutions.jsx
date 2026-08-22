import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchSolutions } from './api.js'
import Seo from './Seo.jsx'

const ICONS = {
  grid: <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.4" /><rect x="14" y="3" width="7" height="7" rx="1.4" /><rect x="3" y="14" width="7" height="7" rx="1.4" /><rect x="14" y="14" width="7" height="7" rx="1.4" /></svg>,
  school: <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="18" height="13" rx="1.6" /><path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7" /><line x1="3" y1="12" x2="21" y2="12" /></svg>,
  info: <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>,
  church: <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4" /><path d="M10 6h4" /><path d="M12 6v4" /><path d="M5 22V10l7-4 7 4v12" /><path d="M5 14h14" /><path d="M9 22v-5h6v5" /></svg>,
}

function SolutionCard({ p, i }) {
  const icon = ICONS[p.icon] || ICONS.info
  const pill = p.status === 'live' ? 'Live' : 'Coming soon'
  const isLink = p.status === 'live' && p.url && p.url !== '#'
  const content = (
    <>
      <div className="solution-card-image" style={{ backgroundImage: p.thumbnail ? `url(${p.thumbnail})` : 'none' }}>
        {!p.thumbnail && <div className="solution-card-icon">{icon}</div>}
        <span className="pill"><span className={`d ${p.status}`}></span>{pill}</span>
      </div>
      <div className="solution-card-body">
        <h3>{p.name}</h3>
        <p>{p.description}</p>
      </div>
    </>
  )
  return isLink ? (
    <a className={`solution-card ${p.status} reveal`} href={p.url} style={{ '--i': i }} key={p.id}>
      {content}
    </a>
  ) : (
    <div className={`solution-card ${p.status} reveal`} style={{ '--i': i }} key={p.id}>
      {content}
    </div>
  )
}

export default function Solutions() {
  const [solutions, setSolutions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSolutions()
      .then((data) => { setSolutions(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="page-wrapper">
      <Seo title="Solutions" description="Explore Pisairtel's AI-powered software solutions: Pisairtel-ERP for business operations, Pisairtel-SMS for school management, and Pisairtel-CMS for church management." path="/solutions" />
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
            <div className="dir-eyebrow">Our solutions</div>
            <h1>Everything we're <em>building.</em></h1>
          </div>

          {loading && <div className="admin-empty">Loading solutions...</div>}

          {!loading && solutions.length === 0 && (
            <div className="directory-placeholder reveal">
              <div className="placeholder-icon">{ICONS.info}</div>
              <h3>No solutions available yet</h3>
              <p>New applications will appear here once they're published from the admin dashboard.</p>
            </div>
          )}

          {!loading && solutions.length > 0 && (
            <div className="solution-grid reveal in">
              {solutions.map((p, i) => (
                <SolutionCard p={p} i={i} key={p.id} />
              ))}
            </div>
          )}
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
