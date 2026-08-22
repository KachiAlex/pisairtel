import { Link } from 'react-router-dom'
import Seo from './Seo.jsx'

export default function NotFound() {
  return (
    <div className="page-wrapper">
      <Seo title="Page Not Found" description="The page you're looking for doesn't exist." path="/404" />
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
        <div className="wrap notfound-inner reveal in">
          <h1>404</h1>
          <h2>Page not found</h2>
          <p>The page you're looking for doesn't exist or has been moved.</p>
          <Link className="btn btn-solid" to="/">Back to home</Link>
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
