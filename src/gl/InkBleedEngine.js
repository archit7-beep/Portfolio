import gsap from 'gsap'
import { domToCanvas } from 'modern-screenshot'

/**
 * WebGL2 Ink-Bleed Theme Transition Engine
 * Adapts codemure-official/ink-bleed-theme-changer (MIT License) with:
 * - Pre-cached live viewport snapshot (uFrom) via modern-screenshot (native CSS4/SVG/filter fidelity)
 * - Direct per-pixel marbled ink & curled tendril compositing over the live target DOM (alpha -> 0 reveals crisp live UI)
 * - Clean cross-fade fallback when WebGL2 is unavailable or capture fails
 */
const NOISE_SIZE = 256
const NOISE_CELLS = 32

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildNoiseChannel(rand) {
  const gx = new Float32Array(NOISE_CELLS * NOISE_CELLS)
  const gy = new Float32Array(NOISE_CELLS * NOISE_CELLS)
  for (let i = 0; i < gx.length; i++) {
    const a = rand() * Math.PI * 2
    gx[i] = Math.cos(a)
    gy[i] = Math.sin(a)
  }
  const texelsPerCell = NOISE_SIZE / NOISE_CELLS
  const out = new Float32Array(NOISE_SIZE * NOISE_SIZE)
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)
  const at = (cx, cy) =>
    ((cy + NOISE_CELLS) % NOISE_CELLS) * NOISE_CELLS + ((cx + NOISE_CELLS) % NOISE_CELLS)

  for (let y = 0; y < NOISE_SIZE; y++) {
    const py = (y + 0.5) / texelsPerCell
    const cy = Math.floor(py)
    const fy = py - cy
    const v = fade(fy)
    for (let x = 0; x < NOISE_SIZE; x++) {
      const px = (x + 0.5) / texelsPerCell
      const cx = Math.floor(px)
      const fx = px - cx
      const u = fade(fx)
      const i00 = at(cx, cy)
      const i10 = at(cx + 1, cy)
      const i01 = at(cx, cy + 1)
      const i11 = at(cx + 1, cy + 1)
      const n00 = gx[i00] * fx + gy[i00] * fy
      const n10 = gx[i10] * (fx - 1) + gy[i10] * fy
      const n01 = gx[i01] * fx + gy[i01] * (fy - 1)
      const n11 = gx[i11] * (fx - 1) + gy[i11] * (fy - 1)
      const nx0 = n00 + (n10 - n00) * u
      const nx1 = n01 + (n11 - n01) * u
      out[y * NOISE_SIZE + x] = Math.max(-1, Math.min(1, (nx0 + (nx1 - nx0) * v) * 1.45))
    }
  }
  return out
}

const VERT_SRC = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`

const FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D uFrom;
uniform sampler2D uNoise;
uniform vec2 uRes;
uniform float uCanvasScale;
uniform vec2 uCenter;
uniform float uRadius;
uniform float uCleanup;
uniform float uTime;
uniform float uRef;
uniform vec2 uSeed;
uniform mat2 uSeedRot;
uniform vec3 uRimColor;
uniform float uRimWeight;

out vec4 outColor;

const float INV_CELLS = 1.0 / ${NOISE_CELLS.toFixed(1)};
const float A_LOBE = 0.25;
const float A_BLOB = 0.23;
const float A_SUM = A_LOBE + A_BLOB;
const float TENDRIL_REACH = 0.34;
const float FIBRE_PX = 2.0;
const float THIN_MAX_PX = 44.0;
const float WISP_PX = 96.0;
const float SPECK_PX = 24.0;
const float HAZE_PX = 42.0;
const mat2 OCT = mat2(0.8, 0.6, -0.6, 0.8) * 2.03;

float gnoise(vec2 p) {
  return textureLod(uNoise, p * INV_CELLS, 0.0).r * 2.0 - 1.0;
}

float gnoise2(vec2 p) {
  return textureLod(uNoise, p * INV_CELLS, 0.0).g * 2.0 - 1.0;
}

float fbm3(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { s += a * gnoise(p); p = OCT * p + 17.13; a *= 0.5; }
  return s / 0.875;
}

float fbm4(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * gnoise(p); p = OCT * p + 17.13; a *= 0.5; }
  return s / 0.9375;
}

float fbm5(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * gnoise(p); p = OCT * p + 17.13; a *= 0.5; }
  return s / 0.96875;
}

vec3 sampleFrom(vec2 uv) {
  return texture(uFrom, clamp(uv, vec2(0.0005), vec2(0.9995))).rgb;
}

void main() {
  vec2 devPx = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = devPx / uRes;
  vec2 css = devPx / uCanvasScale;
  vec2 rel = css - uCenter;
  float d = length(rel);
  float R = uRadius;
  float cleanup = uCleanup;

  // Inner fast path: 100% live new-theme DOM shines through
  float inner = R * (1.0 - A_SUM) + cleanup - FIBRE_PX - THIN_MAX_PX - 12.0;
  if (d < inner) {
    outColor = vec4(0.0, 0.0, 0.0, 0.0);
    return;
  }

  // Outer fast path: untouched old-theme snapshot
  float outer = R * (1.0 + A_SUM) * (1.0 + TENDRIL_REACH) + cleanup + FIBRE_PX + WISP_PX + 12.0;
  if (d > outer) {
    outColor = vec4(sampleFrom(uv), 1.0);
    return;
  }

  float t = uTime;
  vec2 p = rel / uRef;
  vec2 dir = uSeedRot * (rel / max(d, 1e-3));

  // Two-stage advective curl + vortex domain warp for fluid marbled eddies
  vec2 q = p * 2.5 + uSeed;
  vec2 w1 = vec2(
    fbm4(q + vec2(0.0, 0.28 * t)),
    fbm4(q + vec2(5.2, 1.3) - vec2(0.24 * t, 0.0))
  );
  vec2 swirl = vec2(-w1.y, w1.x) * 1.15;
  vec2 w2 = vec2(
    fbm4(q + 1.85 * w1 + 0.92 * swirl + vec2(1.7, 9.2)),
    fbm4(q + 1.85 * w1 - 0.92 * swirl + vec2(8.3, 2.8))
  );

  float blob = fbm5(q + 2.45 * w2 + vec2(0.11 * t, -0.08 * t));
  vec2 lq = dir * 0.95 + uSeed.yx * 0.37 + vec2(0.05 * t);
  float lobes = gnoise(lq) * 0.72 + gnoise(lq * 2.15 + 9.1) * 0.28;
  float reach = clamp(1.0 + A_LOBE * 1.45 * lobes + A_BLOB * 1.45 * blob, 1.0 - A_SUM, 1.0 + A_SUM);
  float f = d - R * reach;

  // Curled, S-shaped calligraphy filaments extending outward from the blob
  float gate = smoothstep(-0.35, 0.42, fbm3(dir * 1.65 + uSeed * 0.61 + 3.7));
  vec2 tq = dir * 2.1 + (d / uRef) * vec2(2.4, -1.9) + 1.45 * w2 + 0.72 * swirl + uSeed * 1.7 + vec2(0.0, 0.16 * t);
  float n = fbm4(tq);
  float ridgePx = abs(n) * max(d, 26.0) / 3.8;
  float lenN = gnoise(dir * 3.1 + uSeed * 0.43 + vec2(0.09 * t)) * 0.5 + 0.5;
  float L = TENDRIL_REACH * R * gate * (0.38 + 0.62 * lenN);
  float along = clamp(f / max(L, 1.0), 0.0, 1.0);
  float width = clamp(R * 0.028, 1.8, 11.5) * (1.0 - along * along) * gate;
  float ft = max(f - L, ridgePx - width);
  float k = 7.5;
  float hh = clamp(0.5 + 0.5 * (ft - f) / k, 0.0, 1.0);
  f = mix(ft, f, hh) - k * hh * (1.0 - hh);

  // Fine paper fibres along the wet edge
  vec2 fq = css * 0.34 + uSeed * 13.0;
  float fibre = gnoise2(fq) * 0.65 + gnoise2(OCT * fq + 5.3) * 0.35;
  f += fibre * FIBRE_PX;
  f -= cleanup;

  // Soft ink front density
  float soft = 1.8;
  float inked = 1.0 - smoothstep(-soft, soft, f);
  float thinW = mix(5.0, THIN_MAX_PX, clamp(blob * 0.75 + 0.35, 0.0, 1.0));
  float density = mix(0.56, 1.0, smoothstep(0.0, thinW, -f));
  float cov = inked * density;

  // Swirling detached ink-smoke wisps curling ahead of the main frontier
  float wispRange = clamp(1.0 - f / WISP_PX, 0.0, 1.0) * smoothstep(14.0, 96.0, R);
  float ribbonNoise = abs(fbm4(q * 1.45 + 2.85 * w2 + 0.6 * swirl));
  float ribbon = (1.0 - smoothstep(0.03, 0.23, ribbonNoise)) * smoothstep(-0.2, 0.45, w2.x + 0.35 * lobes);
  float wispCov = ribbon * wispRange * wispRange * 0.68;

  // Translucent pigment diffusion haze into paper
  float hazeW = mix(8.0, HAZE_PX, clamp(0.5 + 0.5 * blob, 0.0, 1.0));
  float haze = (1.0 - smoothstep(0.0, hazeW, f)) * smoothstep(-0.25, 0.55, 0.35 * fibre + 0.65 * w2.y);
  float bleedAhead = max(wispCov, haze * 0.34) * step(0.0, f);
  cov = max(cov, bleedAhead);

  // Micro-droplets ahead of tips
  float ahead = clamp(f / SPECK_PX, 0.0, 1.0);
  if (f > 0.0 && ahead < 1.0) {
    float sn = gnoise2(css * 0.52 + uSeed * 7.0 + 41.0) * 0.5 + 0.5;
    float th = mix(0.79, 0.96, ahead);
    cov = max(cov, smoothstep(th, th + 0.04, sn) * 0.78 * (1.0 - ahead));
  }

  // Velvety ink / cream pigment pooled along tendrils, swirls & frontier
  float rimX = (f + soft * 1.1) / (soft * 1.6 + 1.8);
  float edgeRim = exp(-rimX * rimX) * inked;
  float plumeRim = max(edgeRim, bleedAhead * 0.92);
  float rimStrength = clamp(plumeRim * uRimWeight, 0.0, 0.86);

  // Premultiplied alpha over the live target-theme DOM underneath:
  // cov -> 1, rim -> 0 yields alpha -> 0 so live new DOM shows at full clarity.
  vec3 from = sampleFrom(uv);
  float wTo = clamp(cov * (1.0 - rimStrength), 0.0, 1.0);
  float alpha = clamp(1.0 - wTo, 0.0, 1.0);
  float wFrom = (1.0 - cov) * (1.0 - rimStrength);
  vec3 premulRgb = from * wFrom + uRimColor * rimStrength;

  outColor = vec4(clamp(premulRgb, 0.0, 1.0), alpha);
}
`

function getViewportKey(theme, route) {
  const vw = document.documentElement.clientWidth
  const vh = document.documentElement.clientHeight
  const sy = Math.round(window.scrollY)
  return `${theme}|${route}|${vw}x${vh}@${sy}`
}

async function captureViewportCanvas() {
  const vw = document.documentElement.clientWidth
  const vh = document.documentElement.clientHeight
  const sy = Math.round(window.scrollY)
  const scale = Math.min(window.devicePixelRatio || 1, 1.5)
  const isDark = document.documentElement.dataset.theme === 'dark'

  return domToCanvas(document.body, {
    width: vw,
    height: vh,
    scale,
    backgroundColor: isDark ? '#0e0e11' : '#f2f2ef',
    timeout: 2200,
    filter: (node) => {
      if (!(node instanceof Element)) return true
      if (node.classList.contains('ink-bleed-canvas')) return false
      if (node.tagName === 'IMG') {
        const rect = node.getBoundingClientRect()
        if (rect.width > 0 && (rect.bottom < -160 || rect.top > vh + 160)) return false
      }
      return true
    },
    onCloneNode: (clonedBody) => {
      if (!(clonedBody instanceof HTMLElement)) return
      clonedBody.style.width = `${vw}px`
      clonedBody.style.height = `${vh}px`
      clonedBody.style.overflow = 'hidden'
      clonedBody.style.margin = '0'
      clonedBody.style.position = 'relative'
      if (sy > 0) {
        const main = clonedBody.querySelector('main')
        if (main) {
          main.style.marginTop = `${-sy}px`
        }
      }
    },
  })
}

export class InkBleedController {
  constructor() {
    this.canvas = null
    this.gl = null
    this.program = null
    this.noiseTex = null
    this.fromTex = null
    this.vao = null
    this.uniforms = null
    this.tween = null
    this.fade = null
    this.isAnimating = false
    this.captureTimer = 0
    this.capturePromise = null
    this.cachedKey = ''
    this.cachedCanvas = null
    this.initWebGL()
  }

  initWebGL() {
    if (typeof window === 'undefined') return
    const canvas = document.createElement('canvas')
    canvas.className = 'ink-bleed-canvas'
    canvas.setAttribute('aria-hidden', 'true')

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
    })
    if (!gl) return

    const compile = (type, src) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('[InkBleed] Shader compile error:', gl.getShaderInfoLog(s))
        gl.deleteShader(s)
        return null
      }
      return s
    }

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('[InkBleed] Program link error:', gl.getProgramInfoLog(prog))
      gl.deleteProgram(prog)
      return
    }

    const rand = mulberry32(0x1b1eed)
    const channels = [
      buildNoiseChannel(rand),
      buildNoiseChannel(rand),
      buildNoiseChannel(rand),
      buildNoiseChannel(rand),
    ]
    const data = new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4)
    for (let i = 0; i < NOISE_SIZE * NOISE_SIZE; i++) {
      for (let c = 0; c < 4; c++) {
        data[i * 4 + c] = Math.round((channels[c][i] * 0.5 + 0.5) * 255)
      }
    }

    const noiseTex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, noiseTex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, NOISE_SIZE, NOISE_SIZE, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)

    const fromTex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, fromTex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)

    this.canvas = canvas
    this.gl = gl
    this.program = prog
    this.noiseTex = noiseTex
    this.fromTex = fromTex
    this.vao = vao
    this.uniforms = {
      uFrom: gl.getUniformLocation(prog, 'uFrom'),
      uNoise: gl.getUniformLocation(prog, 'uNoise'),
      uRes: gl.getUniformLocation(prog, 'uRes'),
      uCanvasScale: gl.getUniformLocation(prog, 'uCanvasScale'),
      uCenter: gl.getUniformLocation(prog, 'uCenter'),
      uRadius: gl.getUniformLocation(prog, 'uRadius'),
      uCleanup: gl.getUniformLocation(prog, 'uCleanup'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uRef: gl.getUniformLocation(prog, 'uRef'),
      uSeed: gl.getUniformLocation(prog, 'uSeed'),
      uSeedRot: gl.getUniformLocation(prog, 'uSeedRot'),
      uRimColor: gl.getUniformLocation(prog, 'uRimColor'),
      uRimWeight: gl.getUniformLocation(prog, 'uRimWeight'),
    }

    document.body.appendChild(canvas)
  }

  scheduleCapture(route = '/', delayMs = 260) {
    if (!this.gl || this.isAnimating) return
    window.clearTimeout(this.captureTimer)
    this.captureTimer = window.setTimeout(() => {
      void this.ensureSnapshot(route)
    }, delayMs)
  }

  async ensureSnapshot(route = '/') {
    if (!this.gl || this.isAnimating) return this.cachedCanvas
    const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
    const key = getViewportKey(theme, route)
    if (this.cachedKey === key && this.cachedCanvas) {
      return this.cachedCanvas
    }
    if (this.capturePromise) {
      return this.capturePromise
    }

    this.capturePromise = (async () => {
      try {
        const snap = await captureViewportCanvas()
        const postTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
        if (postTheme === theme && !this.isAnimating && snap && snap.width > 0 && snap.height > 0) {
          this.cachedKey = key
          this.cachedCanvas = snap
        }
        return snap
      } catch (err) {
        console.warn('[InkBleed] Snapshot capture failed, using paper wash fallback:', err)
        return null
      } finally {
        this.capturePromise = null
      }
    })()

    return this.capturePromise
  }

  async play({ cx, cy, toDark, route = '/', applyDomTheme }) {
    if (this.isAnimating) {
      this.tween?.kill()
      this.fade?.kill()
      this.isAnimating = false
      this.canvas?.classList.remove('is-active')
    }

    const fromTheme = toDark ? 'light' : 'dark'
    const key = getViewportKey(fromTheme, route)
    let snap = this.cachedKey === key && this.cachedCanvas ? this.cachedCanvas : null

    if (!snap) {
      // Wait briefly for in-flight / fast snapshot capture without stalling UI feel
      snap = await Promise.race([
        this.ensureSnapshot(route),
        new Promise((resolve) => window.setTimeout(() => resolve(null), 320)),
      ])
    }

    if (!this.gl || !this.canvas) {
      document.documentElement.classList.add('theme-fade')
      applyDomTheme()
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-fade')
      }, 420)
      return
    }

    const w = document.documentElement.clientWidth
    const h = document.documentElement.clientHeight
    const maxDist =
      Math.max(
        Math.hypot(cx, cy),
        Math.hypot(w - cx, cy),
        Math.hypot(cx, h - cy),
        Math.hypot(w - cx, h - cy)
      ) + 8

    const seed = {
      x: Math.random() * 64 - 32,
      y: Math.random() * 64 - 32,
      angle: Math.random() * Math.PI * 2,
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.max(1, Math.round(w * dpr))
    this.canvas.height = Math.max(1, Math.round(h * dpr))
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)

    // Upload the frozen old viewport snapshot (or a clean 1x1 paper pixel if capture timed out)
    const gl = this.gl
    gl.bindTexture(gl.TEXTURE_2D, this.fromTex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    if (snap && snap.width > 0 && snap.height > 0) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snap)
    } else {
      const pixel = toDark ? new Uint8Array([242, 242, 239, 255]) : new Uint8Array([14, 14, 17, 255])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
    }

    // Draw frame 0 first so the frozen old screen sits cleanly over DOM at opacity 1
    this.isAnimating = true
    this.canvas.style.opacity = '1'
    this.drawFrame({
      dpr,
      w,
      h,
      cx,
      cy,
      radius: 0,
      cleanup: 0,
      time: 0,
      seed,
      toDark,
    })
    this.canvas.classList.add('is-active')

    // Flip live DOM underneath synchronously on the very same task
    applyDomTheme()

    const duration = 1.45
    const state = { linear: 0 }
    this.tween = gsap.to(state, {
      linear: 1,
      duration,
      ease: 'none',
      onUpdate: () => {
        const linear = state.linear
        const progress = 1 - Math.pow(1 - linear, 3) // power3.out
        const R = progress * maxDist * 0.72
        const ramp = Math.max(0, (linear - 0.42) / 0.58)
        const cleanup =
          ramp * ramp * maxDist * 0.42 + Math.max(0, (linear - 0.96) / 0.04) * maxDist
        this.drawFrame({
          dpr,
          w,
          h,
          cx,
          cy,
          radius: R,
          cleanup,
          time: linear * duration,
          seed,
          toDark,
        })
      },
      onComplete: () => {
        if (!this.canvas) return
        this.fade = gsap.to(this.canvas, {
          opacity: 0,
          duration: 0.14,
          ease: 'none',
          onComplete: () => {
            this.isAnimating = false
            this.canvas.classList.remove('is-active')
            this.cachedKey = ''
            this.cachedCanvas = null
            this.scheduleCapture(route, 260)
          },
        })
      },
    })
  }

  drawFrame({ dpr, w, h, cx, cy, radius, cleanup, time, seed, toDark }) {
    const gl = this.gl
    if (!gl || !this.program) return

    gl.disable(gl.BLEND)
    gl.useProgram(this.program)
    gl.bindVertexArray(this.vao)

    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.fromTex)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.noiseTex)

    gl.uniform1i(this.uniforms.uFrom, 0)
    gl.uniform1i(this.uniforms.uNoise, 1)

    const c = Math.cos(seed.angle)
    const s = Math.sin(seed.angle)
    gl.uniform2f(this.uniforms.uRes, w * dpr, h * dpr)
    gl.uniform1f(this.uniforms.uCanvasScale, dpr)
    gl.uniform2f(this.uniforms.uCenter, cx, cy)
    gl.uniform1f(this.uniforms.uRadius, radius)
    gl.uniform1f(this.uniforms.uCleanup, cleanup)
    gl.uniform1f(this.uniforms.uTime, time)
    gl.uniform1f(this.uniforms.uRef, Math.max(w, h))
    gl.uniform2f(this.uniforms.uSeed, seed.x, seed.y)
    gl.uniformMatrix2fv(this.uniforms.uSeedRot, false, [c, s, -s, c])

    if (toDark) {
      gl.uniform3f(this.uniforms.uRimColor, 0.008, 0.008, 0.012)
      gl.uniform1f(this.uniforms.uRimWeight, 0.72)
    } else {
      gl.uniform3f(this.uniforms.uRimColor, 0.985, 0.98, 0.965)
      gl.uniform1f(this.uniforms.uRimWeight, 0.52)
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  destroy() {
    window.clearTimeout(this.captureTimer)
    this.tween?.kill()
    this.fade?.kill()
    if (this.gl) {
      if (this.noiseTex) this.gl.deleteTexture(this.noiseTex)
      if (this.fromTex) this.gl.deleteTexture(this.fromTex)
      if (this.program) this.gl.deleteProgram(this.program)
    }
    this.canvas?.remove()
  }
}
