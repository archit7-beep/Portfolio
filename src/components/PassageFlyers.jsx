import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const PETAL_SPRITES = [1, 2, 3, 4, 5].map((i) => `/assets/works/petal-${i}.webp`)

/**
 * Sumi-e ink-wash butterfly & swallow flyers + drifting petals inside each
 * `.passage__air` stage, modeled on d-a-d.gr's grove flyers.
 */
export function PassageFlyers({ index, trunkRef, cardRef, align }) {
  const airRef = useRef(null)
  const butterflyRef = useRef(null)
  const wingLRef = useRef(null)
  const wingRRef = useRef(null)
  const swallowRef = useRef(null)

  useEffect(() => {
    const air = airRef.current
    if (!air) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    let active = false
    let petalTimer = null
    let butterflyTimer = null
    let swallowTimer = null
    const activeTweens = new Set()

    // 1. Drifting passage petals
    const spawnPetal = (seeded = false) => {
      if (!active || air.querySelectorAll('.leaf').length >= 6) return
      const w = air.clientWidth || window.innerWidth
      const h = air.clientHeight || window.innerHeight
      const img = document.createElement('img')
      img.src = PETAL_SPRITES[Math.floor(Math.random() * PETAL_SPRITES.length)]
      img.alt = ''
      img.className = 'leaf'
      img.style.width = `${(9 + Math.random() * 10).toFixed(1)}px`
      img.style.opacity = '0.85'
      air.appendChild(img)

      const startX = w * (0.15 + Math.random() * 0.85)
      const dur = 6 + Math.random() * 4
      const s = { x: startX, y: -30, rot: Math.random() * 360, scaleX: 1, xPercent: 0 }

      const sync = () => {
        img.style.transform = `translate(${s.xPercent.toFixed(1)}%, 0%) translate3d(${s.x.toFixed(
          1
        )}px, ${s.y.toFixed(1)}px, 0) rotate(${s.rot.toFixed(1)}deg) scale(${s.scaleX.toFixed(2)}, 1)`
      }

      const tl = gsap.timeline({
        onUpdate: sync,
        onComplete: () => {
          activeTweens.delete(tl)
          img.remove()
        },
      })
      tl.to(s, { y: h + 50, duration: dur, ease: 'none' }, 0)
        .to(s, { x: startX - (150 + Math.random() * 160), duration: dur, ease: 'sine.inOut' }, 0)
        .to(s, { rot: s.rot + (Math.random() < 0.5 ? -260 : 260), duration: dur, ease: 'none' }, 0)
        .to(
          s,
          {
            scaleX: -1,
            duration: 1 + Math.random() * 0.6,
            yoyo: true,
            repeat: Math.ceil(dur / 1),
            ease: 'sine.inOut',
          },
          0
        )
        .to(
          s,
          {
            xPercent: (Math.random() < 0.5 ? -1 : 1) * 90,
            duration: 1.4,
            yoyo: true,
            repeat: Math.ceil(dur / 1.4),
            ease: 'sine.inOut',
          },
          0
        )

      if (seeded) tl.progress(0.2 + Math.random() * 0.4)
      activeTweens.add(tl)
    }

    const loopPetals = () => {
      if (!active) return
      spawnPetal(false)
      petalTimer = setTimeout(loopPetals, 900 + Math.random() * 1200)
    }

    // 2. Butterfly flight between open sakura blossoms
    const butterfly = butterflyRef.current
    const wingL = wingLRef.current
    const wingR = wingRRef.current
    let flapTween = null
    let flyTween = null

    if (butterfly && wingL && wingR) {
      flapTween = gsap.to([wingL, wingR], {
        scaleX: 0.22,
        duration: 0.14,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
        paused: true,
      })

      gsap.set(butterfly, {
        x: (air.clientWidth || 800) * (0.3 + Math.random() * 0.4),
        y: (air.clientHeight || 600) * (0.3 + Math.random() * 0.3),
        xPercent: -50,
        yPercent: -50,
        scale: 0.9,
      })

      const getBloomTargets = () => {
        const trunk = trunkRef?.current
        const card = cardRef?.current
        if (!trunk) return []
        const f = air.getBoundingClientRect()
        const p = card ? card.getBoundingClientRect() : { left: -1, right: -1, top: -1, bottom: -1 }
        return [...trunk.querySelectorAll('.bloom')]
          .map((el) => el.getBoundingClientRect())
          .map((r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))
          .filter(
            (pt) =>
              pt.x > f.left + 40 &&
              pt.x < f.right - 40 &&
              pt.y > f.top + 40 &&
              pt.y < f.bottom - 40
          )
          .filter((pt) => !(pt.x > p.left && pt.x < p.right && pt.y > p.top && pt.y < p.bottom))
          .map((pt) => ({ x: pt.x - f.left, y: pt.y - f.top }))
      }

      const hopButterfly = () => {
        if (!active) return
        const targets = getBloomTargets()
        const landOnBloom = targets.length > 0 && Math.random() < 0.5
        const w = air.clientWidth || 800
        const h = air.clientHeight || 600
        const dest = landOnBloom
          ? targets[Math.floor(Math.random() * targets.length)]
          : { x: w * (0.14 + Math.random() * 0.72), y: h * (0.16 + Math.random() * 0.58) }

        const curX = Number(gsap.getProperty(butterfly, 'x')) || w * 0.5
        const dx = dest.x - curX

        flyTween = gsap.to(butterfly, {
          x: dest.x,
          y: dest.y - (landOnBloom ? 8 : 0),
          rotation: landOnBloom ? gsap.utils.random(-10, 10) : gsap.utils.clamp(-28, 28, dx * 0.06),
          duration: gsap.utils.random(2.2, 3.4),
          ease: landOnBloom ? 'power2.out' : 'sine.inOut',
          onComplete: () => {
            if (!active) return
            if (!landOnBloom) {
              hopButterfly()
              return
            }
            flapTween.timeScale(0.25)
            butterflyTimer = setTimeout(() => {
              if (!active) return
              flapTween.timeScale(1)
              hopButterfly()
            }, gsap.utils.random(1500, 2800))
          },
        })
      }

      const startButterfly = () => {
        flapTween.play()
        hopButterfly()
      }
      const stopButterfly = () => {
        flapTween.pause()
        flyTween?.kill()
        clearTimeout(butterflyTimer)
      }

      // Store hooks for observer
      air._startButterfly = startButterfly
      air._stopButterfly = stopButterfly
    }

    // 3. Gliding ink swallow sweep on alternating passages
    const swallow = swallowRef.current
    const runSwallow = () => {
      if (!active || !swallow) return
      const w = air.clientWidth || window.innerWidth
      const h = air.clientHeight || window.innerHeight
      const toRight = align !== 'left'
      const startY = h * (0.42 + Math.random() * 0.18)

      gsap.set(swallow, {
        x: toRight ? -100 : w + 100,
        y: startY,
        scaleX: toRight ? 1 : -1,
        rotation: toRight ? -8 : 8,
        opacity: 0.9,
      })

      const wings = swallow.querySelector('.swallow-wings')
      const wingFlap = wings
        ? gsap.to(wings, { scaleY: -0.7, duration: 0.14, yoyo: true, repeat: -1, ease: 'sine.inOut' })
        : null

      const tl = gsap.timeline({
        onComplete: () => {
          wingFlap?.kill()
          gsap.set(swallow, { opacity: 0 })
          if (active) {
            swallowTimer = setTimeout(runSwallow, 7500 + Math.random() * 4000)
          }
        },
      })
      tl.to(swallow, { x: toRight ? w + 120 : -120, duration: 3.4, ease: 'none' }, 0)
        .to(swallow, { y: startY - h * 0.25, duration: 3.4, ease: 'sine.inOut' }, 0)
        .to(swallow, { rotation: toRight ? -16 : 16, duration: 1.7, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !active) {
          active = true
          spawnPetal(true)
          spawnPetal(true)
          petalTimer = setTimeout(loopPetals, 800)
          air._startButterfly?.()
          if (index % 2 === 0 && swallow) {
            swallowTimer = setTimeout(runSwallow, 900)
          }
        } else if (!entry.isIntersecting && active) {
          active = false
          clearTimeout(petalTimer)
          clearTimeout(swallowTimer)
          air._stopButterfly?.()
        }
      },
      { threshold: 0.08 }
    )

    io.observe(air)

    return () => {
      active = false
      io.disconnect()
      clearTimeout(petalTimer)
      clearTimeout(butterflyTimer)
      clearTimeout(swallowTimer)
      flapTween?.kill()
      flyTween?.kill()
      activeTweens.forEach((t) => t.kill())
      activeTweens.clear()
    }
  }, [index, align, trunkRef, cardRef])

  // Alternate wing palette subtly between charcoal-sakura and warm blush-ink
  const wingFill = index % 2 === 0 ? '#2b2b2e' : '#b86c82'
  const wingAccent = index % 2 === 0 ? '#e6a8b8' : '#242426'

  return (
    <div className="passage__air" aria-hidden="true" ref={airRef}>
      {/* Sumi-e Butterfly */}
      <div className="flyer flyer--butterfly" ref={butterflyRef}>
        <svg viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g ref={wingLRef} style={{ transformOrigin: '60px 50px' }}>
            <path
              d="M58 46 C42 18, 12 14, 14 40 C16 54, 42 54, 58 50 Z"
              fill={wingFill}
              fillOpacity="0.86"
            />
            <path
              d="M58 52 C44 56, 20 68, 28 84 C38 92, 54 74, 58 56 Z"
              fill={wingAccent}
              fillOpacity="0.72"
            />
          </g>
          <g ref={wingRRef} style={{ transformOrigin: '60px 50px' }}>
            <path
              d="M62 46 C78 18, 108 14, 106 40 C104 54, 78 54, 62 50 Z"
              fill={wingFill}
              fillOpacity="0.86"
            />
            <path
              d="M62 52 C76 56, 100 68, 92 84 C82 92, 66 74, 62 56 Z"
              fill={wingAccent}
              fillOpacity="0.72"
            />
          </g>
          <ellipse cx="60" cy="54" rx="2.3" ry="15" fill="#141416" />
          <path d="M59 40 C55 32, 50 28, 46 27" stroke="#141416" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M61 40 C65 32, 70 28, 74 27" stroke="#141416" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>

      {/* Gliding Ink Swallow */}
      {index % 2 === 0 && (
        <div className="flyer flyer--swallow" ref={swallowRef} style={{ opacity: 0 }}>
          <svg viewBox="0 0 110 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g className="swallow-wings" style={{ transformOrigin: '55px 42px' }}>
              <path
                d="M52 40 C38 14, 16 6, 4 14 C22 24, 34 36, 48 44 Z"
                fill="#161618"
                fillOpacity="0.88"
              />
              <path
                d="M56 38 C68 18, 86 12, 98 18 C82 26, 70 36, 58 43 Z"
                fill="#222226"
                fillOpacity="0.78"
              />
            </g>
            {/* Body & forked tail */}
            <path
              d="M36 44 C48 39, 64 39, 76 43 C64 47, 50 48, 38 47 L16 58 L26 47 L12 44 Z"
              fill="#0b0b0c"
            />
          </svg>
        </div>
      )}
    </div>
  )
}
