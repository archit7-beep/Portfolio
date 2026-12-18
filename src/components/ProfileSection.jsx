import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE } from '../data/portfolioData'
import { InkButton } from './InkButton'
import { InkRevealText } from './InkRevealText'
import { InkWashImage } from './InkWashImage'

gsap.registerPlugin(ScrollTrigger)

export function ProfileSection({ onNavigate }) {
  const sectionRef = useRef(null)
  const panelRef = useRef(null)
  const ruleRef = useRef(null)
  const petalsRef = useRef(null)

  useEffect(() => {
    const host = petalsRef.current
    const section = sectionRef.current
    if (!section) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (reduced) return

      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0.72 },
          {
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: panelRef.current,
              start: 'top 80%',
              end: 'top 35%',
              scrub: true,
            },
          }
        )
      }

      if (ruleRef.current) {
        gsap.fromTo(
          ruleRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: ruleRef.current, start: 'top 86%', once: true },
          }
        )
      }
    }, sectionRef)

    if (!host || reduced) return () => ctx.revert()

    const interval = setInterval(() => {
      if (host.childElementCount >= 6) return
      const img = document.createElement('img')
      const idx = 1 + Math.floor(Math.random() * 5)
      img.src = `/assets/works/petal-${idx}.webp`
      img.alt = ''
      img.className = 'leaf'
      img.style.width = `${10 + Math.random() * 8}px`
      const startX = host.clientWidth * (0.25 + Math.random() * 0.7)
      host.appendChild(img)

      const dur = 5 + Math.random() * 3
      const s = { x: startX, y: -20, rot: Math.random() * 360, scaleX: 1 }
      const sync = () => {
        img.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(
          1
        )}px, 0) rotate(${s.rot.toFixed(1)}deg) scale(${s.scaleX.toFixed(2)}, 1)`
      }

      gsap
        .timeline({ onUpdate: sync, onComplete: () => img.remove() })
        .to(s, { y: host.clientHeight + 20, duration: dur, ease: 'none' }, 0)
        .to(s, { x: startX - (120 + Math.random() * 140), duration: dur, ease: 'sine.inOut' }, 0)
        .to(s, { rot: s.rot + 240, duration: dur, ease: 'none' }, 0)
        .to(
          s,
          { scaleX: -1, duration: 1.1, yoyo: true, repeat: Math.ceil(dur / 1.1), ease: 'sine.inOut' },
          0
        )
    }, 1050)

    return () => {
      ctx.revert()
      clearInterval(interval)
    }
  }, [])

  return (
    <section className="profile" id="profile" aria-labelledby="profile-title" ref={sectionRef}>
      <div className="profile__panel" ref={panelRef}>
        <div className="profile__art" aria-hidden="true">
          <div className="profile__tree">
            <InkWashImage
              src="/assets/profile/tree.webp"
              alt=""
              className="profile__tree-img"
              origin={[0.15, 0.88]}
              seed={3.3}
              triggerStart="top 75%"
            />
            <figure className="profile__sitter profile__sitter--seated">
              <img
                src="/assets/profile/archit-seated.webp"
                alt="Archit Sali sitting on a stone beneath the sakura tree"
                width="680"
                height="906"
                loading="lazy"
                decoding="async"
              />
            </figure>
            <div className="profile__petals" ref={petalsRef} />
          </div>
        </div>

        <div className="profile__text">
          <InkRevealText as="p" className="profile__eyebrow" start="top 84%">
            {PROFILE.aboutEyebrow}
          </InkRevealText>
          <InkRevealText as="h2" className="profile__title" id="profile-title" start="top 84%">
            {PROFILE.aboutTitle}
          </InkRevealText>
          <InkRevealText as="p" className="profile__body" start="top 84%">
            {PROFILE.aboutBody}
          </InkRevealText>
          <span className="profile__rule" aria-hidden="true" ref={ruleRef} />
          <ul className="profile__figures">
            {PROFILE.stats.map((s) => (
              <li key={s.caption}>
                <span className="profile__num">
                  {s.value}
                  {s.plus && <span className="profile__plus">+</span>}
                </span>
                <span className="profile__cap">{s.caption}</span>
              </li>
            ))}
          </ul>
          <InkRevealText as="p" className="profile__clients" start="top 86%">
            {PROFILE.courseworkNote}
          </InkRevealText>
          <InkButton
            href="/profile"
            className="profile__btn"
            onClick={(e) => {
              e.preventDefault()
              onNavigate?.('/profile')
            }}
          >
            My profile
          </InkButton>
        </div>
      </div>
    </section>
  )
}
