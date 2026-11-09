# Portfolio Syifa Fauziyah Arizal

Personal portfolio website — a statically prerendered site with dedicated Projects and Blog sections, built with **React 18 + TypeScript + Tailwind CSS** and deployed on **Vercel**.

Live site: [syifaarizal.my.id](https://www.syifaarizal.my.id/)

Every route is prerendered to static HTML at build time, so search engines read the full page content without executing JavaScript.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check
npx tsc --noEmit

# Build for production (client bundle → SSR bundle → prerender)
npm run build

# Preview production build
npm run preview

# Re-generate the optimized images in public/assets/
npm run optimize:images

# Verify hydration + crawlability of the built output
npm run verify:hydration
```

## 🗂️ Project Structure

```text
portfolio-syifa/
├── api/
│   └── contact.js         — Vercel serverless endpoint for the contact form (Resend)
├── assets-src/            — Original PNGs (not deployed; run npm run optimize:images)
├── public/
│   ├── assets/
│   │   ├── blog/          — Blog article images (WebP)
│   │   ├── cv/            — Downloadable CV (PDF)
│   │   ├── projects/      — Project preview images (WebP)
│   │   ├── gambar-syifa-nobg.webp
│   │   ├── syifa-card.webp — Profile card (Hero)
│   │   └── og-image.png   — Generated social share card (1200×630)
│   ├── favicon.svg
│   ├── robots.txt
│   └── logo-libr.png
├── scripts/
│   ├── entry-server.tsx   — SSR entry; renders a route to an HTML string
│   ├── prerender.mjs      — Writes every route to dist/<route>/index.html + sitemap.xml
│   ├── optimize-images.mjs — Converts assets-src PNGs to WebP, builds the OG image
│   ├── verify-hydration.mjs — Loads every route in Chromium, reports hydration errors
│   └── audit-links.mjs    — Checks internal links resolve to prerendered pages
├── src/
│   ├── App.tsx             — Root component; route matching, loading screen
│   ├── main.tsx            — Entry point (hydrates the prerendered markup)
│   ├── index.css           — Tailwind base + global styles
│   ├── routes.ts           — Route table + page metadata (single source of truth)
│   ├── seo.ts              — Site constants + JSON-LD schemas
│   ├── seo-tags.ts         — Builds the <head> tags for a route
│   ├── components/
│   │   ├── Navbar.tsx      — Sticky navigation bar
│   │   ├── Hero.tsx        — Hero section with profile photo
│   │   ├── About.tsx       — About + info cards
│   │   ├── Skills.tsx      — Skills grid
│   │   ├── Projects.tsx    — Featured project cards (ids 9–11)
│   │   ├── Blog.tsx        — Blog article list
│   │   ├── Contact.tsx     — Contact form
│   │   ├── Footer.tsx      — Footer with 4-column layout
│   │   ├── CvModal.tsx     — CV preview modal
│   │   ├── LoadingScreen.tsx — Animated loading screen with exit transition
│   │   └── ScrollReveal.tsx  — Scroll-triggered reveal wrapper
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── projects/
│   │   │   ├── ProjectsPage.tsx      — All projects, filterable by category & stack
│   │   │   └── ProjectPage.tsx       — Full project case-study page
│   │   └── blog/
│   │       ├── BlogPage.tsx          — Blog index
│   │       ├── ArticlesLayout.tsx    — Shared article shell
│   │       ├── days-challenge/       — "30 Days Challenge" articles
│   │       ├── html-modul/           — HTML module articles
│   │       ├── css-modul/            — CSS module articles
│   │       └── js-modul/             — JavaScript module articles
│   ├── data/
│   │   ├── projects.ts     — Project list + full case-study details
│   │   └── blog.ts         — Blog article metadata
│   ├── hooks/
│   │   └── useParallax.ts  — Parallax scroll hook
│   └── lib/
│       ├── navigation.ts   — Client-side routing + scroll helpers
│       └── transition-link.tsx — Anchor that upgrades to a client-side transition
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── vite.config.ts         — Client build
├── vite.ssr.config.ts     — SSR build
└── vercel.json            — SPA rewrites, cache headers, security headers
```

## 🔍 SEO & Static Rendering

`npm run build` runs three steps:

1. **Client build** (`vite build`) — bundles the app into `dist/`, with a single global stylesheet so every prerendered page carries its CSS inline.
2. **SSR build** (`vite build --config vite.ssr.config.ts`) — bundles `scripts/entry-server.tsx` into `dist-ssr/`.
3. **Prerender** (`node scripts/prerender.mjs`) — renders every route to an HTML string and writes it to `dist/<route>/index.html`, injecting per-route `<title>`, meta description, canonical URL, Open Graph / Twitter tags, and JSON-LD. It also regenerates `dist/sitemap.xml` from the same route table, so the sitemap can never drift from the built pages.

`src/routes.ts` is the single source of truth for routes, page components, and metadata — adding a page there is enough for it to appear in the build, the sitemap, and the internal link graph.

The client entry hydrates the prerendered markup (`hydrateRoot`) rather than re-rendering it, so the HTML Google reads is the HTML users see. In-site links are real anchors with `href`, not click handlers — crawlers only follow links.

## 🧭 Routing

Routes are matched manually in `src/routes.ts` against `window.location.pathname`, with a `popstate` listener driving re-renders:

- `/` — home (hero, about, skills, featured projects, contact)
- `/projects` — full project grid with category/stack filters
- `/projects/<slug>` — project case study (one per entry in `src/data/projects.ts`)
- `/blog` — blog index
- `/blog/days-challenge/day1…6` — challenge articles
- `/blog/html-modul/html1…2` — HTML module articles
- `/blog/css-modul/css1…4` — CSS module articles
- `/blog/js-modul/js1…7` — JavaScript module articles
- `/blog/js-modul/js2-solutions` … `js6-solutions` — solution write-ups for the JS module

`vercel.json` rewrites all non-`/api` paths to `index.html` so deep links work on refresh; static files are served directly.

## 🎨 Design Tokens

| Token | Value |
| --- | --- |
| Primary (Burgundy) | `#7A0F16` (full scale `50`–`950` in `tailwind.config.js`) |
| Border | `#EAEAEA` |
| Text | `#1a1a1a` |
| Muted text | `#9CA3AF` |
| Font Heading | Cormorant Garamond (serif) |
| Font Body | DM Sans (sans-serif) |
| Border radius | 12–16px (rounded-xl/2xl) |
| Shadows | `card`, `float` |

Fonts are loaded from Google Fonts with `font-display: swap` to avoid FOIT, and DM Sans is preloaded since it renders first.

## 🖼️ Replacing the Profile Photo

Put the original PNG in `assets-src/` and run `npm run optimize:images` — it converts every PNG in `assets-src/` to WebP under `public/assets/` and regenerates the OG image. The Hero section references the image via its public path.

## 📝 Adding a Project

Add an entry to `src/data/projects.ts`. Each project needs a `detail` block with `overview`, `challenge`, `solution`, `techStack`, `keyFeatures`, `designProcess`, `lessonsLearned`, `problem`, `process`, and `outcome`. Place the preview image in `assets-src/projects/` and reference it as `/assets/projects/<file>.webp`.

The route is derived automatically from the project's `slug`, so no extra registration is needed — it appears in the build, the sitemap, and the internal link graph automatically.

`projectCategories` and `projectStacks` are derived from the project list automatically, so filters on the Projects page update themselves.

The three most recent projects (ids 9–11) are shown in the home page's Featured section — see the filter in `src/components/Projects.tsx`.

## 📰 Adding a Blog Article

Add the article metadata to `src/data/blog.ts` and create its page under `src/pages/blog/<module>/`. The route comes from the post's `path`; the source file is derived from that path (`/blog/days-challenge/day1` → `days-challenge/day1Page.tsx`), with an override table in `src/routes.ts` for pages whose filename does not follow the pattern.

## 📮 Contact Form Email

The contact form posts to a serverless backend endpoint at `api/contact.js`.

Required environment variables:

- `RESEND_API_KEY` - Resend API key for sending email

Optional environment variables:

- `CONTACT_TO_EMAIL` - destination email address for incoming messages
- `CONTACT_FROM_EMAIL` - sender name/address shown in the email

If you deploy to Vercel, you can install Resend from the Vercel Marketplace and let Vercel provision `RESEND_API_KEY` automatically. The form uses the sender email as `reply-to`, so you can reply directly to the visitor.

## 🌐 Deployment

The project is deployed on **Vercel**. `vercel.json` handles the SPA rewrite, long-lived immutable caching for `/assets`, and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).

It also runs on other static hosts:

- **Netlify**: drag the `dist/` folder
- **GitHub Pages**: use `gh-pages` package

After deploying, submit the sitemap in Google Search Console and re-verify the canonical domain matches `SITE_URL` in `src/seo.ts`.

---

Built with ♥ by Syifa Fauziyah Arizal
