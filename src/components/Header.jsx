import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { InkButton } from './InkButton'
import { PROFILE } from '../data/portfolioData'

export function BrandSeal() {
  return (
    <svg viewBox="0 0 80 89" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="6.5" y="10.5" width="67" height="67.5" rx="10" fill="currentColor" />
      <path d="M14 48 L29 27 L41 40 L53 23 L66 48 Z" fill="var(--seal-bg, #e4e4e2)" />
      <path
        d="M27 32 L32 37 L38 30 L43 36 L52 25"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <text
        x="40"
        y="67"
        textAnchor="middle"
        fill="var(--seal-bg, #e4e4e2)"
        fontFamily="Manrope, system-ui, sans-serif"
        fontSize="13.5"
        fontWeight="600"
        letterSpacing="3.5"
      >
        A·S
      </text>
    </svg>
  )
}

export function Header({ currentRoute = '/', onNavigate, theme = 'light', onToggleTheme, onPrepareTheme }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('is-locked', menuOpen)
    return () => document.documentElement.classList.remove('is-locked')
  }, [menuOpen])

  const handleLinkClick = (e, target) => {
    e.preventDefault()
    setMenuOpen(false)
    onNavigate?.(target)
  }

  return (
    <>
      <header className="site-header">
        <button
          type="button"
          className="site-header__logo site-header__logo--toggle"
          aria-pressed={theme === 'dark'}
          aria-label={theme === 'dark' ? 'Switch to light ink theme' : 'Switch to dark night theme'}
          title={theme === 'dark' ? 'Switch to Light Paper Theme' : 'Switch to Dark Ink Theme'}
          onPointerEnter={() => onPrepareTheme?.()}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const pt = e.detail === 0
              ? { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 }
              : { x: e.clientX, y: e.clientY }
            onToggleTheme?.(e.currentTarget, pt)
          }}
        >
          <BrandSeal />
          <span className="site-header__theme-hint label" aria-hidden="true">
            {theme === 'dark' ? 'LIGHT' : 'DARK'}
          </span>
        </button>

        <nav className="site-header__nav" aria-label="Main navigation">
          <a
            href="/"
            aria-current={currentRoute === '/' ? 'page' : undefined}
            onClick={(e) => handleLinkClick(e, '/')}
          >
            Home
          </a>
          <a
            href="/projects"
            aria-current={currentRoute === '/projects' ? 'page' : undefined}
            onClick={(e) => handleLinkClick(e, '/projects')}
          >
            Projects
          </a>
          <a
            href="/profile"
            aria-current={currentRoute === '/profile' ? 'page' : undefined}
            onClick={(e) => handleLinkClick(e, '/profile')}
          >
            Profile
          </a>
          <a
            href="/credential"
            aria-current={currentRoute === '/credential' ? 'page' : undefined}
            onClick={(e) => handleLinkClick(e, '/credential')}
          >
            Credential
          </a>
          <InkButton href="/#contact" size="sm" onClick={(e) => handleLinkClick(e, '#contact')}>
            Contact
          </InkButton>
          <a
            className="resume-btn"
            href="/resume.pdf"
            download="Archit_Sali_Resume.pdf"
            aria-label="Download Resume PDF"
          >
            <span className="resume-btn__badge" aria-hidden="true">
              <Download size={12} strokeWidth={2.2} />
            </span>
            <span className="resume-btn__label">Resume</span>
          </a>
        </nav>
      </header>

      <button
        className={`burger ${scrolled ? 'is-scrolled' : ''} ${menuOpen ? 'is-open' : ''}`}
        type="button"
        aria-controls="mobile-menu"
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <svg className="burger__ink" viewBox="0 0 36 24" aria-hidden="true">
          <path
            className="burger__stroke burger__stroke--a"
            d="M1 8C9 6.5 22 6.6 34.4 7.3Q35.6 7.4 35.6 8.3Q35.6 9.2 34.4 9.2C22 9.7 9 10 1.4 9.9Q.1 9.8.1 8.9Q.1 8.1 1 8Z"
          />
          <path
            className="burger__stroke burger__stroke--b"
            d="M12 15.6C19 14.8 26 14.9 34.5 15.4Q35.6 15.5 35.6 16.3Q35.6 17.1 34.5 17.1C26 17.6 19 17.6 12.2 17.4Q11 17.3 11 16.5Q11 15.7 12 15.6Z"
          />
        </svg>
      </button>

      <div
        className={`menu menu--flat ${menuOpen ? 'is-open' : ''}`}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        hidden={!menuOpen}
      >
        <div className="menu__body">
          <nav className="menu__nav" aria-label="Mobile navigation">
            <a
              className="menu__link"
              href="/"
              aria-current={currentRoute === '/' ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, '/')}
            >
              <span className="menu__word">Home</span>
            </a>
            <a
              className="menu__link"
              href="/projects"
              aria-current={currentRoute === '/projects' ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, '/projects')}
            >
              <span className="menu__word">Projects</span>
            </a>
            <a
              className="menu__link"
              href="/profile"
              aria-current={currentRoute === '/profile' ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, '/profile')}
            >
              <span className="menu__word">Profile</span>
            </a>
            <a
              className="menu__link"
              href="/credential"
              aria-current={currentRoute === '/credential' ? 'page' : undefined}
              onClick={(e) => handleLinkClick(e, '/credential')}
            >
              <span className="menu__word">Credential</span>
            </a>
          </nav>

          <div className="menu__foot">
            <InkButton
              href="/#contact"
              variant="paper"
              className="menu__cta"
              onClick={(e) => handleLinkClick(e, '#contact')}
            >
              Contact
            </InkButton>
            <a
              className="resume-btn resume-btn--mobile"
              href="/resume.pdf"
              download="Archit_Sali_Resume.pdf"
              onClick={() => setMenuOpen(false)}
            >
              <span className="resume-btn__badge" aria-hidden="true">
                <Download size={13} strokeWidth={2.2} />
              </span>
              <span className="resume-btn__label">Download Resume</span>
            </a>
            <a className="menu__mail link" href={`mailto:${PROFILE.email}`}>
              {PROFILE.email}
            </a>
            <span className="lang menu__lang">{PROFILE.location}</span>
          </div>
        </div>
      </div>
    </>
  )
}
