import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { InkButton } from './InkButton'
import { InkRevealText } from './InkRevealText'
import { PROFILE } from '../data/portfolioData'

gsap.registerPlugin(ScrollTrigger)

export function Hero({ onNavigate }) {
  const heroRef = useRef(null)
  const planesRef = useRef([])
  const tagsRef = useRef([])
  const backLeavesRef = useRef(null)
  const frontLeavesRef = useRef(null)
  const fogRef = useRef(null)
  const meltRef = useRef(null)
  const wordRef = useRef(null)
  const branchRef = useRef(null)

  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches
    let heroVisible = true
    const ambientTweens = []

    const ctx = gsap.context(() => {
      if (reducedMotion) return

      gsap.from('.hero__word', {
        y: 28,
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out',
      })
      gsap.from('.hero__label, .hero__actions, .hero__tags', {
        y: 22,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        delay: 0.25,
        ease: 'power3.out',
      })
      gsap.from('.hero__sun', {
        scale: 0.86,
        opacity: 0,
        duration: 1.35,
        delay: 0.08,
        ease: 'power3.out',
      })
      gsap.from('.hero__portrait', {
        y: 34,
        scale: 0.96,
        opacity: 0,
        duration: 1.15,
        delay: 0.16,
        ease: 'power3.out',
      })

      // Scroll-scrubbed mountain plane depth parallax + mist dissolve
      const scrollOpt = {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      }

      planesRef.current.forEach((plane) => {
        if (!plane) return
        const depth = Number(plane.dataset.depth || 0)
        const factor = 1 - Math.min(depth / 60, 1)
        gsap.to(plane, {
          yPercent: 18 * factor,
          ease: 'none',
          scrollTrigger: scrollOpt,
        })
      })

      if (wordRef.current) {
        gsap.to(wordRef.current, {
          yPercent: 22,
          scale: 0.94,
          ease: 'none',
          scrollTrigger: scrollOpt,
        })
      }

      const meltOpt = { ...scrollOpt, end: '+=520', scrub: 1.1 }
      if (fogRef.current) {
        gsap.to(fogRef.current, { scaleY: 1, ease: 'power1.out', scrollTrigger: meltOpt })
      }
      if (meltRef.current) {
        gsap.to(meltRef.current, { scaleY: 1, ease: 'power1.out', scrollTrigger: meltOpt })
      }

      // Mist & top-right branch gentle wind sway (skip mist loops on touch mobile for smoothness)
      if (!isTouchDevice) {
        hero.querySelectorAll('.mist--high, .mist--low').forEach((mist, idx) => {
          ambientTweens.push(
            gsap.to(mist, {
              xPercent: idx % 2 ? -6 : 6,
              duration: 9 + idx * 3,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            })
          )
        })
      }

      if (branchRef.current) {
        gsap.set(branchRef.current, { transformOrigin: '100% 0%' })
        ambientTweens.push(
          gsap.to(branchRef.current, {
            rotation: -2.4,
            duration: 3.6,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
          })
        )
      }
    }, heroRef)

    // Mouse parallax across depth planes (applied to inner wrapper or plane x/y)
    let rafParallax = 0
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }

    const updateParallax = () => {
      current.x += (target.x - current.x) * 0.06
      current.y += (target.y - current.y) * 0.06
      planesRef.current.forEach((plane) => {
        if (!plane) return
        const depth = Number(plane.dataset.depth || 0)
        gsap.set(plane, {
          x: -current.x * depth * 0.55,
          y: -current.y * depth * 0.35,
        })
      })
      if (Math.abs(target.x - current.x) > 0.001 || Math.abs(target.y - current.y) > 0.001) {
        rafParallax = requestAnimationFrame(updateParallax)
      } else {
        rafParallax = 0
      }
    }

    const onPointerMoveHero = (e) => {
      if (reducedMotion || e.pointerType === 'touch') return
      const rect = hero.getBoundingClientRect()
      target.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      target.y = ((e.clientY - rect.top) / rect.height) * 2 - 1
      if (!rafParallax) rafParallax = requestAnimationFrame(updateParallax)
    }

    // Spring-pendulum physics for hanging discipline tags
    const tagEls = tagsRef.current.filter(Boolean)
    const tagStates = tagEls.map((el, i) => ({
      el,
      i,
      a: 0,
      v: 0,
      w: 0,
      phase: i * 0.85,
      omega: 2.8 + (i % 2) * 0.35,
      zeta: 0.44,
    }))

    let lastPtr = null
    let held = null
    let rafTags = 0
    let lastTime = 0

    const onTagMove = (e) => {
      if (reducedMotion || e.pointerType === 'touch') return
      if (held) {
        const dx = e.clientX - held.x
        held.s.w = Math.max(-14, Math.min(14, -dx * 0.35))
        held.x = e.clientX
        return
      }
      if (lastPtr) {
        const dx = e.clientX - lastPtr.x
        tagStates.forEach((s) => {
          const r = s.el.getBoundingClientRect()
          const cx = Math.max(r.left, Math.min(e.clientX, r.right))
          const cy = Math.max(r.top, Math.min(e.clientY, r.bottom))
          const dist = Math.hypot(e.clientX - cx, e.clientY - cy)
          if (dist < 64) {
            const strength = (1 - dist / 64) * 0.14
            s.w = Math.max(-12, Math.min(12, s.w - dx * strength))
          }
        })
      }
      lastPtr = { x: e.clientX, y: e.clientY }
    }

    const tickTags = (now) => {
      if (!heroVisible || isTouchDevice) {
        rafTags = 0
        return
      }
      const t = now / 1000
      const dt = lastTime ? Math.min(0.05, t - lastTime) : 0.016
      lastTime = t
      const decay = Math.exp(-dt / 0.7)

      tagStates.forEach((s) => {
        const breeze = Math.sin((t + s.phase) * 1.65) * 1.35 + s.w
        const accel = s.omega * s.omega * (breeze - s.a) - 2 * s.zeta * s.omega * s.v
        s.v += accel * dt
        s.a += s.v * dt
        s.w *= decay
        s.el.style.transform = `rotate(${s.a.toFixed(2)}deg)`
      })
      rafTags = requestAnimationFrame(tickTags)
    }

    if (!reducedMotion && !isTouchDevice) {
      rafTags = requestAnimationFrame(tickTags)
    }

    const onPointerDownTag = (e, state) => {
      if (reducedMotion || e.pointerType === 'touch') return
      held = { s: state, x: e.clientX }
      state.el.classList.add('is-held')
    }
    const onPointerUpGlobal = () => {
      if (!held) return
      held.s.el.classList.remove('is-held')
      held = null
    }

    const cleanups = isTouchDevice
      ? []
      : tagStates.map((st) => {
          const fn = (e) => onPointerDownTag(e, st)
          st.el.addEventListener('pointerdown', fn)
          return () => st.el.removeEventListener('pointerdown', fn)
        })

    // Back & front drifting maple leaves inside Hero
    const leafTweens = new Set()
    const leafTimers = []

    const spawnHeroLeaf = (host, maxCount, sizeRange, everyMs, seeded = false) => {
      if (!host || reducedMotion) return
      const run = () => {
        if (!heroVisible || !host.isConnected || host.childElementCount >= maxCount) return
        const img = document.createElement('img')
        const idx = Math.floor(Math.random() * 5)
        img.src = `/assets/scene/leaves/${idx}-s128.webp`
        img.alt = ''
        img.className = 'leaf'
        const size = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0])
        img.style.width = `${size.toFixed(1)}px`
        const startX = window.innerWidth * (0.15 + Math.random() * 0.85)
        host.appendChild(img)

        const dur = 7 + Math.random() * 4.5
        const st = { x: startX, y: -40, rot: Math.random() * 360, scaleX: 1, xPercent: 0 }
        const sync = () => {
          img.style.transform = `translate(${st.xPercent.toFixed(1)}%, 0%) translate3d(${st.x.toFixed(
            1
          )}px, ${st.y.toFixed(1)}px, 0) rotate(${st.rot.toFixed(1)}deg) scale(${st.scaleX.toFixed(
            2
          )}, 1)`
        }

        const tl = gsap.timeline({
          onUpdate: sync,
          onComplete: () => {
            leafTweens.delete(tl)
            img.remove()
          },
        })
        tl.to(st, { y: window.innerHeight + 60, duration: dur, ease: 'none' }, 0)
          .to(st, { x: startX - (180 + Math.random() * 200), duration: dur, ease: 'sine.inOut' }, 0)
          .to(st, { rot: st.rot + (Math.random() < 0.5 ? -260 : 260), duration: dur, ease: 'none' }, 0)
          .to(st, { scaleX: -1, duration: 1.2, yoyo: true, repeat: Math.ceil(dur / 1.2), ease: 'sine.inOut' }, 0)
          .to(st, { xPercent: 80, duration: 1.6, yoyo: true, repeat: Math.ceil(dur / 1.6), ease: 'sine.inOut' }, 0)

        if (seeded) tl.progress(0.15 + Math.random() * 0.5)
        leafTweens.add(tl)
      }

      run()
      const id = setInterval(run, everyMs)
      leafTimers.push(() => clearInterval(id))
    }

    if (!reducedMotion) {
      spawnHeroLeaf(backLeavesRef.current, isTouchDevice ? 2 : 5, [14, 28], isTouchDevice ? 2600 : 1600, true)
      if (!isTouchDevice) {
        spawnHeroLeaf(frontLeavesRef.current, 2, [34, 48], 3200, true)
      }
    }

    const heroIo = new IntersectionObserver(
      ([entry]) => {
        heroVisible = entry.isIntersecting
        if (heroVisible) {
          ambientTweens.forEach((tw) => tw.play())
          leafTweens.forEach((tw) => tw.play())
          if (!reducedMotion && !isTouchDevice && !rafTags) {
            lastTime = 0
            rafTags = requestAnimationFrame(tickTags)
          }
        } else {
          ambientTweens.forEach((tw) => tw.pause())
          leafTweens.forEach((tw) => tw.pause())
        }
      },
      { threshold: 0.02 }
    )
    heroIo.observe(hero)

    if (!isTouchDevice) {
      hero.addEventListener('pointermove', onPointerMoveHero, { passive: true })
      hero.addEventListener('pointermove', onTagMove, { passive: true })
      window.addEventListener('pointerup', onPointerUpGlobal)
    }

    return () => {
      heroIo.disconnect()
      ctx.revert()
      cancelAnimationFrame(rafParallax)
      cancelAnimationFrame(rafTags)
      hero.removeEventListener('pointermove', onPointerMoveHero)
      hero.removeEventListener('pointermove', onTagMove)
      window.removeEventListener('pointerup', onPointerUpGlobal)
      cleanups.forEach((fn) => fn())
      leafTimers.forEach((fn) => fn())
      leafTweens.forEach((t) => t.kill())
    }
  }, [])

  const setPlaneRef = (idx) => (el) => {
    planesRef.current[idx] = el
  }

  return (
    <section className="hero" id="top" ref={heroRef}>
      <div className="scene" aria-hidden="true">
        <div className="plane plane--sky" data-depth="4" ref={setPlaneRef(0)} />

        <div className="plane" data-depth="8" ref={setPlaneRef(1)}>
          <img className="scene-img" src="/assets/scene/far.webp" alt="" />
        </div>

        <div className="plane" data-depth="11" ref={setPlaneRef(2)}>
          <svg
            className="hero__sun"
            viewBox="0 0 420 420"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <filter id="hero-sun-brush" x="-12%" y="-12%" width="124%" height="124%">
                <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="5" seed="11" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" />
              </filter>
              <radialGradient id="hero-sun-grad" cx="48%" cy="46%" r="50%">
                <stop offset="0%" stopColor="#ce3b2e" stopOpacity="0.9" />
                <stop offset="76%" stopColor="#bf2f23" stopOpacity="0.86" />
                <stop offset="93%" stopColor="#ad251a" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#ad251a" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="210" cy="210" r="182" fill="url(#hero-sun-grad)" filter="url(#hero-sun-brush)" />
          </svg>
          <div className="hero__word" ref={wordRef}>
            ARCHIT
          </div>
        </div>

        <div className="plane" data-depth="14" ref={setPlaneRef(3)}>
          <img className="scene-img" src="/assets/scene/mid.webp" alt="" />
          <div className="mist mist--high" />
        </div>

        <div className="plane scene__leaves scene__leaves--back" data-depth="18" ref={backLeavesRef} />

        <div className="plane" data-depth="22" ref={setPlaneRef(4)}>
          <img
            className="scene-img scene-img--left"
            src="/assets/scene/near-left-half-v2.webp"
            alt=""
          />
          <img
            className="scene-img scene-img--right"
            src="/assets/scene/near-right-half-v2.webp"
            alt=""
          />
          <div className="mist mist--low" />
        </div>

        <div className="plane" data-depth="28" ref={setPlaneRef(5)}>
          <img className="scene-img scene-img--rock" src="/assets/scene/rock.webp" alt="" />
        </div>

        <div className="plane plane--portrait" data-depth="31" ref={setPlaneRef(6)}>
          <figure className="hero__portrait">
            <img
              src="/assets/scene/hero-cutout.webp"
              alt="Archit Sali painterly portrait"
              width="880"
              height="880"
              decoding="async"
              fetchPriority="high"
            />
          </figure>
        </div>

        <div className="plane plane--mist" data-depth="36" ref={setPlaneRef(7)}>
          <div className="mist mist--ground" />
          <div className="mist mist--hero" />
        </div>

        <div className="plane scene__leaves scene__leaves--front" data-depth="46" ref={frontLeavesRef} />

        <div className="plane" data-depth="56" ref={setPlaneRef(8)}>
          <img
            ref={branchRef}
            className="scene-img scene-img--branch"
            src="/assets/scene/branch-soft-v2.webp"
            alt=""
          />
        </div>

        <div className="scene__fog" ref={fogRef} />
        <div className="scene__grain" />
        <div className="scene__melt" ref={meltRef} />
      </div>

      <div className="hero__inner">
        <p className="hero__label label">{PROFILE.heroLabel}</p>
        <InkRevealText as="h1" className="hero__title" immediate delay={0.12}>
          {PROFILE.heroTitle}
        </InkRevealText>
        <InkRevealText as="p" className="hero__lead" immediate delay={0.35}>
          {PROFILE.heroLead}
        </InkRevealText>
        <div className="hero__actions">
          <InkButton
            href="#contact"
            onClick={(e) => {
              e.preventDefault()
              onNavigate?.('#contact')
            }}
          >
            Let&apos;s talk
          </InkButton>
          <a
            className="hero__secondary link"
            href="/projects"
            onClick={(e) => {
              e.preventDefault()
              onNavigate?.('/projects')
            }}
          >
            View all 12 projects
          </a>
        </div>
      </div>

      <ul className="hero__tags hero__tags--live" aria-label="Core engineering disciplines">
        {PROFILE.heroTags.map((tag, i) => (
          <li
            key={tag.label}
            style={{
              '--ax': tag.ax,
              '--ay': tag.ay,
              '--sw': tag.sw,
              '--tx': tag.tx,
              '--pt': tag.pt,
            }}
          >
            <span
              className="tag"
              ref={(el) => {
                tagsRef.current[i] = el
              }}
            >
              <img src={tag.strip} alt="" decoding="async" />
              <span className="tag__text">{tag.label}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
