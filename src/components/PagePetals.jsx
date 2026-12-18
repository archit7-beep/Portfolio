import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const PETAL_SPRITES = [1, 2, 3, 4, 5].map((i) => `/assets/works/petal-${i}.webp`)

/**
 * Viewport-wide floating sakura petals that drift gently whenever the visitor
 * scrolls down past the Hero section (just like d-a-d.gr's `.page-leaves`).
 */
export function PagePetals() {
  const hostRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    let active = false
    let timerId = null
    const tweens = new Set()

    const spawnPetal = (seeded = false) => {
      if (!active || host.childElementCount >= 5) return
      const w = host.clientWidth || window.innerWidth
      const h = host.clientHeight || window.innerHeight
      const img = document.createElement('img')
      img.src = PETAL_SPRITES[Math.floor(Math.random() * PETAL_SPRITES.length)]
      img.alt = ''
      img.className = 'leaf'
      const size = 10 + Math.random() * 9
      img.style.width = `${size.toFixed(1)}px`
      img.style.opacity = String((0.55 + Math.random() * 0.35).toFixed(2))
      host.appendChild(img)

      const startX = w * (0.1 + Math.random() * 0.95)
      const dur = 8 + Math.random() * 5
      const state = {
        x: startX,
        y: -40,
        rot: Math.random() * 360,
        scaleX: 1,
        xPercent: 0,
      }

      const sync = () => {
        img.style.transform = `translate(${state.xPercent.toFixed(2)}%, 0%) translate3d(${state.x.toFixed(
          1
        )}px, ${state.y.toFixed(1)}px, 0) rotate(${state.rot.toFixed(1)}deg) scale(${state.scaleX.toFixed(
          2
        )}, 1)`
      }

      const tl = gsap.timeline({
        onUpdate: sync,
        onComplete: () => {
          tweens.delete(tl)
          img.remove()
        },
      })

      tl.to(state, { y: h + 60, duration: dur, ease: 'none' }, 0)
        .to(state, { x: startX - (180 + Math.random() * 240), duration: dur, ease: 'sine.inOut' }, 0)
        .to(state, { rot: state.rot + (Math.random() < 0.5 ? -280 : 280), duration: dur, ease: 'none' }, 0)
        .to(
          state,
          {
            scaleX: -1,
            duration: 1.1 + Math.random() * 0.7,
            yoyo: true,
            repeat: Math.ceil(dur / 1.1),
            ease: 'sine.inOut',
          },
          0
        )
        .to(
          state,
          {
            xPercent: (Math.random() < 0.5 ? -1 : 1) * (80 + Math.random() * 80),
            duration: 1.5 + Math.random() * 0.8,
            yoyo: true,
            repeat: Math.ceil(dur / 1.6),
            ease: 'sine.inOut',
          },
          0
        )

      if (seeded) {
        tl.progress(0.15 + Math.random() * 0.45)
      }
      tweens.add(tl)
    }

    const scheduleNext = () => {
      if (!active) return
      spawnPetal(false)
      timerId = setTimeout(scheduleNext, 1600 + Math.random() * 1900)
    }

    const start = () => {
      if (active) return
      active = true
      spawnPetal(true)
      spawnPetal(true)
      timerId = setTimeout(scheduleNext, 1200)
    }

    const stop = () => {
      active = false
      clearTimeout(timerId)
    }

    const hero = document.querySelector('.hero')
    let io = null
    let timerCheck = null
    if (hero) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) stop()
          else start()
        },
        { threshold: 0.1 }
      )
      io.observe(hero)
    } else {
      timerCheck = setTimeout(start, 250)
    }

    return () => {
      stop()
      clearTimeout(timerCheck)
      io?.disconnect()
      tweens.forEach((t) => t.kill())
      tweens.clear()
      host.replaceChildren()
    }
  }, [])

  return <div className="page-leaves" aria-hidden="true" ref={hostRef} />
}
