import { useEffect, useRef, useState } from 'react'

/**
 * Interactive vertical Katana Sword scrollbar along the right edge.
 * Syncs directly to native/Lenis scrollY via DOM transform (zero React re-renders)
 * and supports pointer dragging + track clicking across desktop and mobile.
 */
export function KatanaScrollbar({ route, onScrollTo }) {
  const trackRef = useRef(null)
  const thumbRef = useRef(null)
  const dragRef = useRef(null)
  const [scrollable, setScrollable] = useState(false)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    let cachedMaxScroll = 0
    let cachedTravel = 1

    const updateThumbPosition = () => {
      const thumb = thumbRef.current
      if (!thumb || cachedMaxScroll <= 24) return

      const scrollY = window.scrollY
      const progress = Math.max(0, Math.min(1, scrollY / cachedMaxScroll))
      thumb.style.transform = `translate3d(0, ${(progress * cachedTravel).toFixed(1)}px, 0)`

      const distToEnd = cachedMaxScroll - scrollY
      if (progress >= 0.94 || distToEnd <= 32) {
        thumb.classList.add('is-flipped')
      } else if (scrollY <= 32 || progress <= 0.04) {
        thumb.classList.remove('is-flipped')
      }
    }

    const measureAndSync = () => {
      const doc = document.documentElement
      cachedMaxScroll = Math.max(0, doc.scrollHeight - doc.clientHeight)
      const canScroll = cachedMaxScroll > 24
      setScrollable((prev) => (prev === canScroll ? prev : canScroll))

      const track = trackRef.current
      const thumb = thumbRef.current
      if (track && thumb && canScroll) {
        cachedTravel = Math.max(1, track.clientHeight - thumb.offsetHeight)
      }
      updateThumbPosition()
    }

    measureAndSync()
    const rafId = requestAnimationFrame(measureAndSync)

    window.addEventListener('scroll', updateThumbPosition, { passive: true })
    window.addEventListener('resize', measureAndSync, { passive: true })

    const ro = new ResizeObserver(measureAndSync)
    ro.observe(document.body)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', updateThumbPosition)
      window.removeEventListener('resize', measureAndSync)
      ro.disconnect()
    }
  }, [route])

  const scrollFromClientY = (clientY, immediate) => {
    const track = trackRef.current
    const thumb = thumbRef.current
    if (!track || !thumb) return

    const rect = track.getBoundingClientRect()
    const thumbH = thumb.offsetHeight || 104
    const travel = Math.max(1, rect.height - thumbH)
    const offset = dragRef.current ? dragRef.current.gripOffset : thumbH * 0.5
    const y = clientY - rect.top - offset
    const ratio = Math.max(0, Math.min(1, y / travel))

    const doc = document.documentElement
    const maxScroll = Math.max(0, doc.scrollHeight - doc.clientHeight)
    const targetScroll = ratio * maxScroll

    if (onScrollTo) {
      onScrollTo(targetScroll, immediate)
    } else {
      window.scrollTo({ top: targetScroll, behavior: immediate ? 'auto' : 'smooth' })
    }
  }

  const handleThumbPointerDown = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const thumb = thumbRef.current
    if (!thumb) return
    const rect = thumb.getBoundingClientRect()
    dragRef.current = { gripOffset: e.clientY - rect.top }
    setDragging(true)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // Ignore if synthetic pointer
    }
  }

  const handleThumbPointerMove = (e) => {
    if (!dragRef.current) return
    scrollFromClientY(e.clientY, true)
  }

  const handleThumbPointerUp = (e) => {
    if (!dragRef.current) return
    dragRef.current = null
    setDragging(false)
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // Ignore
    }
  }

  const handleTrackPointerDown = (e) => {
    if (e.target.closest('.katana-scroll__thumb')) return
    scrollFromClientY(e.clientY, false)
  }

  return (
    <div
      className={`katana-scroll ${scrollable ? 'is-visible' : ''} ${dragging ? 'is-dragging' : ''}`}
      aria-hidden="true"
    >
      <div className="katana-scroll__track" ref={trackRef} onPointerDown={handleTrackPointerDown}>
        <span className="katana-scroll__rail" />
        <div
          className="katana-scroll__thumb"
          ref={thumbRef}
          onPointerDown={handleThumbPointerDown}
          onPointerMove={handleThumbPointerMove}
          onPointerUp={handleThumbPointerUp}
          onPointerCancel={handleThumbPointerUp}
          title="Drag sword to scroll"
        >
          <svg
            className="katana-scroll__svg"
            viewBox="0 0 36 168"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="katana-blade-grad" x1="14" y1="54" x2="22" y2="162" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#d8dce3" />
                <stop offset="48%" stopColor="#f5f7fa" />
                <stop offset="100%" stopColor="#aeb5c2" />
              </linearGradient>
              <linearGradient id="katana-edge-grad" x1="18" y1="54" x2="18" y2="164" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#d0d6e0" stopOpacity="0.7" />
              </linearGradient>
              <linearGradient id="katana-hilt-grad" x1="14" y1="6" x2="22" y2="48" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1e1e24" />
                <stop offset="100%" stopColor="#0f0f13" />
              </linearGradient>
            </defs>

            {/* Kashira (pommel cap) + crimson sageo knot */}
            <rect x="14.5" y="3" width="7" height="4.5" rx="2" fill="#2c2d35" stroke="#8a909e" strokeWidth="0.9" />
            <circle cx="18" cy="2.2" r="1.4" fill="#dc3c52" />

            {/* Tsuka (hilt) with crimson-diamond ito wrap */}
            <rect x="15" y="7.5" width="6" height="39" rx="1.2" fill="url(#katana-hilt-grad)" stroke="#3e414c" strokeWidth="0.8" />
            <path
              d="M15 11.5 L21 15.5 L15 19.5 L21 23.5 L15 27.5 L21 31.5 L15 35.5 L21 39.5 L15 43.5"
              stroke="#dc3c52"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.88"
            />
            <path
              d="M21 11.5 L15 15.5 L21 19.5 L15 23.5 L21 27.5 L15 31.5 L21 35.5 L15 39.5 L21 43.5"
              stroke="#3a3d47"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Fuchi ferrule */}
            <rect x="14.2" y="45.5" width="7.6" height="3.2" rx="0.8" fill="#2b2d35" stroke="#8a909e" strokeWidth="0.7" />

            {/* Tsuba (sword handguard) */}
            <ellipse cx="18" cy="50.5" rx="10.5" ry="3.2" fill="#1b1c22" stroke="#9aa0ae" strokeWidth="1.1" />
            <ellipse cx="18" cy="50.5" rx="6.5" ry="1.6" fill="none" stroke="#dc3c52" strokeWidth="0.75" opacity="0.78" />

            {/* Habaki blade collar */}
            <path d="M15.2 52.8 H20.8 L20.4 57.5 H15.6 Z" fill="#c9a86b" stroke="#6f5a33" strokeWidth="0.6" />

            {/* Nagasa (curved-tip Japanese katana blade pointing down) */}
            <path
              d="M15.7 57.5 L15.5 142 C15.5 152 16.5 159.5 18.2 164.5 C20.4 157.5 21.1 149.5 20.8 140 L20.3 57.5 Z"
              fill="url(#katana-blade-grad)"
              stroke="#5c6270"
              strokeWidth="0.85"
              strokeLinejoin="round"
            />

            {/* Shinogi ridge + wavy hamon temper sheen */}
            <path
              d="M17.4 58 L17.3 144 Q17.6 154 18.2 163"
              stroke="#686e7d"
              strokeWidth="0.65"
              opacity="0.55"
            />
            <path
              d="M19.3 60 Q18.6 74 19.4 88 T19.2 116 T19.4 142 Q19.2 152 18.3 161"
              stroke="url(#katana-edge-grad)"
              strokeWidth="1.1"
              fill="none"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
