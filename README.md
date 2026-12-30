# Mukesh Joshi — Portfolio

Personal portfolio for **Mukesh Joshi**, BCA (Hons) student and Software Developer building full-stack web applications with Python, FastAPI, PostgreSQL, and React.

## Stack

- **Framework:** React 19 + Vite
- **Graphics & Motion:** WebGL1 (curved 3D screenshot tunnel), Motion for React, GSAP ScrollTrigger + Lenis
- **Design System:** Custom CSS implementing the ArtCraft editorial grid, square corners, warm parchment light mode, and dark mode

## Sections

1. **Hero** — Interactive WebGL spiral, intro, and quick links to projects and résumé
2. **Projects** — Case studies (`FlowStock`, `MONVE`) with problem, solution, role, tech stack, demo, and code links
3. **Skills** — Core technologies (`Python`, `FastAPI`, `PostgreSQL`, `React.js`, `JavaScript (ES6+)`, `HTML5`, `CSS`, `Tailwind CSS`, `Bootstrap`, `Git & GitHub`)
4. **About** — Profile summary, key details, education, and Cisco Networking Academy certifications
5. **Contact** — Email dispatch and GitHub/LinkedIn links

## Requirements

- Node.js 22+
- npm

## Commands

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Build production bundle into dist/
npm run preview  # Preview production build
```

## Customization Checkpoints (`TODO`)

Before deploying final updates, fill in the marked `TODO` items in `src/App.jsx` and `public/`:
- **Resume PDF:** `public/Mukesh_Joshi_Resume.pdf`
- **Project screenshots:** Add 16:10 images in `public/` and set `screenshot` in `PROJECTS` (`src/App.jsx`)
- **Live demos:** Set `liveUrl` in `PROJECTS` (`src/App.jsx`)
- **Credential verification:** Set `credentialUrl` in `CERTIFICATIONS` (`src/App.jsx`)
