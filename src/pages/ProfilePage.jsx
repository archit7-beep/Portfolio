import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import {
  EDUCATION_HISTORY,
  PATH_MILESTONES,
  PROFILE,
  PROFILE_TOOLS,
  SPOKEN_LANGUAGES,
} from '../data/portfolioData'
import { InkRevealText } from '../components/InkRevealText'

gsap.registerPlugin(ScrollTrigger)

// Smoothly sample a Catmull-Rom spline through control points & generate parallel outward-offset SVG paths
function sampleSpline(pts, samplesPerSeg = 18) {
  const out = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(i + 2, pts.length - 1)]
    for (let s = 0; s < (i === pts.length - 2 ? samplesPerSeg + 1 : samplesPerSeg); s++) {
      const t = s / samplesPerSeg
      const t2 = t * t
      const t3 = t2 * t
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
      const y =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
      out.push([x, y])
    }
  }
  return out
}

function buildParallelArcs(controlPts, count = 8, spacing = 7.2) {
  const base = sampleSpline(controlPts, 18)
  return Array.from({ length: count }, (_, idx) => {
    const dist = idx * spacing
    const offsetPts = base.map(([x, y], k) => {
      const prev = base[Math.max(k - 1, 0)]
      const next = base[Math.min(k + 1, base.length - 1)]
      const dx = next[0] - prev[0]
      const dy = next[1] - prev[1]
      const len = Math.hypot(dx, dy) || 1
      // Outward normal for CCW upper->left->lower arcs: (-dy, dx) or (dy, -dx)
      // Since our arcs go upper-right -> left -> lower-right (CCW in SVG y-down? Right->left is dx<0, so dy>0 means nx = dy/len > 0! We want LEFT/OUTWARD: (dy/len, -dx/len) has x>0 when dy>0... Wait: for upper leg dx<0, outward is UP (y<0), which is (+dx) rotated +90: (dy, -dx) gives dy=0, -dx>0 -> DOWN! Rotate -90 instead: (-dy, dx) gives y = dx < 0 (UP!) and at left turn dy>0 gives x = -dy < 0 (LEFT!) and lower leg dx>0 gives y = dx > 0 (DOWN!).)
      const nx = -dy / len
      const ny = dx / len
      return [x + nx * dist, y + ny * dist]
    })
    return offsetPts
      .map(([px, py], k) => `${k === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`)
      .join(' ')
  })
}

// Parallel Zen karesansui raked-sand arcs sweeping outward around the 3 sumi-e boulders in zen-rocks.jpg (800x450)
function ZenGardenSvg() {
  // Arc 1: wraps outward around Rock 1 (center ~240,140) without colliding into Rock 2
  const arc1 = buildParallelArcs(
    [
      [545, 52],
      [355, 78],
      [238, 86],
      [156, 124],
      [166, 158],
      [265, 166],
      [395, 146],
    ],
    7,
    5.4
  )

  // Arc 2: wraps cleanly below Arc 1 around Rock 2 (center ~455,208)
  const arc2 = buildParallelArcs(
    [
      [405, 228],
      [318, 236],
      [276, 258],
      [345, 280],
      [475, 274],
      [580, 248],
    ],
    7,
    5.4
  )

  // Arc 3: sweeps cleanly below Arc 2 around Rock 3 (center ~612,330)
  const arc3 = buildParallelArcs(
    [
      [582, 316],
      [492, 336],
      [438, 374],
      [498, 412],
      [645, 418],
      [796, 402],
    ],
    7,
    5.4
  )

  return (
    <svg
      className="prof-zen__svg"
      viewBox="0 0 800 450"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Concentric raked sand waves drawn live on page enter */}
      <g className="zen-rake-group">
        {arc1.map((d, idx) => (
          <path
            key={`a1-${idx}`}
            className="zen-rake-line"
            d={d}
            stroke="#adb2bd"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity={0.78 - idx * 0.035}
          />
        ))}
        {arc2.map((d, idx) => (
          <path
            key={`a2-${idx}`}
            className="zen-rake-line"
            d={d}
            stroke="#adb2bd"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity={0.8 - idx * 0.035}
          />
        ))}
        {arc3.map((d, idx) => (
          <path
            key={`a3-${idx}`}
            className="zen-rake-line"
            d={d}
            stroke="#adb2bd"
            strokeWidth="1.55"
            strokeLinecap="round"
            opacity={0.8 - idx * 0.035}
          />
        ))}
      </g>

      {/* Transparent RGBA sumi-e boulders + sage watercolor moss locked in exact 800x450 SVG space */}
      <image
        className="zen-boulders-img"
        href="/assets/profile-page/zen-rocks.webp"
        x="0"
        y="0"
        width="800"
        height="450"
        preserveAspectRatio="xMidYMid slice"
      />
    </svg>
  )
}

export function ProfilePage({ onNavigate }) {
  const pageRef = useRef(null)

  useEffect(() => {
    const el = pageRef.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = gsap.context(() => {
      // 1. Page-enter pattern-draw animation along Zen karesansui sand waves
      const lines = Array.from(el.querySelectorAll('.zen-rake-line'))
      lines.forEach((line) => {
        const len = typeof line.getTotalLength === 'function' ? line.getTotalLength() : 620
        gsap.set(line, {
          strokeDasharray: len,
          strokeDashoffset: len,
        })
      })

      const enterTl = gsap.timeline({ delay: 0.12 })
      enterTl.to(lines, {
        strokeDashoffset: 0,
        duration: 1.75,
        ease: 'power2.inOut',
        stagger: { each: 0.045, from: 'start' },
      })

      enterTl.from(
        '.zen-boulders-img',
        {
          scale: 0.94,
          opacity: 0,
          transformOrigin: '60% 55%',
          duration: 1.15,
          ease: 'power3.out',
        },
        0.22
      )

      // 2. Scroll parallax on Hero Zen sand garden
      gsap.to('.prof-hero__zen', {
        y: 34,
        ease: 'none',
        scrollTrigger: {
          trigger: '.prof-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      // 3. Dark Path So Far band — draw column hairlines & reveal 2024 / 2025 / 2026 columns
      gsap.from('.prof-method__col', {
        y: 32,
        opacity: 0,
        duration: 0.9,
        stagger: 0.16,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.prof-method__cols', start: 'top 84%', once: true },
      })

      gsap.from('.prof-method__hairline', {
        scaleY: 0,
        transformOrigin: 'top center',
        duration: 1.1,
        stagger: 0.16,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.prof-method__cols', start: 'top 84%', once: true },
      })

      gsap.to('.prof-method__bamboo', {
        y: 26,
        rotation: -1.5,
        ease: 'none',
        scrollTrigger: {
          trigger: '.prof-method',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })

      // 4. Lower split bands — float ink illustrations & reveal detail groups
      el.querySelectorAll('.prof-split').forEach((section) => {
        const art = section.querySelector('.prof-split__art')
        const items = section.querySelectorAll('.prof-split__item')

        if (art) {
          gsap.from(art, {
            y: 28,
            opacity: 0,
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 82%', once: true },
          })
        }

        if (items.length) {
          gsap.from(items, {
            y: 20,
            opacity: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 78%', once: true },
          })
        }
      })

      ScrollTrigger.refresh()
    }, pageRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="prof-page" ref={pageRef} aria-labelledby="profile-page-title">
      {/* 1. Zen Sand Garden Hero */}
      <header className="prof-hero">
        <div className="prof-hero__copy">
          <a
            href="/"
            className="prof-hero__back label link"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('/')
            }}
          >
            <ArrowLeft size={14} aria-hidden="true" /> Home
          </a>

          <p className="label prof-hero__eyebrow">
            {PROFILE.role.toUpperCase()} · {PROFILE.location.toUpperCase()}
          </p>

          <InkRevealText as="h1" className="prof-hero__title" id="profile-page-title" immediate>
            Three years growing between code and AI
          </InkRevealText>

          <InkRevealText as="p" className="prof-hero__lead" immediate delay={0.18}>
            I&apos;m {PROFILE.name}. I started programming with C and C++ in 2024, began my B.E. /
            B.Tech in Artificial Intelligence &amp; Machine Learning in 2025, and today focus on
            backend services, cloud architecture, and applied machine learning.
          </InkRevealText>
        </div>

        <div className="prof-hero__zen" aria-hidden="true">
          <ZenGardenSvg />
        </div>
      </header>

      {/* 2. Dark Charcoal Band — The Path So Far (2024, 2025, 2026) */}
      <section className="prof-method" aria-labelledby="path-band-title">
        <div className="prof-method__bamboo" aria-hidden="true">
          <img src="/assets/profile-page/bamboo-dark.webp" alt="" loading="lazy" decoding="async" />
        </div>

        <div className="prof-method__inner">
          <div className="prof-method__head">
            <div>
              <p className="label prof-method__eyebrow">JOURNEY</p>
              <InkRevealText as="h2" className="prof-method__title" id="path-band-title" start="top 84%">
                The path so far
              </InkRevealText>
            </div>
            <InkRevealText as="p" className="prof-method__intro" start="top 84%">
              Three years, step by step — moving from foundational systems syntax to engineering
              theory, hackathons, and deployed production software.
            </InkRevealText>
          </div>

          <div className="prof-method__cols">
            {PATH_MILESTONES.map((step, idx) => (
              <article key={step.year} className="prof-method__col">
                <span className="prof-method__hairline" aria-hidden="true" />
                <h3 className="prof-method__spine">{step.year}</h3>
                <div className="prof-method__body">
                  <p>{step.summary}</p>
                  {idx === PATH_MILESTONES.length - 1 && (
                    <a
                      href="/projects"
                      className="prof-method__cta link"
                      onClick={(e) => {
                        e.preventDefault()
                        onNavigate('/projects')
                      }}
                    >
                      Explore all 12 projects <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Tools and Skills Split Band */}
      <section className="prof-split" aria-labelledby="tools-band-title">
        <div className="prof-split__inner prof-split__inner--ruled">
          <div className="prof-split__art">
            <img src="/assets/profile-page/tools-jar.webp" alt="Ink brush and drafting tools jar" loading="lazy" decoding="async" />
          </div>

          <div className="prof-split__head">
            <p className="label prof-split__eyebrow">TOOLS</p>
            <InkRevealText as="h2" className="prof-split__title" id="tools-band-title" start="top 84%">
              Tools and skills
            </InkRevealText>
          </div>

          <div className="prof-split__list">
            {PROFILE_TOOLS.map((item) => (
              <div key={item.heading} className="prof-split__item">
                <p className="label prof-split__item-label">{item.heading}</p>
                <p className="prof-split__item-copy">{item.text}</p>
              </div>
            ))}
            <div className="prof-split__item">
              <a
                href="/projects"
                className="prof-split__link link"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate('/projects')
                }}
              >
                All projects <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Education and Training Split Band */}
      <section className="prof-split" aria-labelledby="education-band-title">
        <div className="prof-split__inner">
          <div className="prof-split__art prof-split__art--books">
            <img
              src="/assets/profile-page/books-lantern.webp"
              alt="Stacked books beside a warm washi paper lantern"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="prof-split__head">
            <p className="label prof-split__eyebrow">STUDIES</p>
            <InkRevealText as="h2" className="prof-split__title" id="education-band-title" start="top 84%">
              Education and training
            </InkRevealText>
          </div>

          <div className="prof-split__list">
            {EDUCATION_HISTORY.map((edu) => (
              <div key={edu.eyebrow} className="prof-split__item">
                <p className="label prof-split__item-label">{edu.eyebrow}</p>
                <h3 className="prof-split__item-title">{edu.title}</h3>
                <p className="prof-split__item-note">{edu.note}</p>
              </div>
            ))}

            <div className="prof-split__item">
              <p className="label prof-split__item-label">LANGUAGES</p>
              <p className="prof-split__item-copy">{SPOKEN_LANGUAGES}</p>
            </div>
          </div>
        </div>
      </section>
    </section>
  )
}
