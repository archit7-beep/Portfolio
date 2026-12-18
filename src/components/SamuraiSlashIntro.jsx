import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const PETALS = [
  '/assets/works/petal-1.webp',
  '/assets/works/petal-2.webp',
  '/assets/works/petal-3.webp',
  '/assets/works/petal-4.webp',
  '/assets/works/petal-5.webp',
]

function SceneBackdrop() {
  return (
    <div className="samurai-intro__scene">
      <img className="samurai-intro__bg samurai-intro__bg--far" src="/assets/scene/far.webp" alt="" />
      <img className="samurai-intro__bg samurai-intro__bg--mid" src="/assets/scene/mid.webp" alt="" />
      <img className="samurai-intro__bg samurai-intro__bg--left" src="/assets/scene/near-left-half-v2.webp" alt="" />
      <img className="samurai-intro__bg samurai-intro__bg--right" src="/assets/scene/near-right-half-v2.webp" alt="" />
      <img className="samurai-intro__bg samurai-intro__bg--rock" src="/assets/scene/rock.webp" alt="" />
      <img className="samurai-intro__bg samurai-intro__bg--branch" src="/assets/scene/branch-soft-v2.webp" alt="" />
      <div className="samurai-intro__mist" />
      <div className="samurai-intro__grain" />
    </div>
  )
}

/**
 * Sumi-e Samurai Meditation & Sword-Fling Intro Overlay
 * Opens on a bright washi-white mountain scene with an illustrated Samurai meditating
 * on the rock, draws & flings his katana across the white screen, and splits the screen
 * cleanly in half along the blade cut to reveal the live portfolio Home screen.
 */
const INTRO_STORAGE_KEY = 'as-samurai-intro-seen'

function markIntroSeen() {
  try {
    window.localStorage.setItem(INTRO_STORAGE_KEY, '1')
  } catch {
    // Ignore storage access restriction
  }
}

export function SamuraiSlashIntro() {
  const [done, setDone] = useState(() => {
    if (typeof window === 'undefined') return true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
    try {
      return window.localStorage.getItem(INTRO_STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })

  const rootRef = useRef(null)
  const stageRef = useRef(null)
  const topHalfRef = useRef(null)
  const botHalfRef = useRef(null)
  const meditateRef = useRef(null)
  const glintRef = useRef(null)
  const slashCharRef = useRef(null)
  const slashGlowRef = useRef(null)
  const slashCoreRef = useRef(null)
  const skipRef = useRef(null)
  const canvasRef = useRef(null)
  const tlRef = useRef(null)

  useLayoutEffect(() => {
    if (done) return
    const root = rootRef.current
    const stage = stageRef.current
    const topHalf = topHalfRef.current
    const botHalf = botHalfRef.current
    const meditate = meditateRef.current
    const glint = glintRef.current
    const slashChar = slashCharRef.current
    const slashGlow = slashGlowRef.current
    const slashCore = slashCoreRef.current
    const skip = skipRef.current
    const canvas = canvasRef.current
    if (!root || !stage || !topHalf || !botHalf || !meditate || !slashChar || !canvas) {
      setDone(true)
      return
    }

    const w = window.innerWidth
    const h = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const petalSprites = PETALS.map((src) => {
      const img = new Image()
      img.decoding = 'async'
      img.src = src
      return img
    })

    // Ambient falling maple leaves during meditation + explosive ink & pink sakura petals on sword fling
    const burstParticles = Array.from({ length: 54 }, (_, i) => {
      const t = 0.06 + Math.random() * 0.88
      const x0 = w * (1 - t) + (Math.random() - 0.5) * 28
      const y0 = h * t + (Math.random() - 0.5) * 28
      const isPetal = i % 2 === 0
      const angle = Math.atan2(h, -w) + (Math.random() - 0.5) * 2.2
      const speed = (isPetal ? 160 : 230) + Math.random() * 380
      return {
        x0,
        y0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + (isPetal ? 70 : 35),
        size: isPetal ? 22 + Math.random() * 28 : 2.8 + Math.random() * 7.5,
        isPetal,
        isCrimson: !isPetal && Math.random() < 0.55,
        spriteIdx: i % petalSprites.length,
        rot0: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 11,
        delay: t * 0.12,
      }
    })

    const sparkState = { p: 0 }
    const renderBurst = () => {
      if (!ctx) return
      ctx.clearRect(0, 0, w, h)
      const p = sparkState.p
      if (p <= 0 || p >= 1) return

      for (const s of burstParticles) {
        const lp = Math.max(0, Math.min(1, (p - s.delay) / (1 - s.delay)))
        if (lp <= 0 || lp >= 1) continue
        const ease = 1 - Math.pow(1 - lp, 2.5)
        const alpha = Math.min(1, lp * 6.5) * Math.min(1, (1 - lp) * 2.4)
        const x = s.x0 + s.vx * ease * 0.88
        const y = s.y0 + s.vy * ease * 0.88 + 75 * lp * lp

        ctx.save()
        ctx.globalAlpha = alpha
        if (s.isPetal) {
          const sp = petalSprites[s.spriteIdx]
          ctx.translate(x, y)
          ctx.rotate(s.rot0 + s.rotSpeed * lp)
          if (sp && sp.complete && sp.naturalWidth > 0) {
            const aspect = sp.naturalHeight / Math.max(1, sp.naturalWidth)
            ctx.filter = 'saturate(2.4) contrast(1.18)'
            ctx.drawImage(sp, -s.size * 0.5, (-s.size * aspect) * 0.5, s.size, s.size * aspect)
          } else {
            ctx.fillStyle = '#f472b6'
            ctx.beginPath()
            ctx.ellipse(0, 0, s.size * 0.45, s.size * 0.25, 0, 0, Math.PI * 2)
            ctx.fill()
          }
        } else {
          ctx.fillStyle = s.isCrimson ? '#dc3c52' : '#111115'
          ctx.beginPath()
          ctx.arc(x, y, s.size * (1 - lp * 0.4), 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }
    }

    const tl = gsap.timeline({
      onComplete: () => {
        markIntroSeen()
        setDone(true)
      },
    })
    tlRef.current = tl

    const failSafe = window.setTimeout(() => {
      markIntroSeen()
      setDone(true)
    }, 4600)

    gsap.set(slashGlow, { strokeDashoffset: 1650, opacity: 0 })
    gsap.set(slashCore, { strokeDashoffset: 1650, opacity: 0 })
    gsap.set(slashChar, { opacity: 0, scale: 0.9, xPercent: 14, y: 12 })
    gsap.set(glint, { scale: 0, opacity: 0, rotation: -18 })

    // 1. Calm meditation on the stone rock amidst white misty mountains (0.00s .. 1.45s)
    tl.add(() => markIntroSeen(), 0.12)
      .fromTo(
      meditate,
      { opacity: 0, y: 16, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'power3.out' },
      0.04
    )
      .to(meditate, { scale: 1.025, duration: 1.1, ease: 'sine.inOut' }, 0.65)
      .to(stage, { scale: 1.045, duration: 1.55, ease: 'power1.inOut' }, 0.2)

      // 2. Sudden sword-hilt glint & quick wind tension before the draw (1.42s .. 1.82s)
      .to(glint, { scale: 1.4, opacity: 1, rotation: 15, duration: 0.18, ease: 'power2.out' }, 1.42)
      .to(glint, { scale: 0.2, opacity: 0, duration: 0.18, ease: 'power2.in' }, 1.6)

      // 3. Samurai snaps into dynamic sword-fling strike across the white screen (1.76s .. 2.42s)
      .to(meditate, { opacity: 0, scale: 1.08, duration: 0.14, ease: 'power2.in' }, 1.75)
      .to(
        slashChar,
        { opacity: 1, scale: 1.05, xPercent: -6, y: -4, duration: 0.34, ease: 'power3.out' },
        1.78
      )
      .set([slashGlow, slashCore], { opacity: 1 }, 1.88)
      .to(slashGlow, { strokeDashoffset: 0, duration: 0.32, ease: 'power4.out' }, 1.88)
      .to(slashCore, { strokeDashoffset: 0, duration: 0.26, ease: 'power4.out' }, 1.9)
      .to(skip, { opacity: 0, duration: 0.22, pointerEvents: 'none' }, 1.88)

      // 4. Blade shockwave jolt + ink/pink petal burst along the cut (2.06s .. 3.45s)
      .to(root, { x: -6, y: 4, duration: 0.045, yoyo: true, repeat: 3, ease: 'none' }, 2.04)
      .to(
        sparkState,
        { p: 1, duration: 1.25, ease: 'none', onUpdate: renderBurst },
        2.02
      )
      .to(
        slashChar,
        { opacity: 0, xPercent: -18, duration: 0.38, ease: 'power2.in' },
        2.16
      )
      .to([slashGlow, slashCore], { opacity: 0, duration: 0.34, ease: 'power2.out' }, 2.2)

      // 5. White sumi-e mountain screen splits & slides apart along the diagonal slash to unveil Home
      .add(() => {
        root.style.pointerEvents = 'none'
      }, 2.24)
      .to(
        topHalf,
        {
          x: -w * 0.6,
          y: -h * 0.6,
          rotation: -2,
          opacity: 0,
          duration: 1.05,
          ease: 'power3.inOut',
        },
        2.24
      )
      .to(
        botHalf,
        {
          x: w * 0.6,
          y: h * 0.6,
          rotation: 2,
          opacity: 0,
          duration: 1.05,
          ease: 'power3.inOut',
        },
        2.24
      )

    return () => {
      window.clearTimeout(failSafe)
      tl.kill()
    }
  }, [done])

  const handleSkip = () => {
    markIntroSeen()
    tlRef.current?.kill()
    const root = rootRef.current
    if (!root) {
      setDone(true)
      return
    }
    root.style.pointerEvents = 'none'
    gsap.to(root, {
      opacity: 0,
      duration: 0.38,
      ease: 'power2.out',
      onComplete: () => setDone(true),
    })
  }

  if (done) return null

  return (
    <div className="samurai-intro" ref={rootRef} aria-label="Opening animation">
      {/* Shared white-paper mountain stage split diagonally into two tear halves */}
      <div className="samurai-intro__stage" ref={stageRef} aria-hidden="true">
        <div className="samurai-intro__half samurai-intro__half--top" ref={topHalfRef}>
          <SceneBackdrop />
        </div>
        <div className="samurai-intro__half samurai-intro__half--bot" ref={botHalfRef}>
          <SceneBackdrop />
        </div>
      </div>

      {/* Illustrated Sumi-e Samurai: Calm Meditation -> Dynamic Sword Fling */}
      <div className="samurai-intro__actors" aria-hidden="true">
        <img
          ref={meditateRef}
          className="samurai-intro__meditate"
          src="/assets/intro/samurai-meditate.webp"
          alt=""
          width="760"
          height="760"
          decoding="sync"
        />

        <span ref={glintRef} className="samurai-intro__glint" />

        <img
          ref={slashCharRef}
          className="samurai-intro__slash-char"
          src="/assets/intro/samurai-slash.webp"
          alt=""
          width="1120"
          height="630"
          decoding="sync"
        />
      </div>

      {/* Crisp luminous katana slash arc slicing across white screen */}
      <svg
        className="samurai-intro__slash-svg"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="samurai-slash-grad" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#111114" />
            <stop offset="45%" stopColor="#dc3c52" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>
        <path
          ref={slashGlowRef}
          d="M1040 -40 Q 560 440 240 760 T -40 1040"
          fill="none"
          stroke="url(#samurai-slash-grad)"
          strokeWidth="22"
          strokeLinecap="round"
          strokeDasharray="1650"
          style={{ filter: 'blur(6px)' }}
        />
        <path
          ref={slashCoreRef}
          d="M1040 -40 Q 560 440 240 760 T -40 1040"
          fill="none"
          stroke="#ffffff"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="1650"
        />
      </svg>

      {/* Ink drops & vivid pink sakura petals burst */}
      <canvas ref={canvasRef} className="samurai-intro__canvas" aria-hidden="true" />

      {/* Minimalist Skip button matching reference */}
      <button
        ref={skipRef}
        type="button"
        className="samurai-intro__skip label"
        onClick={handleSkip}
      >
        Skip »
      </button>
    </div>
  )
}
