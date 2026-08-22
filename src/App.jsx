import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchSolutions } from './api.js'
import Seo from './Seo.jsx'

/* ---------- hooks ---------- */

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.15 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

function useCountUp(target, start) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!start) return
    let cur = 0
    const step = Math.max(1, Math.round(target / 24))
    let raf
    const tick = () => {
      cur += step
      if (cur >= target) {
        setVal(target)
        return
      }
      setVal(cur)
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [target, start])
  return val
}

function useInView(threshold = 0.4) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setInView(true)
            io.unobserve(e.target)
          }
        })
      },
      { threshold }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, inView]
}

/* ---------- icons ---------- */

const ArrowIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

const GridIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1.4" />
    <rect x="14" y="3" width="7" height="7" rx="1.4" />
    <rect x="3" y="14" width="7" height="7" rx="1.4" />
    <rect x="14" y="14" width="7" height="7" rx="1.4" />
  </svg>
)

const SchoolIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="7" width="18" height="13" rx="1.6" />
    <path d="M8 7V5.5A2.5 2.5 0 0 1 10.5 3h3A2.5 2.5 0 0 1 16 5.5V7" />
    <line x1="3" y1="12" x2="21" y2="12" />
  </svg>
)

const InfoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
)

const ChurchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2v4" /><path d="M10 6h4" /><path d="M12 6v4" /><path d="M5 22V10l7-4 7 4v12" /><path d="M5 14h14" /><path d="M9 22v-5h6v5" />
  </svg>
)

const SparkIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5z" />
  </svg>
)

const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="10" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
)

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 3" />
  </svg>
)

const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7l7-4z" />
  </svg>
)

const RefreshIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12a8 8 0 0 1 14.9-4" />
    <path d="M20 12a8 8 0 0 1-14.9 4" />
    <polyline points="16 4 19 4 19 8" />
    <polyline points="8 20 5 20 5 16" />
  </svg>
)

/* ---------- components ---------- */

function Header() {
  return (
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
  )
}

const ICONS = { grid: <GridIcon />, school: <SchoolIcon />, info: <InfoIcon />, church: <ChurchIcon /> }

function Hero({ liveCount }) {
  const [statRef, statInView] = useInView(0.4)
  const liveSolutions = useCountUp(liveCount, statInView)
  const sharedAccount = useCountUp(1, statInView)

  const stackRef = useRef(null)
  const tiltRef = useRef(null)

  useEffect(() => {
    const stack = stackRef.current
    const tilt = tiltRef.current
    if (!stack || !tilt) return

    const onMouseMove = (e) => {
      const r = stack.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      tilt.style.transform = `rotate(${x * 4}deg) translate(${x * 10}px, ${y * 10}px)`
    }
    const onMouseLeave = () => {
      tilt.style.transform = 'rotate(0deg) translate(0,0)'
    }

    stack.addEventListener('mousemove', onMouseMove)
    stack.addEventListener('mouseleave', onMouseLeave)
    return () => {
      stack.removeEventListener('mousemove', onMouseMove)
      stack.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [])

  return (
    <section className="hero">
      <div className="blob blob-a"></div>
      <div className="blob blob-b"></div>
      <div className="blob blob-c"></div>
      <div className="edge-ticks left"></div>
      <div className="edge-ticks right"></div>

      <div className="wrap hero-grid">
        <div className="reveal in">
          <div className="eyebrow">Technology, built different</div>
          <h1>Building the software<br />that runs <em>your world</em>.</h1>
          <p>Pisairtel is a technology company creating AI-powered, innovative solutions for businesses, schools, and organizations — all under one account, built to scale.</p>
          <div className="hero-ctas">
            <a className="btn btn-solid" href="#directory">Explore solutions <ArrowIcon /></a>
            <Link className="btn btn-ghost" to="/login">Sign in</Link>
          </div>
          <div className="stat-row" ref={statRef}>
            <div className="stat"><b>{liveSolutions}</b>Solutions</div>
            <div className="stat"><b>AI</b>Powered</div>
            <div className="stat"><b>Built</b>To scale</div>
          </div>
        </div>

        <div className="stack reveal in" ref={stackRef}>
          <div id="stackTilt" ref={tiltRef}>
            <div className="card card-back">
              <div className="card-head"><div className="dots"><span></span><span></span><span></span></div></div>
              <div className="card-body">
                <div className="skel" style={{ width: '60%' }}></div>
                <div className="skel" style={{ width: '85%' }}></div>
                <div className="skel" style={{ width: '40%' }}></div>
              </div>
            </div>
            <div className="card card-mid">
              <div className="card-head"><div className="dots"><span></span><span></span><span></span></div></div>
              <div className="card-body">
                <div className="skel" style={{ width: '70%' }}></div>
                <div className="skel" style={{ width: '50%' }}></div>
                <div className="skel" style={{ width: '90%' }}></div>
              </div>
            </div>
            <div className="card card-front">
              <div className="tick-corner tl"></div>
              <div className="tick-corner br"></div>
              <div className="card-head">
                <div className="dots"><span></span><span></span><span></span></div>
                <div className="live-tag"><span className="d"></span>ERP · live</div>
              </div>
              <div className="card-body">
                <div className="skel" style={{ width: '45%' }}></div>
                <div className="skel" style={{ width: '75%' }}></div>
                <div className="bars">
                  <i style={{ height: '38%' }}></i>
                  <i style={{ height: '62%' }}></i>
                  <i style={{ height: '48%' }}></i>
                  <i style={{ height: '80%' }}></i>
                  <i style={{ height: '55%' }}></i>
                  <i style={{ height: '68%' }}></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function TrustStrip() {
  const items = [
    { icon: <SparkIcon />, title: 'AI at the core', desc: 'Every solution we build is powered by AI to work smarter, not harder.' },
    { icon: <ShieldIcon />, title: 'Built for scale', desc: 'From small teams to large organizations — our solutions grow with you.' },
    { icon: <ClockIcon />, title: 'Always available', desc: 'Your workspace is designed to be reachable whenever you need it.' },
    { icon: <RefreshIcon />, title: 'Growing portfolio', desc: 'New Pisairtel solutions launch regularly, all under one account.' },
  ]

  return (
    <section className="trust">
      <div className="wrap trust-inner">
        {items.map((item, i) => (
          <div className="trust-item reveal" style={{ '--i': i }} key={i}>
            <div className="trust-icon">{item.icon}</div>
            <div className="trust-text">
              <b>{item.title}</b>
              <span>{item.desc}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function SolutionCard({ p, i }) {
  const icon = ICONS[p.icon] || <InfoIcon />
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

function Directory({ solutions }) {
  const hasSolutions = solutions.length > 0
  return (
    <section className={`directory ${!hasSolutions ? 'directory-empty' : ''}`} id="directory">
      <div className="wrap">
        <div className="dir-head reveal">
          <div className="dir-eyebrow">Our solutions</div>
          <h2>Everything we're building, in one place.</h2>
        </div>

        {hasSolutions && (
          <div className="solution-grid">
            {solutions.map((p, i) => (
              <SolutionCard p={p} i={i} key={p.id} />
            ))}
          </div>
        )}

        {!hasSolutions && (
          <div className="directory-placeholder reveal">
            <div className="placeholder-icon"><InfoIcon /></div>
            <h3>No solutions available yet</h3>
            <p>New applications will appear here once they're published from the admin dashboard.</p>
          </div>
        )}
      </div>
    </section>
  )
}

function About() {
  return (
    <section className="about" id="about">
      <div className="wrap">
        <div className="about-grid">
          <div className="about-text reveal">
            <div className="dir-eyebrow">Why Pisairtel</div>
            <h2>One company.<br /><em>Innovation across industries.</em></h2>
            <p>Pisairtel is a technology company on a mission to build innovative software solutions for every sector that needs them. We started with a powerful AI-driven ERP, expanded into education with digital learning, and are now reimagining church management — all with the same commitment to intelligent, scalable, beautifully designed software.</p>
            <p>Every solution shares one account, one design language, and one philosophy: technology should work for you, not the other way around.</p>
          </div>
          <div className="about-stats reveal">
            <div className="about-stat">
              <b>3</b>
              <span>Solutions shipped</span>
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
    </section>
  )
}

function Closing() {
  return (
    <section className="closing">
      <div className="wrap closing-inner">
        <h2>More solutions on the way — <em>we're just getting started.</em></h2>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer>
      <div className="wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', width: '100%' }}>
        <div className="footer-status" id="status">
          <span className="d"></span>All systems operational · © 2026 Pisairtel Technologies
        </div>
        <div className="footer-links">
          <Link to="/contact">Contact</Link>
          <Link to="/about">About</Link>
          <Link to="/solutions">Solutions</Link>
        </div>
      </div>
    </footer>
  )
}

/* ---------- app ---------- */

export default function App() {
  const [solutions, setSolutions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSolutions()
      .then((data) => { setSolutions(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  useReveal()

  const liveCount = solutions.filter((s) => s.status === 'live').length

  return (
    <>
      <Seo />
      <Header />
      <Hero liveCount={liveCount} />
      <TrustStrip />
      <Directory solutions={solutions} />
      <About />
      <Closing />
      <Footer />
    </>
  )
}
