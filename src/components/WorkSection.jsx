import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, Cpu, Github, Globe, Network, ScanLine, ShieldCheck } from 'lucide-react'
import { FEATURED_PROJECTS } from '../data/portfolioData'
import { InkButton } from './InkButton'
import { InkRevealText } from './InkRevealText'
import { InkWashImage } from './InkWashImage'
import { PassageFlyers } from './PassageFlyers'

gsap.registerPlugin(ScrollTrigger)

const BLOOM_COORDS = {
  a: [
    { x: '28.6%', y: '16.8%', w: '3.0%', r: 29 },
    { x: '34.2%', y: '16.9%', w: '2.7%', r: 74 },
    { x: '37.0%', y: '18.0%', w: '3.2%', r: 99 },
    { x: '61.2%', y: '23.8%', w: '3.3%', r: -1 },
    { x: '63.8%', y: '34.8%', w: '2.6%', r: 54 },
    { x: '93.2%', y: '32.3%', w: '3.0%', r: 44 },
    { x: '41.3%', y: '70.3%', w: '3.1%', r: 109 },
    { x: '37.3%', y: '73.8%', w: '2.7%', r: 164 },
    { x: '65.3%', y: '76.2%', w: '2.8%', r: 124 },
    { x: '72.2%', y: '85.0%', w: '3.2%', r: 104 },
  ],
  b: [
    { x: '22.5%', y: '38.5%', w: '2.7%', r: 24 },
    { x: '29.7%', y: '26.6%', w: '3.0%', r: 14 },
    { x: '31.4%', y: '23.6%', w: '2.7%', r: 39 },
    { x: '34.6%', y: '32.6%', w: '2.6%', r: 99 },
    { x: '37.9%', y: '20.8%', w: '3.2%', r: 69 },
    { x: '61.3%', y: '14.6%', w: '3.2%', r: -46 },
    { x: '65.3%', y: '16.5%', w: '3.0%', r: -1 },
    { x: '54.0%', y: '76.9%', w: '3.1%', r: -96 },
    { x: '61.6%', y: '74.0%', w: '2.8%', r: 184 },
  ],
  c: [
    { x: '30.2%', y: '15.0%', w: '2.8%', r: 9 },
    { x: '32.2%', y: '13.0%', w: '2.6%', r: 34 },
    { x: '38.0%', y: '16.9%', w: '3.1%', r: 79 },
    { x: '54.6%', y: '33.6%', w: '3.2%', r: 19 },
    { x: '60.6%', y: '30.5%', w: '2.8%', r: 54 },
    { x: '63.4%', y: '30.6%', w: '3.0%', r: 94 },
    { x: '90.8%', y: '44.2%', w: '3.0%', r: 39 },
    { x: '84.7%', y: '85.0%', w: '2.8%', r: 194 },
    { x: '88.1%', y: '92.0%', w: '2.7%', r: 179 },
  ],
}

const RIPPLE_IMGS = [1, 2, 3].map((i) => `/assets/works/ripple-${i}.webp`)

function ProjectIcon({ name }) {
  const props = { className: 'icon work-info__icon', strokeWidth: 1.6, 'aria-hidden': true }
  switch (name) {
    case 'scan':
      return <ScanLine {...props} />
    case 'shield':
      return <ShieldCheck {...props} />
    case 'cpu':
      return <Cpu {...props} />
    case 'network':
      return <Network {...props} />
    default:
      return <Globe {...props} />
  }
}

function PassageItem({ project, index, hoveredCard, onTilt, onReset }) {
  const passageRef = useRef(null)
  const trunkRef = useRef(null)
  const cardRef = useRef(null)
  const blooms = BLOOM_COORDS[project.trunkVariant] || BLOOM_COORDS.a
  const isLeft = project.align === 'left'

  useEffect(() => {
    const passage = passageRef.current
    const trunk = trunkRef.current
    const card = cardRef.current
    if (!passage || !trunk || !card) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = gsap.context(() => {
      const rulesH = card.querySelectorAll('.work-card__rule--t, .work-card__rule--m, .work-card__rule--b')
      const rulesV = card.querySelectorAll('.work-card__rule--l, .work-card__rule--r')
      const bloomsEls = [...trunk.querySelectorAll('.bloom')]
      const sprigs = [...trunk.querySelectorAll('.sprig')]

      // Sort blossoms in the direction the branch grows (left->right or right->left)
      bloomsEls.sort((a, b) => {
        const ax = parseFloat(a.style.getPropertyValue('--x'))
        const bx = parseFloat(b.style.getPropertyValue('--x'))
        return isLeft ? bx - ax : ax - bx
      })

      // Initial state: branch un-grown, all leaves/blossoms black sumi-e ink buds
      gsap.set(trunk, { '--grow': '8%' })
      gsap.set(bloomsEls, {
        scale: 0.6,
        filter: 'grayscale(1) brightness(0.14) contrast(1.4)',
      })
      gsap.set(sprigs, {
        scale: 0.72,
        filter: 'grayscale(1) brightness(0.22) contrast(1.3)',
      })
      gsap.set(rulesH, { scaleX: 0 })
      gsap.set(rulesV, { scaleY: 0 })

      // 1. Scroll-scrubbed branch sweep + black-ink -> pink sakura bloom along the branch!
      const branchTl = gsap.timeline({
        scrollTrigger: {
          trigger: passage,
          start: 'top 86%',
          end: 'bottom 42%',
          scrub: 0.75,
        },
      })

      branchTl
        .fromTo(trunk, { y: '6svh' }, { y: '-5svh', ease: 'none' }, 0)
        .to(trunk, { '--grow': '100%', duration: 0.55, ease: 'power1.out' }, 0)

      bloomsEls.forEach((bloom, idx) => {
        const [, half, open] = bloom.querySelectorAll('img')
        const at = 0.08 + (idx / Math.max(1, bloomsEls.length)) * 0.58

        // Transition from tiny black ink silhouette -> full pink sakura blossom
        branchTl.to(
          bloom,
          {
            scale: 1,
            filter: 'grayscale(0) brightness(1) contrast(1)',
            duration: 0.28,
            ease: 'power2.out',
          },
          at
        )
        if (half && open) {
          branchTl.to(half, { opacity: 1, duration: 0.08 }, at + 0.05)
          branchTl.to(open, { opacity: 1, duration: 0.12 }, at + 0.12)
        }
      })

      sprigs.forEach((sprig, idx) => {
        branchTl.to(
          sprig,
          {
            scale: 1,
            filter: 'grayscale(0) brightness(1) contrast(1)',
            duration: 0.3,
            ease: 'power2.out',
          },
          0.16 + idx * 0.1
        )
      })

      // 2. Card frame rules & entrance reveal
      const cardTl = gsap.timeline({
        scrollTrigger: {
          trigger: passage,
          start: 'top 80%',
          once: true,
        },
      })

      cardTl
        .from(card, { y: 22, opacity: 0, duration: 0.75, ease: 'power3.out' }, 0)
        .to(rulesH, { scaleX: 1, duration: 0.7, stagger: 0.07, ease: 'power3.out' }, 0.12)
        .to(rulesV, { scaleY: 1, duration: 0.7, stagger: 0.07, ease: 'power3.out' }, 0.22)

      // Gentle ambient sway on sprigs & moss
      trunk.querySelectorAll('.sprig, .moss').forEach((el) => {
        gsap.to(el, {
          rotation: gsap.utils.random(-3, 3),
          duration: gsap.utils.random(2.8, 4.4),
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
        })
      })
    }, passageRef)

    return () => ctx.revert()
  }, [isLeft])

  return (
    <article
      ref={passageRef}
      className={`passage ${isLeft ? 'passage--l' : 'passage--r'}`}
      aria-labelledby={`work-${project.id}`}
    >
      <div className="passage__stage">
        <div className="trunk" aria-hidden="true" ref={trunkRef}>
          <img
            className="trunk__img"
            src={`/assets/works/trunk-wide-${project.trunkVariant}.webp`}
            alt=""
            loading="lazy"
            decoding="async"
          />
          {blooms.map((b, idx) => (
            <span
              key={idx}
              className="bloom"
              style={{
                '--x': b.x,
                '--y': b.y,
                '--w': b.w,
                transform: `translate(-50%, -50%) rotate(${b.r}deg)`,
              }}
            >
              <img src="/assets/works/blossom-bud.webp" alt="" loading="lazy" />
              <img src="/assets/works/blossom-half.webp" alt="" loading="lazy" />
              <img src="/assets/works/blossom-open.webp" alt="" loading="lazy" />
            </span>
          ))}
          <img
            className="sprig"
            src="/assets/works/cluster-1.webp"
            alt=""
            style={{ '--x': '47.8%', '--y': '43.9%', '--w': '5.8%' }}
            loading="lazy"
          />
          <img
            className="sprig"
            src="/assets/works/cluster-2.webp"
            alt=""
            style={{ '--x': '76.0%', '--y': '52.0%', '--w': '5.2%' }}
            loading="lazy"
          />
          <img
            className="moss"
            src="/assets/works/moss-1.webp"
            alt=""
            style={{ '--x': '50.0%', '--y': '64.0%', '--w': '2.5%' }}
            loading="lazy"
          />
        </div>

        <div className="work-card" ref={cardRef}>
          <span className="work-card__rule work-card__rule--t" aria-hidden="true" />
          <span className="work-card__rule work-card__rule--b" aria-hidden="true" />
          <span className="work-card__rule work-card__rule--l" aria-hidden="true" />
          <span className="work-card__rule work-card__rule--r" aria-hidden="true" />
          <span className="work-card__rule work-card__rule--m" aria-hidden="true" />

          <a
            className={`work-media work-media--mock is-whole ${
              hoveredCard === project.id ? 'is-tilting' : ''
            }`}
            href={project.live || project.github}
            target="_blank"
            rel="noopener noreferrer"
            onPointerMove={(e) => onTilt(e, project.id)}
            onPointerLeave={onReset}
            aria-label={`Open ${project.title}`}
          >
            {project.image ? (
              <div className="work-depth work-depth--shot">
                <InkWashImage
                  src={project.image}
                  alt={`${project.title} preview`}
                  className="work-depth__mid"
                  origin={isLeft ? [0.94, 0.08] : [0.06, 0.08]}
                  seed={index * 3.7 + 1.4}
                  triggerStart="top 84%"
                />
              </div>
            ) : (
              <div className="work-depth work-depth--terminal">
                <div className="terminal-mock">
                  <div className="terminal-mock__head">
                    <span>{project.blueprint?.code}</span>
                    <span>{project.blueprint?.metricA}</span>
                  </div>
                  <div className="terminal-mock__title">{project.title}</div>
                  <div className="terminal-mock__lines">
                    {project.blueprint?.lines.map((line) => (
                      <code key={line}>{line}</code>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <span className="work-media__shadow" aria-hidden="true" />
          </a>

          <div className="work-info">
            <div className="work-info__head">
              <ProjectIcon name={project.icon} />
              <p className="label work-info__kind">{project.kind}</p>
            </div>
            <h3 className="work-info__title" id={`work-${project.id}`}>
              <a href={project.live || project.github} target="_blank" rel="noopener noreferrer">
                {project.title}
              </a>
            </h3>
            <InkRevealText as="p" className="work-info__desc" start="top 90%">
              {project.description}
            </InkRevealText>
            <ul className="work-info__tags">
              {project.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>

          <div className="work-card__actions">
            <InkButton
              href={project.github}
              external
              className="work-card__cta"
              icon={<Github className="icon" strokeWidth={1.8} aria-hidden="true" />}
            >
              Source on GitHub
            </InkButton>
            {project.live && (
              <a
                className="work-card__live label"
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
              >
                Live <ArrowUpRight className="icon" size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <PassageFlyers index={index} trunkRef={trunkRef} cardRef={cardRef} align={project.align} />
      </div>
    </article>
  )
}

export function WorkSection({ onNavigate }) {
  const pondRef = useRef(null)
  const branchRef = useRef(null)
  const [hoveredCard, setHoveredCard] = useState(null)

  useEffect(() => {
    const pond = pondRef.current
    if (!pond) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const strips = [...pond.querySelectorAll('.pond__strip')]
    const wavePower = { v: 0.2 }

    const updateWave = (time) => {
      const amp = 1.4 + wavePower.v * 4.5
      strips.forEach((s, idx) => {
        const k = (idx + 1) / strips.length
        const tx =
          amp *
          (0.35 + k) *
          (Math.sin(time * 1.3 + idx * 0.9) + 0.5 * Math.sin(time * 0.7 - idx * 1.7))
        s.style.transform = `translateX(${tx.toFixed(2)}px)`
      })
    }

    updateWave(0.6)
    if (reduced) return

    let active = false
    let dropTimer = null

    const spawnRing = (x, y) => {
      const ring = document.createElement('span')
      ring.className = 'pond__ring'
      ring.innerHTML = RIPPLE_IMGS.map((src) => `<img src="${src}" alt="">`).join('')
      ring.style.left = `${x}px`
      ring.style.top = `${y}px`
      pond.appendChild(ring)

      const [r1, r2, r3] = ring.children
      gsap
        .timeline({ onComplete: () => ring.remove() })
        .fromTo(
          ring,
          { xPercent: -50, yPercent: -50, scaleX: 0.35, scaleY: 0.2 },
          { scaleX: 1.15, scaleY: 0.7, duration: 4.2, ease: 'power1.out' },
          0
        )
        .to(r1, { opacity: 1, duration: 0.35 }, 0)
        .to(r1, { opacity: 0, duration: 1.0 }, 1.0)
        .to(r2, { opacity: 1, duration: 1.0 }, 1.0)
        .to(r2, { opacity: 0, duration: 1.0 }, 2.0)
        .to(r3, { opacity: 1, duration: 1.0 }, 2.0)
        .to(r3, { opacity: 0, duration: 1.0 }, 3.0)
    }

    const dropPetal = () => {
      if (!active) return
      const rect = pond.getBoundingClientRect()
      const startX = rect.width * (0.68 + Math.random() * 0.14)
      const startY = rect.height * 0.2
      const endX = rect.width * (0.32 + Math.random() * 0.45)
      const endY = rect.height * (0.45 + Math.random() * 0.16)

      const petal = document.createElement('img')
      petal.className = 'pond__fall'
      petal.src = `/assets/works/petal-${1 + Math.floor(Math.random() * 5)}.webp`
      petal.alt = ''
      pond.appendChild(petal)

      gsap.set(petal, { x: startX, y: startY, xPercent: -50, yPercent: -50, rotation: Math.random() * 360 })
      gsap
        .timeline({ onComplete: () => petal.remove() })
        .to(petal, { y: endY, duration: 2.2, ease: 'none' }, 0)
        .to(petal, { x: endX, duration: 2.2, ease: 'sine.inOut' }, 0)
        .to(petal, { rotation: '+=180', duration: 2.2, ease: 'none' }, 0)
        .call(() => spawnRing(endX, endY), null, 2.2)
        .to(petal, { opacity: 0, duration: 1.4, ease: 'none' }, 2.6)

      dropTimer = setTimeout(dropPetal, 2800 + Math.random() * 1800)
    }

    const branchTween = branchRef.current
      ? gsap.to(branchRef.current, {
          rotation: '-=2.6',
          duration: 3.5,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
          paused: true,
        })
      : null

    const tick = () => updateWave(gsap.ticker.time)

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !active) {
        active = true
        gsap.ticker.add(tick)
        branchTween?.play()
        gsap.to(wavePower, { v: 1, duration: 1.5, yoyo: true, repeat: 1 })
        dropTimer = setTimeout(dropPetal, 700)
      } else if (!entry.isIntersecting && active) {
        active = false
        gsap.ticker.remove(tick)
        branchTween?.pause()
        clearTimeout(dropTimer)
      }
    })

    io.observe(pond)

    return () => {
      active = false
      io.disconnect()
      gsap.ticker.remove(tick)
      branchTween?.kill()
      clearTimeout(dropTimer)
    }
  }, [])

  const handleCardTilt = (e, id) => {
    const media = e.currentTarget
    const rect = media.getBoundingClientRect()
    const mx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const my = ((e.clientY - rect.top) / rect.height) * 2 - 1
    media.style.setProperty('--mx', mx.toFixed(3))
    media.style.setProperty('--my', my.toFixed(3))
    setHoveredCard(id)
  }

  const resetCardTilt = (e) => {
    e.currentTarget.style.setProperty('--mx', '0')
    e.currentTarget.style.setProperty('--my', '0')
    setHoveredCard(null)
  }

  const kanji = '作品'
  const stripCount = 12
  const stripSize = 100 / stripCount

  return (
    <section className="works" id="work" aria-labelledby="works-title">
      <header className="chapter">
        <InkRevealText as="h2" className="chapter__title" id="works-title" start="top 84%">
          Work
        </InkRevealText>
        <InkRevealText as="p" className="chapter__intro" start="top 84%">
          Selected builds spanning computer vision, cryptographic forensics, smart-city simulation,
          and full-stack web products.
        </InkRevealText>

        <div className="pond" aria-hidden="true" ref={pondRef}>
          <img
            className="pond__water"
            src="/assets/works/pond-band.webp"
            alt=""
            loading="lazy"
            decoding="async"
          />
          <div className="pond__reflection" lang="ja">
            <span>
              {Array.from({ length: stripCount }, (_, idx) => (
                <span
                  key={idx}
                  className="pond__strip"
                  style={{
                    clipPath: `inset(${Math.max(0, 100 - (idx + 1) * stripSize - 0.4)}% 0 ${Math.max(
                      0,
                      idx * stripSize - 0.4
                    )}% 0)`,
                  }}
                >
                  {kanji}
                </span>
              ))}
            </span>
          </div>
          <div className="pond__branch" ref={branchRef}>
            <img src="/assets/works/twig-1.webp" alt="" loading="lazy" decoding="async" />
          </div>
        </div>
      </header>

      <div className="grove">
        {FEATURED_PROJECTS.map((project, index) => (
          <PassageItem
            key={project.id}
            project={project}
            index={index}
            hoveredCard={hoveredCard}
            onTilt={handleCardTilt}
            onReset={resetCardTilt}
          />
        ))}
      </div>

      <div className="works__foot">
        <InkButton
          href="/projects"
          onClick={(e) => {
            e.preventDefault()
            onNavigate?.('/projects')
          }}
        >
          View all 12 projects
        </InkButton>
      </div>
    </section>
  )
}
