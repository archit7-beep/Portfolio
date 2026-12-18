import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { WorkSection } from './components/WorkSection'
import { SkillsSection } from './components/SkillsSection'
import { ProfileSection } from './components/ProfileSection'
import { ContactFooter } from './components/ContactFooter'
import { PagePetals } from './components/PagePetals'
import { ProjectsPage } from './pages/ProjectsPage'
import { ProfilePage } from './pages/ProfilePage'
import { CredentialsPage } from './pages/CredentialsPage'
import { InkBleedController } from './gl/InkBleedEngine'
import { WindLeafController } from './gl/WindLeafEngine'
import { KatanaScrollbar } from './components/KatanaScrollbar'
import { SamuraiSlashIntro } from './components/SamuraiSlashIntro'

gsap.registerPlugin(ScrollTrigger)

function normalizePath(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/projects' || clean === '/profile') return clean
  if (clean === '/credential' || clean === '/credentials') return '/credential'
  return '/'
}

export function App() {
  const [route, setRoute] = useState(() => normalizePath(window.location.pathname))
  const [activeFilter, setActiveFilter] = useState('All')
  const [credFullscreen, setCredFullscreen] = useState(() => normalizePath(window.location.pathname) === '/credential')
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light'
    return window.localStorage.getItem('as-theme') === 'dark' ? 'dark' : 'light'
  })
  const lenisRef = useRef(null)
  const inkEngineRef = useRef(null)
  const windEngineRef = useRef(null)
  const lastClickPointRef = useRef(null)

  useEffect(() => {
    const engine = new InkBleedController()
    const wind = new WindLeafController()
    inkEngineRef.current = engine
    windEngineRef.current = wind

    const onPointerDown = (e) => {
      lastClickPointRef.current = { x: e.clientX, y: e.clientY }
    }
    const onGlobalButtonClick = (e) => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduced) return
      const target = e.target
      if (!(target instanceof Element)) return
      const btn = target.closest('.ink-btn, .erga-dock__btn, .skill__link, .work-info__link')
      if (!btn || btn.closest('.site-header__logo--toggle')) return
      const pt =
        e.detail === 0
          ? (() => {
              const r = btn.getBoundingClientRect()
              return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 }
            })()
          : { x: e.clientX, y: e.clientY }
      wind.playButtonGust(pt)
    }

    const onContextMenu = (e) => e.preventDefault()
    const onDragStart = (e) => {
      if (
        e.target instanceof Element &&
        (e.target.tagName === 'IMG' || e.target.closest('svg, canvas'))
      ) {
        e.preventDefault()
      }
    }

    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('contextmenu', onContextMenu)
    window.addEventListener('dragstart', onDragStart)
    document.addEventListener('click', onGlobalButtonClick, { passive: true })

    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('contextmenu', onContextMenu)
      window.removeEventListener('dragstart', onDragStart)
      document.removeEventListener('click', onGlobalButtonClick)
      engine.destroy()
      wind.destroy()
      inkEngineRef.current = null
      windEngineRef.current = null
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem('as-theme', theme)
    } catch {
      // Ignore storage access restriction
    }
  }, [theme])

  const prepareThemeSnapshot = useCallback(() => {
    inkEngineRef.current?.scheduleCapture(route, 0)
  }, [route])

  const toggleTheme = useCallback(
    (originEl, point) => {
      const next = theme === 'dark' ? 'light' : 'dark'
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      let cx = 44
      let cy = 44
      if (point && typeof point.x === 'number' && typeof point.y === 'number') {
        cx = point.x
        cy = point.y
      } else {
        const el =
          originEl && typeof originEl.getBoundingClientRect === 'function'
            ? originEl
            : document.querySelector('.site-header__logo')
        if (el) {
          const rect = el.getBoundingClientRect()
          cx = rect.left + rect.width * 0.5
          cy = rect.top + rect.height * 0.5
        }
      }

      if (reduced || !inkEngineRef.current) {
        document.documentElement.dataset.theme = next
        setTheme(next)
        return
      }

      void inkEngineRef.current.play({
        cx,
        cy,
        toDark: next === 'dark',
        route,
        applyDomTheme: () => {
          flushSync(() => {
            document.documentElement.dataset.theme = next
            setTheme(next)
          })
        },
      })
    },
    [theme, route]
  )

  // Press 'T' shortcut to toggle theme from A·S seal with ink-bleed spread
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const tag = e.target?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) return
      if (e.key === 't' || e.key === 'T') {
        toggleTheme(document.querySelector('.site-header__logo'))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [toggleTheme])

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname))
      requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.9,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => {
      ScrollTrigger.refresh()
      inkEngineRef.current?.scheduleCapture(route, 220)
    }, 100)
    return () => clearTimeout(id)
  }, [route])

  useEffect(() => {
    const onSettled = () => inkEngineRef.current?.scheduleCapture(route, 240)
    window.addEventListener('scroll', onSettled, { passive: true })
    window.addEventListener('resize', onSettled, { passive: true })
    return () => {
      window.removeEventListener('scroll', onSettled)
      window.removeEventListener('resize', onSettled)
    }
  }, [route])

  const scrollImmediateOrLenis = useCallback((target, immediate = false) => {
    if (immediate) {
      window.scrollTo(0, typeof target === 'number' ? target : 0)
      document.documentElement.scrollTop = typeof target === 'number' ? target : 0
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { immediate: true, force: true })
      }
      return
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.05 })
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' })
    } else {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  const navigate = useCallback(
    (to) => {
      if (!to) return
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const wind = windEngineRef.current
      const origin = lastClickPointRef.current

      // Handle hash links like '#skills', '/#contact', '#top'
      if (to.startsWith('#') || to.startsWith('/#')) {
        const hash = to.startsWith('/#') ? to.slice(1) : to
        const needsHome = route !== '/'
        const applyHashRoute = () => {
          window.history.pushState({}, '', `/${hash === '#top' ? '' : hash}`)
          setRoute('/')
          setTimeout(() => {
            if (hash === '#top') {
              scrollImmediateOrLenis(0, true)
            } else {
              const el = document.querySelector(hash)
              if (el) scrollImmediateOrLenis(el, false)
            }
            ScrollTrigger.refresh()
          }, 90)
        }

        if (needsHome) {
          if (!reduced && wind) {
            wind.playRouteWind({ origin, onSwitch: applyHashRoute })
          } else {
            applyHashRoute()
          }
        } else if (hash === '#top') {
          if (!reduced && wind) wind.playButtonGust(origin)
          scrollImmediateOrLenis(0, false)
        } else {
          if (!reduced && wind) wind.playButtonGust(origin)
          const el = document.querySelector(hash)
          if (el) scrollImmediateOrLenis(el, false)
        }
        return
      }

      const nextRoute = normalizePath(to)
      if (nextRoute !== route) {
        const applyNextRoute = () => {
          window.history.pushState({}, '', nextRoute)
          setRoute(nextRoute)
          scrollImmediateOrLenis(0, true)
          requestAnimationFrame(() => {
            scrollImmediateOrLenis(0, true)
            ScrollTrigger.refresh()
          })
        }

        if (!reduced && wind) {
          wind.playRouteWind({ origin, onSwitch: applyNextRoute })
        } else {
          applyNextRoute()
        }
      } else {
        if (!reduced && wind) wind.playButtonGust(origin)
        scrollImmediateOrLenis(0, false)
      }
    },
    [route, scrollImmediateOrLenis]
  )

  const handleSelectFilterAndOpenProjects = useCallback(
    (filter) => {
      setActiveFilter(filter)
      navigate('/projects')
    },
    [navigate]
  )

  const isSubpage = route !== '/'

  return (
    <>
      <Header
        currentRoute={route}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={toggleTheme}
        onPrepareTheme={prepareThemeSnapshot}
      />
      <main>
        {route === '/' && (
          <>
            <Hero onNavigate={navigate} />
            <WorkSection onNavigate={navigate} />
            <SkillsSection onSelectFilter={handleSelectFilterAndOpenProjects} />
            <ProfileSection onNavigate={navigate} />
          </>
        )}

        {route === '/projects' && (
          <ProjectsPage
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            onNavigate={navigate}
          />
        )}

        {route === '/profile' && <ProfilePage onNavigate={navigate} />}

        {route === '/credential' && (
          <CredentialsPage onNavigate={navigate} onStageModeChange={setCredFullscreen} />
        )}

        {!(route === '/credential' && credFullscreen) && (
          <ContactFooter onNavigate={navigate} isSubpage={isSubpage} />
        )}
      </main>
      <PagePetals key={route} />
      <KatanaScrollbar route={route} onScrollTo={scrollImmediateOrLenis} />
      <SamuraiSlashIntro />
    </>
  )
}

export default App
