import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Check, Code2, Copy, Github, Linkedin, Mail } from 'lucide-react'
import { PROFILE } from '../data/portfolioData'
import { BrandSeal } from './Header'
import { InkButton } from './InkButton'
import { InkRevealText } from './InkRevealText'

export function ContactFooter({ onNavigate, isSubpage = false }) {
  const [copied, setCopied] = useState(false)
  const glowRef = useRef(null)
  const twigRef = useRef(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = gsap.context(() => {
      if (glowRef.current) {
        gsap.fromTo(
          glowRef.current,
          { opacity: 0.42 },
          { opacity: 0.78, duration: 3.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }
        )
      }
      if (twigRef.current) {
        gsap.set(twigRef.current, { transformOrigin: '96.9% 28.5%' })
        gsap.to(twigRef.current, {
          rotation: -2.6,
          duration: 3.6,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        })
      }
    })

    return () => ctx.revert()
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }

  return (
    <>
      <section
        className={`contact ${isSubpage ? 'contact--subpage' : ''}`}
        id="contact"
        aria-labelledby="contact-title"
      >
        <div className="contact__bleed" aria-hidden="true" />
        <div className="contact__text">
          <InkRevealText as="h2" className="contact__title" id="contact-title" start="top 75%">
            It starts with a conversation
          </InkRevealText>
          <InkRevealText as="p" className="contact__body" start="top 75%">
            Have an idea in mind, a technical challenge to solve, or a system worth building
            together? Feel free to reach out directly.
          </InkRevealText>
          <div className="contact__actions">
            <InkButton
              href={`mailto:${PROFILE.email}`}
              variant="paper"
              className="contact__btn"
            >
              Let&apos;s talk
            </InkButton>
            <button
              type="button"
              className="contact__copy label"
              onClick={copyEmail}
              aria-label="Copy email address"
            >
              {copied ? (
                <>
                  <Check size={14} aria-hidden="true" /> Copied {PROFILE.email}
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" /> {PROFILE.email}
                </>
              )}
            </button>
          </div>
        </div>

        <div className="contact__lake" aria-hidden="true">
          <picture>
            <source media="(max-width: 599px)" srcSet="/assets/contact/lake-m.webp" />
            <img
              className="contact__plate"
              src="/assets/contact/lake-d.webp"
              alt=""
              loading="lazy"
              decoding="async"
            />
          </picture>
          <span className="contact__glow" ref={glowRef} />
          <div className="contact__twig" ref={twigRef}>
            <img src="/assets/contact/twig.webp" alt="" loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <div className="site-footer__id">
              <a
                className="site-footer__logo"
                href="#top"
                aria-label="Archit Sali, back to top"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate?.('#top')
                }}
              >
                <BrandSeal />
              </a>
              <p className="site-footer__line">{PROFILE.name}</p>
            </div>

            <div className="site-footer__reach">
              <a className="site-footer__mail link" href={`mailto:${PROFILE.email}`}>
                {PROFILE.email}
              </a>
              <ul className="site-footer__social" aria-label="Social and coding profiles">
                <li>
                  <a
                    href={PROFILE.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Archit Sali on GitHub"
                  >
                    <Github className="icon" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={PROFILE.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Archit Sali on LinkedIn"
                  >
                    <Linkedin className="icon" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={PROFILE.socials.leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Archit Sali on LeetCode"
                  >
                    <Code2 className="icon" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href={`mailto:${PROFILE.email}`} aria-label="Email Archit Sali">
                    <Mail className="icon" strokeWidth={1.6} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <nav className="site-footer__nav" aria-label="Footer navigation">
            <div className="site-footer__col">
              <p className="site-footer__label">PAGES</p>
              <ul>
                <li>
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault()
                      onNavigate?.('/')
                    }}
                  >
                    Home
                  </a>
                </li>
                <li>
                  <a
                    href="/projects"
                    onClick={(e) => {
                      e.preventDefault()
                      onNavigate?.('/projects')
                    }}
                  >
                    Projects
                  </a>
                </li>
                <li>
                  <a
                    href="/credential"
                    onClick={(e) => {
                      e.preventDefault()
                      onNavigate?.('/credential')
                    }}
                  >
                    Credential
                  </a>
                </li>
                <li>
                  <a
                    href="/profile"
                    onClick={(e) => {
                      e.preventDefault()
                      onNavigate?.('/profile')
                    }}
                  >
                    Profile
                  </a>
                </li>
              </ul>
            </div>

            <div className="site-footer__col">
              <p className="site-footer__label">FEATURED</p>
              <ul>
                <li>
                  <a
                    href="https://github.com/archit7-beep/PackWise"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    PackWise
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/archit7-beep/Satyapraman"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Satyapraman
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/archit7-beep/APX"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    APX
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/archit7-beep/URBANTIS"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    URBANTIS
                  </a>
                </li>
              </ul>
            </div>

            <div className="site-footer__col">
              <p className="site-footer__label">PROFILES</p>
              <ul>
                <li>
                  <a href={PROFILE.socials.github} target="_blank" rel="noopener noreferrer">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href={PROFILE.socials.linkedin} target="_blank" rel="noopener noreferrer">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href={PROFILE.socials.leetcode} target="_blank" rel="noopener noreferrer">
                    LeetCode
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="site-footer__legal">
          <ul className="site-footer__small">
            <li>© 2026 {PROFILE.name}</li>
            <li>{PROFILE.location}</li>
            <li>{PROFILE.degree}</li>
          </ul>
          <span className="site-footer__credit">{PROFILE.tagline}</span>
        </div>
      </footer>
    </>
  )
}
