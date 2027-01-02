# PinOor — Agent Instructions

PinOor is a bilingual (English / தமிழ்), map-first civic issue PWA for **Pallikaranai (Wards 190 & 191)**, South Chennai.

## Stack & Layout
- `apps/web/`: React 19 + Vite + TypeScript + Tailwind CSS v4 + Leaflet + `react-router-dom` + `vite-plugin-pwa` (Vercel frontend project).
  - Proxies `/api/(.*)` same-origin to `https://pin-oor.vercel.app/api/$1` via `apps/web/vercel.json` (must remain **above** the SPA fallback `/(.*) -> /index.html`).
- `apps/api/`: Express 5 + TypeScript + MongoDB 8 (`2dsphere` index) + Upstash Redis + Zod 4 + `bcryptjs` + Cloudinary (Vercel Functions backend project).
  - Serverless entrypoint: `apps/api/api/index.ts` + `apps/api/vercel.json`.
  - Local dev entrypoint: `apps/api/src/dev.ts`.
  - Runtime requirement: Node.js `>= 22.24.0`.
- `design/`: Archived Stage 1 mockups and Phase 3 `design/civic-calm/` mockups (keep untouched as visual reference).

## Visual Direction Lock (`Civic Calm` — Light-Only)
- **Theme**: Warm, calm, light-only high-contrast accessibility theme (**NO dark mode, NO neon, NO glow, NO left-side accent stripes, NO decorative pulsing dots**).
  - Base background: `#FAF8F4`
  - Flat cards: `#FFFFFF` with `1px solid #D9D2C5`
  - Body text: `#1A1F24` (AAA contrast)
  - Primary teal: `#0F5257` (`#FFFFFF` text, AAA contrast)
  - Amber highlight: `#F2A93B` (`#1A1F24` text, AAA contrast)
- **Font**: `Catamaran` solo (Google Fonts, Tamil-ready). Body `>= 18px`, line height `~1.6`, `font-variant-numeric: tabular-nums`, touch targets `>= 48px` (`>= 44px` inside compact segmented controls). No Inter, Roboto, Poppins, or monospace UI fallbacks.
- **Branding**: Plain-text `PinOor` on every web page; Proposal A icon (`#0F5257` pin with `#F2A93B` dot on `#FAF8F4`) strictly for PWA icon & favicon. Always-visible `EN / தமிழ்` switch.
- **Status colours & pins** (always shape + icon + plain word, never color alone):
  - Open: brick red `#9B2C2C`, solid ring
  - In progress: amber `#8A5A00` (`#5C3D00` ink on soft amber pills), half ring
  - Awaiting confirmation: green `#1B5E3A`, dashed ring
  - Confirmed: green `#1B5E3A`, tick on ring
  - Under appeal: brick red `#9B2C2C`, exclamation on ring
  - Reopened: brick red `#9B2C2C`, double ring
  - Rejected / duplicate: grey `#4B5560`, hidden by default
- **Map pins & clusters**: Pure hand-built inline SVG (`1.75` uniform stroke width, `10`/`25` vote size steps, `99+` cap, distinct octagonal `GRP` cluster shape). Zero animations on Leaflet markers. Zero emoji icons. Always escape user-supplied strings via `escapeHtmlAttr()` before interpolating into Leaflet `divIcon` HTML.
- **Leaflet safeguards**: Apply CSS filter strictly to `.leaflet-tile-pane`. Always call `map.remove()` on unmount for React StrictMode double-mount safety. Always call `map.invalidateSize()` after layout/container changes.

## Component & Motion Guardrails
- Wrap app in `<MotionConfig reducedMotion="user">` from `motion/react` (never `framer-motion`).
- Transitions `< 200ms`, GPU-only (`transform`/`opacity`), action-driven only. No Lenis smooth scroll, no pulsing status dots.
- Standardize ALL overlays (dialogs, drawers, bottom sheets, popovers) on `@base-ui/react` / `@coss` (**0 `@radix-ui/*` packages**, **0 native `<select>`**). Ensure overlays layer cleanly above Leaflet panes (`z-index > 1000`).
- Use `@formkit/auto-animate` for dynamic lists/queues/timeline.
- UI chrome icons: `lucide-react` (`strokeWidth={1.75}`).

## PWA, Sync & Data Rules
- `vite-plugin-pwa`: precache app shell assets ONLY. Viewed OpenStreetMap tiles use strictly bounded runtime caching (`maxEntries: 80`, `7 days`, `purgeOnQuotaError: true`, zero bulk prefetching). Never cache authenticated API responses.
- Direct-from-website install: `usePwaInstall` + `PwaInstallBanner` (`beforeinstallprompt` + iOS Safari 2-step Share → Add to Home Screen guide; hides in `display-mode: standalone`).
- Offline queue: IndexedDB `pinoor-sync` storing binary photo `Blob`s (`"Waiting to send"`), deleted **only** after the server returns a confirmed ID. Never leak raw `indexedDB.open` calls outside `syncStore.ts`.
- No invented statistics, officials, phone numbers, or government logos. Label independent tracker & approximate boundaries clearly.

## Security & Environment Variables (Server-Side Only)
Never expose backend secrets via `VITE_`. Only `VITE_API_BASE_URL` (optional) is public in `apps/web`.
- API enforces: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` (prod), strict CORS allowlist, CSRF `Origin`/`Referer` check on cookie-authenticated state-changing routes, Zod validation on all params/queries/bodies, constant-time HMAC cookie verification (`crypto.timingSafeEqual`), `bcryptjs` password verification, Upstash Redis rate limiting on all mutating & auth endpoints, `<= 2 MB` magic-byte upload checks + Cloudinary signed incoming `fl_strip_profile` transformation.
- Backend env var **names** (Vercel `apps/api` only — NO Resend): `NODE_ENV`, `WEB_ORIGIN`, `MONGODB_URI`, `MONGO_DB_NAME`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`.

## Project Hygiene
- Never commit secrets or `.env*` files (except `.env.example`).
- Update `README.md`, `headsup.md`, `deployment.md`, and `AGENTS.md` with every meaningful change.
- Verify typecheck, builds, and smoke tests, and state plainly what was not tested.
