import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchSolutions } from './api.js'
import Seo from './Seo.jsx'

export default function About() {
  const [solutions, setSolutions] = useState([])

  useEffect(() => {
    fetchSolutions().then(setSolutions).catch(() => {})
  }, [])

  return (
    <div className="page-wrapper">
      <Seo title="About" description="Pisairtel is a technology company building intelligent, industry-focused software solutions. Learn about our mission, our products, and our commitment to making technology useful, secure, and beautifully simple." path="/about" />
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
            <div className="dir-eyebrow">About Pisairtel</div>
            <h1>Technology that works <em>for people.</em></h1>
          </div>

          <div className="about-page-grid">
            <div className="about-page-text reveal in">
              <p>Pisairtel is a technology company building intelligent, industry-focused software solutions. We believe the best tools don't complicate work — they remove friction from it.</p>
              <p>We started with <strong>Pisairtel-ERP</strong>, an AI-powered enterprise resource planning platform that helps businesses manage inventory, finance, and operations from one connected system. We then built <strong>Pisairtel-SMS</strong> to bring digital learning and school administration together. Our latest release, <strong>Pisairtel-CMS</strong>, gives churches modern tools for membership, events, and communication.</p>
              <p>Every solution shares one account, one design philosophy, and one commitment: to make technology useful, secure, and beautifully simple.</p>
            </div>

            <div className="about-page-stats reveal in">
              <div className="about-stat">
                <b>{solutions.length}</b>
                <span>Shipped solutions</span>
              </div>
              <div className="about-stat">
                <b>AI</b>
                <span>First approach</span>
              </div>
              <div className="about-stat">
                <b>1</b>
                <span>Account for everything</span>
              </div>
            </div>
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
