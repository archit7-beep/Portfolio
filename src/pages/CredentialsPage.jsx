import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  LayoutGrid,
  Maximize2,
  Orbit,
  X,
} from 'lucide-react'
import { CREDENTIALS } from '../data/portfolioData'
import { InkRevealText } from '../components/InkRevealText'
import { InkButton } from '../components/InkButton'
import { CylinderCarousel } from '../components/CylinderCarousel'

export function CredentialsPage({ onNavigate, onStageModeChange }) {
  const [viewMode, setViewMode] = useState('cylinder') // 'cylinder' | 'grid'
  const [activeIndex, setActiveIndex] = useState(0)
  const [isSettled, setIsSettled] = useState(true)
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const carouselRef = useRef(null)
  const gridRef = useRef(null)

  const total = CREDENTIALS.length
  const activeCert = CREDENTIALS[activeIndex] || CREDENTIALS[0]

  // Notify App whether we are in fullscreen non-scrolling cylinder mode
  useEffect(() => {
    onStageModeChange?.(viewMode === 'cylinder')
    return () => onStageModeChange?.(false)
  }, [viewMode, onStageModeChange])

  // Subtle entrance reveal in Grid mode
  useEffect(() => {
    if (viewMode !== 'grid' || !gridRef.current) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = gsap.context(() => {
      gsap.from('.cred-plaque-card', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, gridRef)

    return () => ctx.revert()
  }, [viewMode])

  // Fullscreen Lightbox keyboard controls + scroll lock
  useEffect(() => {
    if (lightboxIndex === null) return
    document.documentElement.classList.add('is-locked')

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i + 1) % total)
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i - 1 + total) % total)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.documentElement.classList.remove('is-locked')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxIndex, total])

  const lightboxCert = lightboxIndex !== null ? CREDENTIALS[lightboxIndex] : null

  return (
    <section
      className={`cred-page ${viewMode === 'cylinder' ? 'cred-page--fullscreen' : ''}`}
      aria-labelledby="credential-page-title"
    >
      {/* Shared SVG continuous superellipse (G2 squircle) clip-path */}
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <clipPath id="cred-squircle-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.145 C 0,0.018 0.018,0 0.145,0 H 0.855 C 0.982,0 1,0.018 1,0.145 V 0.855 C 1,0.982 0.982,1 0.855,1 H 0.145 C 0.018,1 0,0.982 0,0.855 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Optimized site-cohesive atmospheric sumi-e scenery */}
      <div className="cred-scenery" aria-hidden="true">
        <div className="cred-scenery__blush" />
        <img className="cred-scenery__far" src="/assets/scene/far.webp" alt="" />
        <img className="cred-scenery__mid" src="/assets/scene/mid.webp" alt="" />
        <img className="cred-scenery__twig" src="/assets/works/twig-1.webp" alt="" />
        <img className="cred-scenery__trunk" src="/assets/works/trunk-wide-a.webp" alt="" />
      </div>

      {/* Optimized Top Bar: Title Left, Switcher Centered Away From Navbar CTA */}
      {viewMode === 'cylinder' ? (
        <header className="cred-stage-bar">
          <div className="cred-stage-bar__left">
            <h1 className="cred-stage-bar__title" id="credential-page-title">
              Credential <span className="label cred-stage-bar__sub">· Hall of Fame</span>
            </h1>
          </div>

          <div className="cred-switch cred-stage-bar__switch" role="tablist" aria-label="Credentials layout mode">
            <button
              type="button"
              role="tab"
              aria-selected
              className="cred-switch__btn is-active"
              onClick={() => setViewMode('cylinder')}
            >
              <Orbit size={15} aria-hidden="true" />
              <span>3D Concave</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={false}
              className="cred-switch__btn"
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid size={15} aria-hidden="true" />
              <span>Grid View</span>
            </button>
          </div>

          <div className="cred-stage-bar__spacer" aria-hidden="true" />
        </header>
      ) : (
        <header className="cred-hero">
          <div className="cred-hero__top">
            <a
              href="/"
              className="cred-hero__back label link"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('/')
              }}
            >
              <ArrowLeft size={14} aria-hidden="true" /> Home
            </a>

            <div className="cred-switch" role="tablist" aria-label="Credentials layout mode">
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="cred-switch__btn"
                onClick={() => setViewMode('cylinder')}
              >
                <Orbit size={15} aria-hidden="true" />
                <span>3D Concave</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected
                className="cred-switch__btn is-active"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid size={15} aria-hidden="true" />
                <span>Grid View</span>
              </button>
            </div>
          </div>

          <div className="cred-hero__headline">
            <div>
              <p className="label cred-hero__eyebrow">HALL OF FAME · {total} VERIFIED RECORDS</p>
              <InkRevealText as="h1" className="cred-hero__title" id="credential-page-title" immediate>
                Credential
              </InkRevealText>
            </div>
            <InkRevealText as="p" className="cred-hero__lead" immediate delay={0.16}>
              Internships, national hackathons, and technical honors — click any scalloped plaque to
              inspect fullscreen or download multi-page PDFs directly.
            </InkRevealText>
          </div>
        </header>
      )}

      {/* Mode 1: Non-Scrolling Fullscreen Infinite-Loop 3D Concave Carousel */}
      {viewMode === 'cylinder' && (
        <div className="cred-stage-main">
          <CylinderCarousel
            ref={carouselRef}
            items={CREDENTIALS}
            activeIndex={activeIndex}
            isSettled={isSettled}
            onActiveChange={setActiveIndex}
            onSettledChange={setIsSettled}
            onItemClick={(i) => setLightboxIndex(i)}
            renderItem={(cert, idx) => (
              <div className="cred-round-card">
                <div className="cred-round-card__clip">
                  <img
                    src={cert.preview}
                    alt={`${cert.title} certificate preview`}
                    loading="eager"
                  />
                  <button
                    type="button"
                    className="cred-round-card__zoom label"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation()
                      setLightboxIndex(idx)
                    }}
                    aria-label={`Open ${cert.title} fullscreen`}
                  >
                    <Maximize2 size={12} aria-hidden="true" /> Fullscreen
                  </button>
                </div>
              </div>
            )}
          />

          {/* Centered Floating Squircle Caption (NOT a bottom bar) — appears ONLY when stopped */}
          <div className="cred-stage-float">
            <div
              className={`cred-focus-card ${isSettled ? 'is-visible' : ''}`}
              aria-hidden={!isSettled}
            >
              <div className="cred-focus-card__clip">
                <div className="cred-focus-card__top">
                  <div className="cred-focus-card__meta label">
                    <span className="cred-focus-card__idx">
                      {String(activeIndex + 1).padStart(2, '0')}
                    </span>
                    <span className="cred-focus-card__total">/ {String(total).padStart(2, '0')}</span>
                    <span>· {activeCert.category}</span>
                    <span>· {activeCert.date}</span>
                  </div>

                  <div className="cred-cc-details__arrows">
                    <button
                      type="button"
                      className="cred-arrow"
                      aria-label="Previous credential"
                      onClick={() => carouselRef.current?.stepBy(-1)}
                    >
                      <ChevronLeft size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="cred-arrow"
                      aria-label="Next credential"
                      onClick={() => carouselRef.current?.stepBy(1)}
                    >
                      <ChevronRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="cred-focus-card__body">
                  <div className="cred-focus-card__head">
                    <h2 className="cred-focus-card__title">{activeCert.title}</h2>
                    <p className="cred-focus-card__issuer">{activeCert.issuer}</p>
                    <p className="cred-focus-card__note">{activeCert.note}</p>
                  </div>

                  <div className="cred-focus-card__actions">
                    <InkButton
                      href="#fullscreen"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault()
                        setLightboxIndex(activeIndex)
                      }}
                    >
                      Fullscreen
                    </InkButton>

                    {activeCert.isMultiPage && (
                      <a href={activeCert.file} download className="cred-plaque__dl link label">
                        <Download size={13} aria-hidden="true" /> PDF ({activeCert.pages}p)
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {!isSettled && (
              <p className="cred-rolling-hint label">
                Drag, scroll or press ← → to spin · pause to inspect
              </p>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Hall of Fame Scalloped Gallery Grid View */}
      {viewMode === 'grid' && (
        <div className="cred-grid-wrap" ref={gridRef}>
          <div className="cred-grid">
            {CREDENTIALS.map((cert, idx) => {
              const offsetY = idx % 3 === 1 ? '1.8rem' : idx % 3 === 2 ? '0.65rem' : '0rem'
              return (
                <article
                  key={cert.id}
                  className="cred-plaque-card"
                  style={{ '--card-offset': offsetY }}
                  onPointerMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect()
                    e.currentTarget.style.setProperty(
                      '--mx',
                      (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3)
                    )
                    e.currentTarget.style.setProperty(
                      '--my',
                      (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3)
                    )
                  }}
                  onPointerLeave={(e) => {
                    e.currentTarget.style.setProperty('--mx', '0')
                    e.currentTarget.style.setProperty('--my', '0')
                  }}
                >
                  <svg
                    className="cred-plaque-card__svg"
                    viewBox="0 0 360 460"
                    preserveAspectRatio="none"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path
                      d="M 20 2 H 340 A 18 18 0 0 0 358 20 V 440 A 18 18 0 0 0 340 458 H 20 A 18 18 0 0 0 2 440 V 20 A 18 18 0 0 0 20 2 Z"
                      fill="var(--plaque-bg, rgba(245, 244, 240, 0.9))"
                      stroke="var(--plaque-stroke, rgba(85, 85, 88, 0.45))"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M 25 8 H 335 A 16 16 0 0 0 352 25 V 435 A 16 16 0 0 0 335 452 H 25 A 16 16 0 0 0 8 435 V 25 A 16 16 0 0 0 25 8 Z"
                      stroke="var(--plaque-inner, rgba(124, 124, 122, 0.24))"
                      strokeWidth="1"
                    />
                  </svg>

                  <div className="cred-plaque-card__inner">
                    <div className="cred-plaque-card__top label">
                      <span className="cred-plaque-card__no">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>
                        {cert.category} · {cert.date}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="cred-plaque-card__frame"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Open ${cert.title} fullscreen`}
                    >
                      <img src={cert.preview} alt={`${cert.title} preview`} loading="lazy" />
                      <span className="cred-plaque-card__shadow" aria-hidden="true" />
                      <span className="cred-plaque-card__expand label">
                        <Maximize2 size={13} aria-hidden="true" /> Fullscreen
                      </span>
                    </button>

                    <div className="cred-plaque-card__body">
                      <h2 className="cred-plaque-card__title">{cert.title}</h2>
                      <p className="cred-plaque-card__issuer">{cert.issuer}</p>
                      <p className="cred-plaque-card__note">{cert.note}</p>

                      <div className="cred-plaque-card__foot">
                        <button
                          type="button"
                          className="cred-plaque-card__zoom link label"
                          onClick={() => setLightboxIndex(idx)}
                        >
                          <Maximize2 size={12} aria-hidden="true" /> View Fullscreen
                        </button>

                        {cert.isMultiPage ? (
                          <a
                            href={cert.file}
                            download
                            className="cred-mini-btn cred-mini-btn--download label"
                          >
                            <Download size={12} aria-hidden="true" /> PDF ({cert.pages} Pages)
                          </a>
                        ) : (
                          <span className="cred-page-tag label">
                            <FileText size={12} aria-hidden="true" /> 1 Page
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {/* Fullscreen Certificate Lightbox Modal */}
      {lightboxCert && (
        <div
          className="cred-lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-cert-title"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="cred-lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <div className="cred-lightbox__bar">
              <div>
                <p className="label cred-lightbox__eyebrow">
                  {lightboxCert.category} · {lightboxCert.issuer} · {lightboxCert.date}
                </p>
                <h2 className="cred-lightbox__title" id="lightbox-cert-title">
                  {lightboxCert.title}
                </h2>
              </div>

              <div className="cred-lightbox__controls">
                {lightboxCert.isMultiPage && (
                  <a href={lightboxCert.file} download className="cred-btn cred-btn--paper label">
                    <Download size={14} aria-hidden="true" /> Download Full PDF (
                    {lightboxCert.pages} Pages)
                  </a>
                )}
                <button
                  type="button"
                  className="cred-lightbox__close"
                  aria-label="Close fullscreen view"
                  onClick={() => setLightboxIndex(null)}
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="cred-lightbox__stage">
              <button
                type="button"
                className="cred-lightbox__nav cred-lightbox__nav--prev"
                aria-label="Previous credential"
                onClick={() => setLightboxIndex((i) => (i - 1 + total) % total)}
              >
                <ChevronLeft size={24} aria-hidden="true" />
              </button>

              <img
                src={lightboxCert.preview}
                alt={`${lightboxCert.title} full view`}
                className="cred-lightbox__img"
              />

              <button
                type="button"
                className="cred-lightbox__nav cred-lightbox__nav--next"
                aria-label="Next credential"
                onClick={() => setLightboxIndex((i) => (i + 1) % total)}
              >
                <ChevronRight size={24} aria-hidden="true" />
              </button>
            </div>

            <p className="cred-lightbox__caption">{lightboxCert.note}</p>
          </div>
        </div>
      )}
    </section>
  )
}
