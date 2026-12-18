import gsap from 'gsap'

const PINK_PETALS = [
  '/assets/works/petal-1.webp',
  '/assets/works/petal-2.webp',
  '/assets/works/petal-3.webp',
  '/assets/works/petal-4.webp',
  '/assets/works/petal-5.webp',
]

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2
}

/**
 * Diagonal White Wind & Vivid Pink Sakura Petals Engine (Top-Right -> Bottom-Left)
 * - Sweeps bright white silk wind ribbons & soft mist diagonally from Top-Right to Bottom-Left
 * - Renders 48 vivid, crisp, saturated pink sakura petals directly inside the visible diagonal corridor
 */
export class WindLeafController {
  constructor() {
    this.canvas = null
    this.ctx = null
    this.sprites = []
    this.tween = null
    this.fallbackTimer = 0
    this.switched = false
    this.ribbons = []
    this.petals = []
    this.origin = null
    this.mode = 'route'
    this.init()
  }

  init() {
    if (typeof window === 'undefined') return
    const canvas = document.createElement('canvas')
    canvas.className = 'wind-leaf-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    document.body.appendChild(canvas)

    this.canvas = canvas
    this.ctx = canvas.getContext('2d')

    this.sprites = PINK_PETALS.map((src) => {
      const entry = { img: new Image(), tinted: null }
      entry.img.decoding = 'async'
      entry.img.onload = () => {
        const iw = entry.img.naturalWidth || 96
        const ih = entry.img.naturalHeight || 96
        const off = document.createElement('canvas')
        off.width = iw + 16
        off.height = ih + 16
        const octx = off.getContext('2d')
        if (octx) {
          octx.filter = 'saturate(2.6) contrast(1.22) brightness(0.9)'
          octx.shadowColor = 'rgba(190, 24, 93, 0.28)'
          octx.shadowBlur = 7
          octx.shadowOffsetX = -2
          octx.shadowOffsetY = 2
          octx.drawImage(entry.img, 8, 8, iw, ih)
          entry.tinted = off
        }
      }
      entry.img.src = src
      return entry
    })
  }

  resize() {
    if (!this.canvas || !this.ctx) return { w: 0, h: 0 }
    const w = document.documentElement.clientWidth
    const h = document.documentElement.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.max(1, Math.round(w * dpr))
    this.canvas.height = Math.max(1, Math.round(h * dpr))
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    return { w, h }
  }

  buildBasis(w, h) {
    const diag = Math.hypot(w, h) || 1
    // Unit direction from Top-Right (w, 0) -> Bottom-Left (0, h)
    const dx = -w / diag
    const dy = h / diag
    // Perpendicular unit axis
    const px = h / diag
    const py = w / diag
    // Half-width of visible screen perpendicular to diagonal
    const visibleHalfN = (w * Math.abs(px) + h * Math.abs(py)) * 0.42
    return { diag, dx, dy, px, py, cx: w * 0.5, cy: h * 0.5, visibleHalfN }
  }

  buildParticles(w, h, countRibbons, countPetals, origin) {
    const { diag, visibleHalfN } = this.buildBasis(w, h)
    const corridor = origin ? Math.min(w, h) * 0.24 : visibleHalfN * 0.86

    this.ribbons = Array.from({ length: countRibbons }, (_, i) => {
      const t = (i + 0.5) / countRibbons - 0.5
      return {
        lateral: t * corridor * 1.9 + (Math.random() - 0.5) * 32,
        len: diag * (0.3 + Math.random() * 0.34),
        amp: 14 + Math.random() * 28,
        freq: 0.004 + Math.random() * 0.005,
        phase: Math.random() * Math.PI * 2,
        speed: 0.9 + Math.random() * 0.3,
        delay: Math.random() * 0.16,
        width: 2.4 + Math.random() * 10,
        glowWidth: 12 + Math.random() * 22,
        alpha: 0.55 + Math.random() * 0.4,
        curl: Math.random() > 0.35 ? (Math.random() > 0.5 ? 1 : -1) * (16 + Math.random() * 24) : 0,
      }
    })

    this.petals = Array.from({ length: countPetals }, (_, i) => {
      // Depth layers: mid-ground (~34px) and lush foreground (~56-68px)
      const isForeground = i % 4 === 0
      const depth = isForeground ? 1.35 + Math.random() * 0.5 : 0.72 + Math.random() * 0.55
      const fanOut = ((i % 9) / 8 - 0.5) * 1.75 + (Math.random() - 0.5) * 0.25
      return {
        spriteIdx: i % this.sprites.length,
        // Funnel tightly near top-right corner then fan slightly as wind spreads toward bottom-left
        lateralStart: fanOut * corridor * 0.52,
        lateralSpread: fanOut * corridor * 0.48 + (Math.random() - 0.5) * 90,
        waveAmp: 14 + Math.random() * 34,
        waveFreq: 1.8 + Math.random() * 2.2,
        wavePhase: Math.random() * Math.PI * 2,
        rot0: Math.random() * 360,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (170 + Math.random() * 260),
        flipFreq: 2.0 + Math.random() * 3.0,
        flipPhase: Math.random() * Math.PI * 2,
        size: 36 * depth,
        alpha: isForeground ? 0.96 : 0.88 + Math.random() * 0.12,
        delay: (i / countPetals) * 0.24 + Math.random() * 0.05,
        travelBias: 0.92 + Math.random() * 0.22,
      }
    })
  }

  playRouteWind({ origin = null, onSwitch }) {
    window.clearTimeout(this.fallbackTimer)
    if (!this.canvas || !this.ctx) {
      onSwitch?.()
      return
    }

    this.tween?.kill()
    const { w, h } = this.resize()
    this.mode = 'route'
    this.origin = origin
    this.switched = false
    this.buildParticles(w, h, 20, 48, null)
    this.canvas.classList.add('is-active')

    const triggerSwitch = () => {
      if (this.switched) return
      this.switched = true
      window.clearTimeout(this.fallbackTimer)
      try {
        onSwitch?.()
      } catch (err) {
        console.error('[WindLeaf] Route switch failed:', err)
      }
    }

    const state = { p: 0 }
    const duration = 1.45
    // Guaranteed fail-safe switch in case RAF is throttled
    this.fallbackTimer = window.setTimeout(triggerSwitch, 480)

    this.tween = gsap.to(state, {
      p: 1,
      duration,
      ease: 'none',
      onUpdate: () => {
        if (!this.switched && state.p >= 0.3) {
          triggerSwitch()
        }
        this.render(state.p, w, h, true)
      },
      onComplete: () => {
        triggerSwitch()
        this.clear()
      },
    })
  }

  playButtonGust(origin) {
    if (!this.canvas || !this.ctx || (this.mode === 'route' && this.tween?.isActive())) return
    this.tween?.kill()
    const { w, h } = this.resize()
    this.mode = 'gust'
    this.origin = origin || { x: w * 0.65, y: h * 0.35 }
    this.buildParticles(w, h, 9, 20, this.origin)
    this.canvas.classList.add('is-active')

    const state = { p: 0 }
    this.tween = gsap.to(state, {
      p: 1,
      duration: 1.25,
      ease: 'none',
      onUpdate: () => this.render(state.p, w, h, false),
      onComplete: () => this.clear(),
    })
  }

  drawVectorPetalFallback(ctx, size) {
    const hw = size * 0.48
    const hh = size * 0.34
    const g = ctx.createLinearGradient(-hw, -hh, hw, hh)
    g.addColorStop(0, '#fbcfe8')
    g.addColorStop(0.55, '#f472b6')
    g.addColorStop(1, '#db2777')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(-hw, 0)
    ctx.bezierCurveTo(-hw * 0.3, -hh, hw * 0.55, -hh, hw, 0)
    ctx.bezierCurveTo(hw * 0.55, hh, -hw * 0.3, hh, -hw, 0)
    ctx.fill()
  }

  render(p, w, h, withMistCurtain) {
    const ctx = this.ctx
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)

    const { diag, dx, dy, px, py, cx, cy } = this.buildBasis(w, h)
    const anchorX = !withMistCurtain && this.origin ? this.origin.x : cx
    const anchorY = !withMistCurtain && this.origin ? this.origin.y : cy

    // 1. Airy white mist veil flowing Top-Right -> Bottom-Left (kept translucent so pink petals pop)
    if (withMistCurtain) {
      const inCurve = p < 0.3 ? easeInOutSine(p / 0.3) : 1 - easeInOutSine((p - 0.3) / 0.7)
      const mistOpacity = Math.max(0, Math.min(1, inCurve)) * 0.78
      const travelS = (easeInOutCubic(p) - 0.5) * diag * 1.42

      const gx0 = cx + dx * (travelS - diag * 0.65)
      const gy0 = cy + dy * (travelS - diag * 0.65)
      const gx1 = cx + dx * (travelS + diag * 0.65)
      const gy1 = cy + dy * (travelS + diag * 0.65)

      const grad = ctx.createLinearGradient(gx0, gy0, gx1, gy1)
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)')
      grad.addColorStop(0.28, `rgba(248, 250, 252, ${(mistOpacity * 0.85).toFixed(3)})`)
      grad.addColorStop(0.5, `rgba(255, 255, 255, ${mistOpacity.toFixed(3)})`)
      grad.addColorStop(0.72, `rgba(241, 245, 249, ${(mistOpacity * 0.8).toFixed(3)})`)
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)')

      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)
    }

    // 2. White silk wind ribbons curving diagonally from Top-Right -> Bottom-Left
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const r of this.ribbons) {
      const localP = Math.max(0, Math.min(1, (p - r.delay) / (1 - r.delay)))
      if (localP <= 0 || localP >= 1) continue

      const fade = Math.sin(localP * Math.PI)
      const sStartBase = withMistCurtain ? -diag * 0.6 - r.len : -120
      const sTravel = withMistCurtain ? (diag * 1.32 + r.len) * r.speed : diag * 0.68 * r.speed
      const sStart = sStartBase + easeOutCubic(localP) * sTravel
      const sEnd = sStart + r.len

      const steps = 18
      const tracePath = () => {
        ctx.beginPath()
        for (let k = 0; k <= steps; k++) {
          const u = k / steps
          const s = sStart + (sEnd - sStart) * u
          let n = r.lateral + Math.sin(s * r.freq + r.phase - localP * 4.5) * r.amp * (0.4 + 0.6 * u)
          if (r.curl && u > 0.74) {
            const cu = (u - 0.74) / 0.26
            n += Math.sin(cu * Math.PI * 1.2) * r.curl * cu
          }
          const x = anchorX + dx * s + px * n
          const y = anchorY + dy * s + py * n
          if (k === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
      }

      tracePath()
      ctx.strokeStyle = `rgba(216, 222, 234, ${(r.alpha * fade * 0.45).toFixed(3)})`
      ctx.lineWidth = r.glowWidth
      ctx.stroke()

      tracePath()
      ctx.strokeStyle = `rgba(255, 255, 255, ${(r.alpha * fade * 0.94).toFixed(3)})`
      ctx.lineWidth = r.width
      ctx.stroke()
    }
    ctx.restore()

    // 3. Vivid, saturated pink sakura petals sweeping Top-Right -> Bottom-Left above the mist
    for (const pt of this.petals) {
      const localP = Math.max(0, Math.min(1, (p - pt.delay) / (1 - pt.delay)))
      if (localP <= 0 || localP >= 1) continue

      const fade = Math.min(1, localP * 5.0) * Math.min(1, (1 - localP) * 4.2)
      const s0 = withMistCurtain ? -diag * 0.56 : -80
      const s1 = withMistCurtain ? diag * 0.62 : diag * 0.56
      const s = s0 + (s1 - s0) * easeOutCubic(localP) * pt.travelBias
      const n =
        pt.lateralStart +
        pt.lateralSpread * localP +
        Math.sin(localP * pt.waveFreq * Math.PI + pt.wavePhase) * pt.waveAmp

      const x = anchorX + dx * s + px * n
      const y = anchorY + dy * s + py * n
      const rot = ((pt.rot0 + pt.rotSpeed * localP) * Math.PI) / 180
      const flutter = 0.42 + 0.58 * Math.abs(Math.cos(localP * pt.flipFreq * Math.PI + pt.flipPhase))

      const entry = this.sprites[pt.spriteIdx]
      const bitmap = entry?.tinted || (entry?.img?.complete && entry.img.naturalWidth > 0 ? entry.img : null)
      ctx.save()
      ctx.globalAlpha = pt.alpha * fade
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.scale(1, flutter)

      if (bitmap) {
        const bw = bitmap.width || bitmap.naturalWidth
        const bh = bitmap.height || bitmap.naturalHeight
        const aspect = bh / Math.max(1, bw)
        const drawW = pt.size
        const drawH = pt.size * aspect
        ctx.drawImage(bitmap, -drawW * 0.5, -drawH * 0.5, drawW, drawH)
      } else {
        this.drawVectorPetalFallback(ctx, pt.size)
      }
      ctx.restore()
    }
  }

  clear() {
    window.clearTimeout(this.fallbackTimer)
    this.tween?.kill()
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    }
    this.canvas?.classList.remove('is-active')
    this.origin = null
  }

  destroy() {
    this.clear()
    this.canvas?.remove()
  }
}
