import { useCallback, useEffect, useImperativeHandle, useRef, forwardRef } from 'react'

/**
 * Fullscreen infinite-loop 3D Concave Cylindrical Carousel.
 * Supports wheel, pointer drag, arrow keys, clicking side cards to roll,
 * and clicking the centered card to inspect fullscreen.
 */
export const CylinderCarousel = forwardRef(function CylinderCarousel(
  { items, activeIndex = 0, isSettled = true, onActiveChange, onSettledChange, onItemClick, renderItem },
  ref
) {
  const stageRef = useRef(null)
  const cardRefs = useRef([])

  const total = items.length
  const stepDeg = total > 0 ? 360 / total : 45

  const angleRef = useRef(0)
  const velRef = useRef(0)
  const snapTargetRef = useRef(null)
  const settledRef = useRef(true)
  const activeIdxRef = useRef(0)
  const dragRef = useRef({ active: false, startX: 0, startY: 0, lastX: 0, moved: false })

  const emitSettled = useCallback(
    (next) => {
      if (settledRef.current !== next) {
        settledRef.current = next
        onSettledChange?.(next)
      }
    },
    [onSettledChange]
  )

  const renderFrame = useCallback(() => {
    if (!total) return
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
    const itemW = Math.max(300, Math.min(560, vw * 0.39))
    const radius = Math.max(460, Math.round((itemW + 88) / (2 * Math.tan(Math.PI / total))))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const thetaDeg = angleRef.current
    let bestIdx = 0
    let bestAbs = 999

    cardRefs.current.forEach((card, i) => {
      if (!card) return
      let relDeg = i * stepDeg - thetaDeg
      while (relDeg > 180) relDeg -= 360
      while (relDeg < -180) relDeg += 360

      const absDeg = Math.abs(relDeg)
      if (absDeg < bestAbs) {
        bestAbs = absDeg
        bestIdx = i
      }

      if (absDeg > 92) {
        card.style.opacity = '0'
        card.style.pointerEvents = 'none'
        card.style.transform = `translate3d(0, 0, -900px) scale(0.5)`
        return
      }

      const rad = (relDeg * Math.PI) / 180
      const focus = Math.max(0, Math.cos(rad))
      // Stronger focus curve so center card stands larger than closer +Z concave side cards
      const scale = 0.68 + 0.46 * Math.pow(focus, 2.4)
      const fade = absDeg > 64 ? Math.max(0, 1 - (absDeg - 64) / 28) : 1
      const opacity = fade * (0.42 + 0.58 * focus)
      const zIndex = Math.round((Math.cos(rad) + 1) * 50)

      if (reduced) {
        const xFlat = relDeg * 7.2
        card.style.transform = `translate3d(${xFlat.toFixed(1)}px, 0, 0) scale(${scale.toFixed(
          3
        )})`
      } else {
        card.style.transform = `translate3d(0, 0, ${radius}px) rotateY(${(-relDeg).toFixed(
          2
        )}deg) translate3d(0, 0, ${-radius}px) scale(${scale.toFixed(3)})`
      }

      card.style.opacity = opacity.toFixed(3)
      card.style.zIndex = String(zIndex)
      card.style.pointerEvents = absDeg < 80 ? 'auto' : 'none'
      card.dataset.focused = absDeg < 14 ? 'true' : 'false'
    })

    if (bestIdx !== activeIdxRef.current) {
      activeIdxRef.current = bestIdx
      onActiveChange?.(bestIdx)
    }
  }, [total, stepDeg, onActiveChange])

  const stepBy = useCallback(
    (deltaSteps) => {
      if (!total) return
      const base =
        snapTargetRef.current !== null
          ? snapTargetRef.current
          : Math.round(angleRef.current / stepDeg) * stepDeg
      snapTargetRef.current = base + deltaSteps * stepDeg
      velRef.current = 0
      emitSettled(false)
    },
    [total, stepDeg, emitSettled]
  )

  const rollToCard = useCallback(
    (index) => {
      if (!total) return
      let relDeg = index * stepDeg - angleRef.current
      while (relDeg > 180) relDeg -= 360
      while (relDeg < -180) relDeg += 360
      if (Math.abs(relDeg) < 0.5) return
      snapTargetRef.current = angleRef.current + relDeg
      velRef.current = 0
      emitSettled(false)
    },
    [total, stepDeg, emitSettled]
  )

  useImperativeHandle(ref, () => ({ stepBy, rollToCard }), [stepBy, rollToCard])

  // Continuous RAF loop: drag -> coast inertia -> smooth detent spring -> settled reveal
  useEffect(() => {
    let rafId = 0

    const tick = () => {
      const drag = dragRef.current

      if (drag.active && drag.moved) {
        emitSettled(false)
      } else if (snapTargetRef.current !== null) {
        const diff = snapTargetRef.current - angleRef.current
        angleRef.current += diff * 0.14
        if (Math.abs(diff) < 0.14) {
          angleRef.current = snapTargetRef.current
          snapTargetRef.current = null
          emitSettled(true)
        }
      } else if (Math.abs(velRef.current) > 0.02) {
        angleRef.current += velRef.current
        velRef.current *= 0.91
        emitSettled(false)
        if (Math.abs(velRef.current) < 0.42) {
          velRef.current = 0
          snapTargetRef.current = Math.round(angleRef.current / stepDeg) * stepDeg
        }
      } else if (!settledRef.current && !drag.active) {
        snapTargetRef.current = Math.round(angleRef.current / stepDeg) * stepDeg
      }

      renderFrame()
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    const onResize = () => renderFrame()
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
    }
  }, [stepDeg, renderFrame, emitSettled])

  // Native wheel capture on stage: prevents page scroll & rolls infinitely
  useEffect(() => {
    const el = stageRef.current
    if (!el) return

    const onWheel = (e) => {
      e.preventDefault()
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (Math.abs(delta) < 0.5) return
      snapTargetRef.current = null
      velRef.current = Math.max(-24, Math.min(24, velRef.current + delta * 0.065))
      emitSettled(false)
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [emitSettled])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (document.documentElement.classList.contains('is-locked')) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepBy(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepBy(-1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [stepBy])

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      moved: false,
    }
  }

  const onPointerMove = (e) => {
    const d = dragRef.current
    if (!d.active) return
    const totalDx = Math.abs(e.clientX - d.startX)
    const totalDy = Math.abs(e.clientY - d.startY)
    if (!d.moved && totalDx < 12 && totalDy < 12) return

    if (!d.moved) {
      d.moved = true
      snapTargetRef.current = null
      velRef.current = 0
    }

    const dx = e.clientX - d.lastX
    d.lastX = e.clientX
    angleRef.current -= dx * 0.22
    velRef.current = Math.max(-20, Math.min(20, -dx * 0.24))
    emitSettled(false)
  }

  const onPointerUp = () => {
    const d = dragRef.current
    if (!d.active) return
    d.active = false
    if (d.moved && Math.abs(velRef.current) < 0.45) {
      snapTargetRef.current = Math.round(angleRef.current / stepDeg) * stepDeg
    }
    setTimeout(() => {
      d.moved = false
    }, 80)
  }

  return (
    <div
      ref={stageRef}
      className="cred-cc-stage"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      {items.map((item, i) => {
        const isFocused = activeIndex === i
        return (
          <div
            key={item.id}
            ref={(el) => {
              cardRefs.current[i] = el
            }}
            className={`cred-cc-card ${isFocused ? 'is-focused' : ''}`}
            role="button"
            tabIndex={0}
            onClick={() => {
              if (dragRef.current.moved) return
              if (isFocused) {
                onItemClick?.(i, true)
              } else {
                rollToCard(i)
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                if (isFocused) onItemClick?.(i, true)
                else rollToCard(i)
              }
            }}
            aria-label={
              isFocused ? `Open ${item.title} fullscreen` : `Roll to ${item.title}`
            }
          >
            {renderItem(item, i, isFocused && isSettled)}
          </div>
        )
      })}
    </div>
  )
})
