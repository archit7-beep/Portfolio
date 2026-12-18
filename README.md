# Portfolio

Personal portfolio website for Archit Sali (`archit7-beep`), built with React 19, Vite, GSAP, Lenis, and custom WebGL2 shaders.

## Routes

- `/` — Home overview, featured builds, stack, and profile preview
- `/projects` — Full project archive with category filters
- `/credential` — Certificate archive with grid and 3D concave carousel views
- `/profile` — Timeline, engineering focus, and education

## Stack

- React 19 + Vite 6
- GSAP (`ScrollTrigger`) & Lenis smooth scrolling
- Custom WebGL2 shaders (`src/gl/InkBleedEngine.js`, `src/gl/WindLeafEngine.js`)

## Local Development

```bash
npm install
npm run dev
```

## Build & Netlify Deploy

```bash
npm run build
```

Configured with `netlify.toml` and `public/_redirects` for Netlify builds (`dist/`) and SPA route fallbacks.
