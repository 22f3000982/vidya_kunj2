import { useState } from 'react'
import { Link } from 'react-router-dom'

function MainLayout({ children, navItems }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="container topbar-inner">
          <span>Admissions Open 2026–27</span>
          <a className="inline-cta" href="tel:+918084745678">
            +91 8084745678
          </a>
        </div>
      </div>

      <header className="site-header">
        <div className="container nav-wrap">
          <Link to="/" className="brand">
            <img src="/assets/images/logo.png" alt="Vidya Kunj" />
            <div>
              <h1>Vidya Kunj</h1>
              <p>Coaching Institute</p>
            </div>
          </Link>
          <button className="menu-btn" onClick={() => setOpen((value) => !value)} type="button">
            {open ? 'Close' : 'Menu'}
          </button>
          <nav className={`nav ${open ? 'open' : ''}`}>
            {navItems.map((item) => (
              <div key={item.to} onClick={() => setOpen(false)}>
                {item.render}
              </div>
            ))}
            <Link to="/contact" className="btn primary compact" onClick={() => setOpen(false)}>
              Apply Now
            </Link>
          </nav>
        </div>
      </header>

      <main>{children}</main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <h3>Vidya Kunj</h3>
            <p>Professional coaching for CBSE & Bihar Board with exam-focused learning paths.</p>
          </div>
          <div>
            <h3>Resources</h3>
            <a href="/assets/docs/board.pdf" target="_blank" rel="noreferrer">
              Board Test Schedule
            </a>
            <a href="/assets/docs/non_board.pdf" target="_blank" rel="noreferrer">
              Non-Board Test Schedule
            </a>
          </div>
          <div>
            <h3>Contact</h3>
            <a href="mailto:vidyakunjacademy@gmail.com">vidyakunjacademy@gmail.com</a>
            <a href="tel:+917033333146">+91 7033333146</a>
            <p>दालसिंहसराय, बिहार</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default MainLayout
