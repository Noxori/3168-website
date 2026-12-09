# 3168 Label — website

Luxury music label, Los Angeles. Built from concrete, finished in gold.

**Live:** https://3168-website.vercel.app

## Stack

Vite + React 19 + TypeScript + Tailwind, React Router, three.js (hero scene, lazy-loaded),
GSAP + Lenis for motion. No backend to run: the site builds to static files and two
serverless endpoints handle the forms.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # → dist/public
npm run preview  # serve the build locally
npm run lint
npm run check    # type-check
```

## Layout

```
src/
  sections/      page sections (Nav, Hero, Releases, Artists, MerchStore, Manifesto, Connect, Footer)
  pages/         routes — artists, releases, merch, manifesto, contact, legal (/:slug), 404
  three/         hero scene: concrete panel, gold-leaf mark, stage lights, bloom
  components/    shared UI (Reveal, TiltCard, PlayButton, Preloader, Marquee, PageShell)
  data/content.ts  every artist, release, product, nav item, link — edit here, not in JSX
api/             serverless endpoints: /api/subscribe, /api/contact
```

## Routes

`/`, `/artists`, `/releases`, `/merch`, `/manifesto`, `/contact`,
`/privacy`, `/terms`, `/dmca`, `/accessibility`.

Every route is served from `index.html` — `vercel.json` carries the SPA rewrite, so a
direct visit to any path resolves instead of 404-ing.

## Forms

`POST /api/subscribe` (email) and `POST /api/contact` (name, email, type, message).
Both validate, then forward to `FORMS_WEBHOOK_URL` when that environment variable is set
(Formspree, Basin, Zapier, a Slack hook — anything that takes JSON). Set it in the Vercel
project's Environment Variables to have submissions land in an inbox. Without it,
submissions are written to the function log in a single JSON line and never lost silently.

## Motion and performance

- The hero scene is code-split and paused when off screen; DPR is capped, phones render at
  half rate, and post-processing is desktop-only.
- `prefers-reduced-motion` gets a single static frame and no scroll animation.
- Content reveals are IntersectionObserver + CSS with a failsafe, so nothing stays hidden if
  motion is unavailable.

## Content and links

Artists, releases, products, streaming links and footer links all live in
`src/data/content.ts`. Streaming and footer links currently open each platform's search for
the label/record; swap them for real profile URLs once the accounts exist.
