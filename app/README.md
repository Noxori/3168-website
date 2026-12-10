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
npm run gate     # design gate — see below
npm run verify   # check + lint + build + gate, the full pass before a push
```

## The design gate

`npm run gate` serves `dist/public` and runs the [Impeccable](https://impeccable.style)
detector over every route at 1280 and 390, failing on any finding. Build first — the gate
scans what ships, not the source.

```bash
npm run build && npm run gate          # every route, both widths
npm run gate -- --quick                # one width per route, for a fast check
GATE_PARALLEL=2 npm run gate           # fewer browsers at once
```

Exit codes are the detector's own: `0` clean, `2` findings, `1` a route could not be
scanned (usually no Chrome on the box). Every push and pull request runs it in
`.github/workflows/design-gate.yml`; the check goes red on the commit that broke it.

Design decisions the detector enforces, all learnt the hard way:

- Nothing functional below **11px**; non-interactive smallprint may sit at 10px.
- No text below **white/55** on black (6.3:1). The opacity ramp runs 55 → 85 in seven steps.
- Text on `bg-blood` is **black** (5.2:1); white on #FF0000 is 4.0 and fails.
- No kicker label above a heading, no tracked-caps eyebrow chip above an h1, and no
  heading-level skips.
- `.impeccable/config.json` holds two waivers: the marquee (intended, pauses under reduced
  motion) and Open Sans (the brand's body face). Add a waiver only with a reason.

## Deploying

Production is `https://3168-website.vercel.app`. Shipping goes through CI, never a
push by itself: the `Design gate` workflow deploys only when the detector job on the
same commit is green (`.github/workflows/design-gate.yml`).

What it needs, set once on the repo:

| Name | Kind | What it is |
|---|---|---|
| `VERCEL_TOKEN` | secret | Vercel token with deploy rights on the project |
| `VERCEL_ORG_ID` | variable | team or user id |
| `VERCEL_PROJECT_ID` | variable | project id |

Without the secret the deploy job warns and ships nothing; the site keeps its current
build until the next green run.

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
