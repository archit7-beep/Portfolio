import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const VERTEX_SRC = `
attribute vec2 p;
varying vec2 vUv;
void main() {
  vUv = p * 0.5 + 0.5;
  vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(p, 0.0, 1.0);
}
`

const FRAGMENT_SRC = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform vec2 uImg;
uniform vec2 uOrigin;
uniform float uProg;
uniform float uColor;
uniform float uSeed;
uniform vec2 uDir;
uniform float uNoise;
uniform float uRim;
uniform float uReach;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

void main() {
  float ra = uRes.x / max(uRes.y, 1.0);
  float ia = uImg.x / max(uImg.y, 1.0);
  vec2 uv = vUv;
  // Fit cleanly without clipping horizontally on wider containers
  if (ra > ia) {
    float scale = ia / ra;
    uv.y = uv.y * scale;
  } else {
    float scale = ra / ia;
    uv.x = (uv.x - 0.5) * scale + 0.5;
  }

  vec4 img = texture2D(uTex, clamp(uv, 0.0, 1.0));

  vec2 q = vec2(vUv.x * ra, vUv.y);
  vec2 o = vec2(uOrigin.x * ra, uOrigin.y);
  float span = length(vec2(ra, 1.0)) * uReach;
  float d = dot(uDir, uDir) > 0.0
    ? dot(q - o, uDir) / dot(vec2(ra, 1.0), abs(uDir))
    : distance(q, o) / max(span, 0.001);

  float n = fbm(q * 2.6 + uSeed) - 0.5;
  float fib = fbm(q * 14.0 + uSeed * 3.1) - 0.5;
  float field = d + n * uNoise + fib * 0.06;

  float t = mix(-0.25, 1.25, uProg);
  float m = smoothstep(t, t - 0.035, field);
  float rim = smoothstep(t - 0.18, t - 0.01, field) * m;

  float tc = mix(-0.35, 1.25, uColor);
  float c = uColor >= 1.0 ? 1.0 : smoothstep(tc, tc - 0.14, field);

  float grey = dot(img.rgb, vec3(0.299, 0.587, 0.114));
  vec3 ink = vec3(grey) * vec3(0.95, 0.95, 0.94);
  vec3 col = mix(ink, img.rgb, c);
  // Signature black ink-shadow edge along the expanding wash front
  col = mix(col, vec3(0.043, 0.043, 0.047) * img.a, rim * uRim);

  gl_FragColor = vec4(col, img.a) * m;
}
`

function compileShader(gl, type, src) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  return shader
}

export function InkWashImage({
  src,
  alt = '',
  className = '',
  origin = [0.06, 0.08],
  seed = 2.4,
  triggerStart = 'top 80%',
  delay = 0,
}) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const imgRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const imgEl = imgRef.current
    if (!wrap || !canvas || !imgEl) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lightweightReveal = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches
    if (reduced) {
      imgEl.style.opacity = '1'
      canvas.style.display = 'none'
      return
    }

    const gl = lightweightReveal
      ? null
      : canvas.getContext('webgl', {
          premultipliedAlpha: true,
          alpha: true,
          antialias: false,
        })

    if (!gl) {
      // Lightweight GPU-composited CSS ink reveal for mobile/touch or non-WebGL
      canvas.style.display = 'none'
      const ctx = gsap.context(() => {
        gsap.fromTo(
          imgEl,
          { opacity: 0, scale: 1.04 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.9,
            delay,
            ease: 'power3.out',
            scrollTrigger: { trigger: wrap, start: triggerStart, once: true },
          }
        )
      })
      return () => ctx.revert()
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC)
    const prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.bindAttribLocation(prog, 0, 'p')
    gl.linkProgram(prog)

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      imgEl.style.opacity = '1'
      canvas.style.display = 'none'
      return
    }

    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

    const u = (name) => gl.getUniformLocation(prog, name)
    const locs = {
      res: u('uRes'),
      img: u('uImg'),
      origin: u('uOrigin'),
      prog: u('uProg'),
      color: u('uColor'),
      seed: u('uSeed'),
      dir: u('uDir'),
      noise: u('uNoise'),
      rim: u('uRim'),
      reach: u('uReach'),
    }

    gl.uniform2f(locs.origin, origin[0], origin[1])
    gl.uniform1f(locs.seed, seed)
    gl.uniform2f(locs.dir, 0, 0)
    gl.uniform1f(locs.noise, 0.42)
    gl.uniform1f(locs.rim, 0.85)
    gl.uniform1f(locs.reach, 1.05)

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)

    const state = { prog: 0, color: 0 }
    let texReady = false
    let destroyed = false

    const resize = () => {
      if (destroyed) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.max(1, Math.round(wrap.clientWidth * dpr))
      canvas.height = Math.max(1, Math.round(wrap.clientHeight * dpr))
    }

    const draw = () => {
      if (destroyed || !texReady || !canvas.width) return
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(locs.res, canvas.width, canvas.height)
      gl.uniform1f(locs.prog, state.prog)
      gl.uniform1f(locs.color, state.color)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }

    const ro = new ResizeObserver(() => {
      resize()
      draw()
    })
    ro.observe(wrap)
    resize()

    const uploadTexture = () => {
      if (destroyed || !imgEl.naturalWidth) return
      gl.uniform2f(locs.img, imgEl.naturalWidth, imgEl.naturalHeight)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgEl)
      texReady = true
      imgEl.style.opacity = '0'
      draw()
    }

    if (imgEl.complete && imgEl.naturalWidth) {
      uploadTexture()
    } else {
      imgEl.addEventListener('load', uploadTexture, { once: true })
    }

    const releaseWebGL = () => {
      if (destroyed) return
      destroyed = true
      ro.disconnect()
      canvas.style.display = 'none'
      try {
        gl.deleteTexture(tex)
        gl.deleteBuffer(buf)
        gl.deleteProgram(prog)
        gl.deleteShader(vs)
        gl.deleteShader(fs)
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      } catch {
        // Ignore cleanup errors
      }
    }

    const tl = gsap.timeline({
      paused: true,
      onUpdate: draw,
      onComplete: () => {
        if (!destroyed) {
          imgEl.style.opacity = '1'
          canvas.style.opacity = '0'
          releaseWebGL()
        }
      },
    })

    tl.to(state, { prog: 1, duration: 1.25, ease: 'power2.inOut' }, delay)
      .to(state, { color: 1, duration: 1.05, ease: 'power2.inOut' }, delay + 0.4)

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: triggerStart,
      onEnter: () => tl.play(),
      once: true,
    })

    return () => {
      st.kill()
      tl.kill()
      releaseWebGL()
    }
  }, [src, origin, seed, triggerStart, delay])

  return (
    <div ref={wrapRef} className={`ink-wash-img ${className}`}>
      <img ref={imgRef} src={src} alt={alt} loading="lazy" decoding="async" />
      <canvas ref={canvasRef} className="ink-wash-img__canvas" aria-hidden="true" />
    </div>
  )
}
