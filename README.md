# Om • Portfolio

A scroll-driven personal portfolio. Rebuilt as a **React (Vite)** app with
studio-grade motion: a WebGL gradient-mesh background, Lenis smooth scroll,
Framer Motion spring physics, a custom magnetic cursor, and a parallax
full-bleed hero portrait. Keeps the original navy / gold / glassmorphism identity.

## Tech

- **React 18 + Vite** — componentized frontend
- **Framer Motion** — scroll-linked reveals, spring 3D card tilt, parallax
- **Lenis** — inertial smooth scrolling
- **WebGL** (raw fragment shader) — animated gradient-mesh background
- Deployed on **Vercel**

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
```

> If `npm install` fails with `UNABLE_TO_VERIFY_LEAF_SIGNATURE` (TLS-intercepting
> network), point Node at your system CA bundle:
> `NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt npm install`

## Build

```bash
npm run build    # -> dist/
npm run preview  # serve the production build locally
```

## Deploy (Vercel)

The repo is preconfigured (`vercel.json`, framework `vite`). Either:

- **Dashboard:** import the Git repo on vercel.com — it auto-detects Vite, runs
  `npm run build`, serves `dist/`.
- **CLI:** `npm i -g vercel && vercel --prod`

No environment variables required.

## Editing content

All text (about, education, internships, skills, projects, links) lives in
[`src/data/content.js`](src/data/content.js). Update it there — no JSX changes
needed. Replace `public/hero.jpeg` to swap the portrait.

## Structure

```
src/
  App.jsx                 # composition + loader/active-section state
  data/content.js         # ← all editable content
  styles/global.css       # design system (ported + extended)
  hooks/
    useLenis.js           # smooth scroll
    useMagnetic.js        # magnetic pull
  components/
    MeshBackground.jsx    # WebGL shader background
    Cursor.jsx            # custom dual-ring cursor
    ImageLayer.jsx        # parallax hero portrait
    Hero.jsx              # char-by-char name reveal
    Card.jsx              # glass card: tilt + parallax + reveal
    Sections.jsx          # About / Education / Internships / Skills / Projects
    Footer.jsx
    BodyNav.jsx           # body-part side nav
    Loader.jsx
    ProgressBar.jsx
```

The original single-file version is preserved as `legacy-index.html.bak`.
