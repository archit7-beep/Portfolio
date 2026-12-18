import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-react'
import { SKILLS, TECH_STACK } from '../data/portfolioData'
import { InkRevealText } from './InkRevealText'

gsap.registerPlugin(ScrollTrigger)

export function SkillsSection({ onSelectFilter }) {
  const sectionRef = useRef(null)
  const petalRef = useRef(null)
  const [litSteps, setLitSteps] = useState(0)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setLitSteps(3)
      return
    }

    const ctx = gsap.context(() => {
      el.querySelectorAll('.skill__rule, .skills__end').forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: { trigger: rule, start: 'top 88%', once: true },
          }
        )
      })

      if (petalRef.current) {
        gsap.fromTo(
          petalRef.current,
          { y: -90, x: 45, opacity: 0, rotation: -35 },
          {
            y: 0,
            x: 0,
            opacity: 1,
            rotation: 32,
            duration: 1.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.ripple',
              start: 'top 76%',
              once: true,
              onEnter: () => {
                setLitSteps(1)
                setTimeout(() => setLitSteps(2), 450)
                setTimeout(() => setLitSteps(3), 900)
              },
            },
          }
        )
      }
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section className="skills is-stepped" id="skills" aria-labelledby="skills-title" ref={sectionRef}>
      <div className="skills__inner">
        <div className="skills__lead">
          <InkRevealText as="h2" className="skills__title" id="skills-title" start="top 84%">
            Engineering from schema to scale
          </InkRevealText>
          <InkRevealText as="p" className="skills__intro" start="top 84%">
            I start with the problem and data model, design clean APIs and applied intelligence,
            and ship complete systems built for everyday reliability.
          </InkRevealText>

          <div className="ripple" aria-hidden="true">
            <div className="ripple__water">
              <img
                className="ripple__ring"
                src="/assets/works/ripple-1.webp"
                alt=""
                style={{ opacity: litSteps >= 1 ? 0.35 : 0.08 }}
                loading="lazy"
              />
              <img
                className="ripple__ring"
                src="/assets/works/ripple-2.webp"
                alt=""
                style={{ opacity: litSteps >= 2 ? 0.55 : 0.08 }}
                loading="lazy"
              />
              <img
                className="ripple__ring"
                src="/assets/works/ripple-3.webp"
                alt=""
                style={{ opacity: litSteps >= 3 ? 0.85 : 0.08 }}
                loading="lazy"
              />
              <div className="ripple__petal-rest" ref={petalRef}>
                <img src="/assets/works/petal-2.webp" alt="" loading="lazy" />
              </div>
            </div>
            <ol className="ripple__steps">
              <li className={litSteps >= 1 ? 'is-lit' : ''}>MODEL</li>
              <li className={litSteps >= 2 ? 'is-lit' : ''}>BACKEND</li>
              <li className={litSteps >= 3 ? 'is-lit' : ''}>CLOUD</li>
            </ol>
          </div>

          <div className="stack-groups">
            {TECH_STACK.map((group) => (
              <div key={group.group} className="stack-group">
                <p className="label">{group.group}</p>
                <ul className="work-info__tags">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <ul className="skills__list">
          {SKILLS.map((skill) => (
            <li key={skill.title} className="skill link-host">
              <span className="skill__rule" aria-hidden="true" />
              <InkRevealText as="h3" className="skill__title" start="top 86%">
                {skill.title}
              </InkRevealText>
              <InkRevealText as="p" className="skill__text" start="top 86%">
                {skill.text}
              </InkRevealText>
              {skill.filter ? (
                <a
                  className="skill__link link"
                  href="/projects"
                  onClick={(e) => {
                    e.preventDefault()
                    onSelectFilter?.(skill.filter)
                  }}
                >
                  {skill.cta}
                  <ArrowUpRight className="icon" strokeWidth={2} aria-hidden="true" />
                </a>
              ) : (
                <a
                  className="skill__link link"
                  href={skill.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {skill.cta}
                  <ArrowUpRight className="icon" strokeWidth={2} aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ul>
        <span className="skills__end" aria-hidden="true" />
      </div>
    </section>
  )
}
