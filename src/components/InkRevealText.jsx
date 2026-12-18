import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Wraps text lines/blocks in the signature sakura-to-ink gradient sweep reveal
 * (`.wv-l.wv-on`) triggered on scroll or immediately on mount.
 */
export function InkRevealText({
  as: Tag = 'p',
  children,
  className = '',
  immediate = false,
  delay = 0,
  start = 'top 86%',
  reversible = true,
  ...rest
}) {
  const elRef = useRef(null)

  useEffect(() => {
    const el = elRef.current
    if (!el) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const color = getComputedStyle(el).color
    el.style.setProperty('--wv-ink', color)
    el.classList.add('wv-l', 'wv-s')

    const state = { p: 0 }
    const apply = () => {
      const f = state.p
      if (f >= 0.995) {
        el.classList.remove('wv-on')
        el.style.transform = ''
        return
      }
      el.classList.add('wv-on')
      const wv = 28.6 + (100 - 28.6) * f
      el.style.setProperty('--wv', wv.toFixed(2))
      el.style.transform = `translateY(${((1 - f) * 0.16).toFixed(3)}em)`
    }

    apply()

    const tween = gsap.to(state, {
      p: 1,
      duration: 1.15,
      delay: immediate ? delay : 0,
      ease: 'power1.inOut',
      paused: !immediate,
      onUpdate: apply,
    })

    if (immediate) {
      return () => {
        tween.kill()
        el.classList.remove('wv-on')
        el.style.transform = ''
      }
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start,
      onEnter: () => tween.timeScale(1).play(),
      onLeaveBack: reversible ? () => tween.timeScale(1.8).reverse() : undefined,
      once: !reversible,
    })

    return () => {
      st.kill()
      tween.kill()
      el.classList.remove('wv-on')
      el.style.transform = ''
    }
  }, [immediate, delay, start, reversible])

  return (
    <Tag ref={elRef} className={className} {...rest}>
      {children}
    </Tag>
  )
}
