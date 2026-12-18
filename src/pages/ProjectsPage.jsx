import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowLeft,
  ArrowUpRight,
  Brain,
  Code2,
  Cpu,
  Github,
  LayoutGrid,
  Smartphone,
  Terminal,
} from 'lucide-react'
import { ALL_REPOSITORIES } from '../data/portfolioData'
import { InkRevealText } from '../components/InkRevealText'
import { InkWashImage } from '../components/InkWashImage'

gsap.registerPlugin(ScrollTrigger)

const FILTER_OPTIONS = [
  { id: 'All', label: 'All (12)', icon: LayoutGrid },
  { id: 'Python', label: 'Python & FastAPI', icon: Cpu },
  { id: 'AI', label: 'AI / Vision', icon: Brain },
  { id: 'TypeScript', label: 'Web & Cloud', icon: Code2 },
  { id: 'C++', label: 'C++ Systems', icon: Terminal },
  { id: 'Kotlin', label: 'Kotlin (Side)', icon: Smartphone },
]

// Smooth concave scalloped plaque border & translucent paper backing (Japanese ema frame)
function ScallopFrameBorder() {
  return (
    <svg
      className="scallop-card__svg-border"
      viewBox="0 0 360 440"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M 22 2 H 338 A 20 20 0 0 0 358 22 V 418 A 20 20 0 0 0 338 438 H 22 A 20 20 0 0 0 2 418 V 22 A 20 20 0 0 0 22 2 Z"
        fill="var(--plaque-bg, rgba(241, 241, 239, 0.9))"
        stroke="var(--plaque-stroke, rgba(90, 90, 92, 0.52))"
        strokeWidth="1.2"
      />
      <path
        d="M 26 8 H 334 A 18 18 0 0 0 352 26 V 414 A 18 18 0 0 0 334 432 H 26 A 18 18 0 0 0 8 414 V 26 A 18 18 0 0 0 26 8 Z"
        stroke="var(--plaque-inner, rgba(124, 124, 122, 0.28))"
        strokeWidth="1"
      />
    </svg>
  )
}

function CardInkMotif({ index }) {
  const variant = index % 3
  return (
    <svg
      className="scallop-card__motif"
      viewBox="0 0 260 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {variant === 0 && (
        <>
          <path d="M18 66 Q 65 40 115 58 T 242 52" stroke="currentColor" strokeWidth="1.1" opacity="0.35" />
          <path d="M148 60 L168 32 L186 46 L206 24 L232 60 Z" fill="currentColor" opacity="0.2" />
          <path d="M40 62 C52 50, 68 50, 78 62" stroke="currentColor" strokeWidth="1.3" opacity="0.38" />
        </>
      )}
      {variant === 1 && (
        <>
          <path d="M12 62 Q 90 52 155 62 T 248 56" stroke="currentColor" strokeWidth="1.1" opacity="0.3" />
          <path
            d="M158 58 L158 38 M150 42 L166 42 M153 34 L163 34 M146 49 L170 49"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.4"
          />
          <circle cx="96" cy="30" r="10" fill="currentColor" opacity="0.09" />
        </>
      )}
      {variant === 2 && (
        <>
          <path d="M24 58 C58 44, 94 44, 128 58" stroke="currentColor" strokeWidth="1.4" opacity="0.35" />
          <path d="M120 62 Q 170 50 240 62" stroke="currentColor" strokeWidth="1.1" opacity="0.3" />
          <path
            d="M66 46 L70 28 M70 35 L82 30 M70 37 L58 32"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.42"
          />
        </>
      )}
    </svg>
  )
}

function RepoBlueprint({ repo }) {
  const isCpp = repo.language === 'C++'
  return (
    <div className={`repo-blueprint ${isCpp ? 'repo-blueprint--dark' : ''}`}>
      <div className="repo-blueprint__top">
        <span className="label">{repo.language || 'System'}</span>
        <span className="repo-blueprint__dot" />
      </div>
      <div className="repo-blueprint__title">{repo.name}</div>
      <div className="repo-blueprint__code">
        {repo.topics?.slice(0, 3).map((t) => (
          <span key={t}>#{t}</span>
        ))}
      </div>
    </div>
  )
}

export function ProjectsPage({ activeFilter, onFilterChange, onNavigate }) {
  const pageRef = useRef(null)

  const filteredRepos = useMemo(() => {
    if (!activeFilter || activeFilter === 'All') return ALL_REPOSITORIES
    if (activeFilter === 'AI') {
      return ALL_REPOSITORIES.filter((r) =>
        r.topics.some((t) => /ocr|vision|groq|ai|opencv|colorimetry/i.test(t))
      )
    }
    if (activeFilter === 'Python') {
      return ALL_REPOSITORIES.filter(
        (r) =>
          r.language === 'Python' ||
          r.topics.some((t) => /python|fastapi|flask/i.test(t))
      )
    }
    return ALL_REPOSITORIES.filter((r) => r.language === activeFilter)
  }, [activeFilter])

  useEffect(() => {
    const el = pageRef.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = gsap.context(() => {
      // Hero canopy entrance + gentle scroll parallax across scenic layers
      gsap.from('.erga-canopy', {
        y: 35,
        opacity: 0,
        duration: 1.0,
        ease: 'power3.out',
      })

      gsap.to('.erga-scenery__hills', {
        yPercent: 22,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '40% top',
          scrub: true,
        },
      })

      gsap.to('.erga-canopy', {
        y: -70,
        scale: 1.04,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '45% top',
          scrub: true,
        },
      })

      gsap.fromTo(
        '.erga-midwash',
        { y: 50 },
        {
          y: -50,
          ease: 'none',
          scrollTrigger: {
            trigger: '.erga-midwash',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      )

      gsap.fromTo(
        '.erga-meadow',
        { y: 60 },
        {
          y: -45,
          ease: 'none',
          scrollTrigger: {
            trigger: '.erga-meadow',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      )

      // Scroll-scrubbed staggered float & subtle sway on each hanging card
      el.querySelectorAll('.scallop-card').forEach((card, i) => {
        const col = i % 3
        const yFrom = col === 1 ? 48 : col === 2 ? 24 : 10
        const yTo = col === 1 ? -32 : col === 2 ? -14 : 6
        const tilt = col === 0 ? -0.8 : col === 1 ? 0.6 : 0.9

        gsap.fromTo(
          card,
          { y: yFrom, rotation: -tilt },
          {
            y: yTo,
            rotation: tilt,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          }
        )
      })

      ScrollTrigger.refresh()
    }, pageRef)

    return () => ctx.revert()
  }, [filteredRepos])

  const handleCardTilt = (e) => {
    const card = e.currentTarget
    const r = card.getBoundingClientRect()
    const mx = ((e.clientX - r.left) / r.width) * 2 - 1
    const my = ((e.clientY - r.top) / r.height) * 2 - 1
    card.style.setProperty('--mx', mx.toFixed(3))
    card.style.setProperty('--my', my.toFixed(3))
  }

  const resetCardTilt = (e) => {
    e.currentTarget.style.setProperty('--mx', '0')
    e.currentTarget.style.setProperty('--my', '0')
  }

  return (
    <section className="erga-page" ref={pageRef} aria-labelledby="projects-page-title">
      {/* Full-height scenic layers covering all 4 rows of cards */}
      <div className="erga-scenery" aria-hidden="true">
        <div className="erga-scenery__hills">
          <img src="/assets/scene/far.webp" alt="" decoding="async" />
        </div>
        <div className="erga-canopy">
          <img src="/assets/projects-scene/canopy.webp" alt="" decoding="async" />
        </div>
        <div className="erga-midwash">
          <img src="/assets/scene/mid.webp" alt="" className="erga-midwash__mist" loading="lazy" decoding="async" />
          <img src="/assets/works/twig-1.webp" alt="" className="erga-midwash__twig" loading="lazy" decoding="async" />
        </div>
        <div className="erga-meadow">
          <img src="/assets/projects-scene/steps.webp" alt="" loading="lazy" decoding="async" />
        </div>
        <div className="erga-reeds">
          <img src="/assets/projects-scene/reeds.webp" alt="" loading="lazy" decoding="async" />
        </div>
      </div>

      {/* Hero Header */}
      <header className="erga-hero">
        <a
          href="/"
          className="erga-hero__back label link"
          onClick={(e) => {
            e.preventDefault()
            onNavigate('/')
          }}
        >
          <ArrowLeft size={14} aria-hidden="true" /> Home
        </a>

        <div className="erga-hero__grid">
          <InkRevealText as="p" className="erga-hero__side erga-hero__side--left" immediate>
            Engineering with a clear purpose behind every build
          </InkRevealText>

          <InkRevealText as="h1" className="erga-hero__title" id="projects-page-title" immediate>
            Work
          </InkRevealText>

          <div className="erga-hero__side erga-hero__side--right">
            <InkRevealText as="p" immediate delay={0.18}>
              All {ALL_REPOSITORIES.length} original repositories from GitHub.
            </InkRevealText>
            <p className="erga-hero__sub">
              Python services, cloud-ready apps, AI vision models, and C++ systems.
            </p>
          </div>
        </div>
      </header>

      {/* Hanging Scalloped Frames */}
      <div className="erga-gallery">
        <div className="erga-gallery__grid">
          {filteredRepos.map((repo, idx) => {
            const dropOffset = idx % 3 === 1 ? '2rem' : idx % 3 === 2 ? '0.75rem' : '0rem'
            return (
              <article
                key={repo.name}
                className="scallop-card"
                style={{ '--drop-offset': dropOffset }}
                onPointerMove={handleCardTilt}
                onPointerLeave={resetCardTilt}
              >
                <span className="scallop-card__cord" aria-hidden="true" />

                <div className="scallop-card__frame">
                  <ScallopFrameBorder />

                  <a
                    className="scallop-card__media"
                    href={repo.live || repo.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {repo.image ? (
                      <InkWashImage
                        src={repo.image}
                        alt={`${repo.name} preview`}
                        origin={[0.5, 0.1]}
                        seed={idx * 1.9 + 1.3}
                        triggerStart="top 92%"
                      />
                    ) : (
                      <RepoBlueprint repo={repo} />
                    )}
                    <span className="scallop-card__shadow" aria-hidden="true" />
                  </a>

                  <div className="scallop-card__text">
                    <h2 className="scallop-card__name">
                      <a href={repo.github} target="_blank" rel="noopener noreferrer">
                        {repo.name}
                      </a>
                    </h2>
                    <p className="scallop-card__kind label">
                      {repo.language || 'SYSTEM'} · {repo.topics[0] || repo.updated}
                    </p>
                    <p className="scallop-card__desc">{repo.description}</p>
                    <div className="scallop-card__links">
                      <a
                        className="link label"
                        href={repo.github}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        GitHub <Github size={12} aria-hidden="true" />
                      </a>
                      {repo.live && (
                        <a
                          className="link label"
                          href={repo.live}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Live <ArrowUpRight size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  <CardInkMotif index={idx} />
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Centered closing statement over the lakeside reeds */}
      <div className="erga-note">
        <InkRevealText as="p" start="top 86%">
          Every system has a clear job. One verifies packaging compliance in milliseconds, another
          seals forensic evidence or simulates city traffic.
        </InkRevealText>
        <InkRevealText as="p" start="top 86%">
          Behind every card sits clean code, practical architecture, and a live repository ready to
          explore.
        </InkRevealText>
      </div>

      {/* Floating Vertical Filter Pill Dock */}
      <aside className="erga-dock" aria-label="Filter projects by stack">
        {FILTER_OPTIONS.map((opt, idx) => {
          const Icon = opt.icon
          const isActive = activeFilter === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              title={opt.label}
              aria-label={opt.label}
              aria-pressed={isActive}
              className={`erga-dock__btn ${idx === 0 ? 'erga-dock__btn--all' : ''} ${
                isActive ? 'is-active' : ''
              }`}
              onClick={() => onFilterChange(opt.id)}
            >
              <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
              <span className="erga-dock__tip label">{opt.label}</span>
            </button>
          )
        })}
      </aside>
    </section>
  )
}
