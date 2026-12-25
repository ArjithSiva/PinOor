# PinOor — Agent Instructions

PinOor is a map-first civic issue PWA for Chennai.

## Stack & Layout
- `apps/web/`: React + Vite + TypeScript + Tailwind CSS v4 + Leaflet + `vite-plugin-pwa` (Vercel frontend project).
- `apps/api/`: Express + TypeScript + MongoDB (`2dsphere` index) + Upstash Redis + Zod + `bcryptjs` (Vercel Functions backend project).
  - Serverless entrypoint: `apps/api/api/index.ts` + `apps/api/vercel.json`.
  - Local dev entrypoint: `apps/api/src/dev.ts`.
- `design/`: Archived Stage 1 static mockups (keep untouched as visual reference).

## Visual Direction Lock (`02-night-ops`)
- **Theme**: Dark-first control room (`#070E17`, `#0D1B2A`, `#16263A`, accent `#4CC9F0`) with first-class outdoor sunlight light mode (`#F1F5F9`, `#FFFFFF`, text `#0D1B2A`, accent `#0369A1`).
- **Font**: `Catamaran` solo (Google Fonts, Tamil-ready). Body `>= 16px`, line height `~1.6`, `font-variant-numeric: tabular-nums`. No Inter, Roboto, Poppins, or monospace fallbacks on UI.
- **Status colours & pins** (identical everywhere):
  - Open: red, solid ring
  - In progress: yellow (dark ink `#111827` on yellow pills), half ring
  - Awaiting confirmation: green, dashed ring
  - Confirmed: green, tick on ring
  - Under appeal: red, exclamation on ring
  - Reopened: red, double ring
  - Rejected / duplicate: grey, hidden by default
- **Map pins & clusters**: Pure hand-built inline SVG (`1.75` uniform stroke width, `10`/`25` vote size steps, `99+` cap, distinct octagonal `GRP` cluster shape). Zero animations on Leaflet markers. Zero emoji icons.
- **Leaflet dark mode**: Apply CSS filter strictly to `.leaflet-tile-pane` (never `.leaflet-container` or marker panes). Always call `map.remove()` on unmount for React StrictMode double-mount safety. Always call `map.invalidateSize()` on theme/viewport/drawer toggles.

## Component & Motion Guardrails
- Wrap app in `<MotionConfig reducedMotion="user">` from `motion/react` (never `framer-motion`).
- Transitions `< 200ms`, action-driven only. No page-load entrance animations, no Lenis smooth scroll, no pulsing status dots, no `@react-bits` / `Animata` marketing showpieces on app screens.
- Standardize ALL overlays (dialogs, drawers, bottom sheets, popovers) on `@base-ui/react` / `@coss` (do not mix Radix and Base UI portals). Ensure overlays layer cleanly above Leaflet panes (`z-index > 1000`).
- Use `@motion-primitives` / `@animate-ui` only for lightweight controls (sliding upvote numbers, tabs, switches).
- Use `@formkit/auto-animate` for incident feed, append-only timeline, and inline form errors.
- UI chrome icons: `lucide-react` / selective `@lucide-animated` (`strokeWidth={1.75}`).

## PWA & Data Rules
- `vite-plugin-pwa`: cache app shell assets ONLY. Never cache OpenStreetMap tiles or authenticated API responses.
- Offline drafts: IndexedDB queue, clearly labelled `"Saved on device — not submitted"`.
- No invented statistics, officials, phone numbers, or government logos. Label sample data clearly (`"Sample data — not official records"`).

## Environment Variables (Server-Side Only)
Never expose backend secrets via `VITE_`. Only `VITE_API_BASE_URL` is public in `apps/web`.
- Phase 1: `MONGODB_URI`, `MONGO_DB_NAME`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `JWT_SECRET`, `WEB_ORIGIN`
- Phase 1/2 media: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- Mail: `MAIL_PROVIDER=resend`, `RESEND_API_KEY`, `MAIL_FROM`
- Phase 5 optional AI & translation: `GEMINI_API_KEY`, `GROQ_API_KEY`, `BHASHINI_USER_ID`, `BHASHINI_ULCA_API_KEY`
- Phase 6 parked: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`

## Project Hygiene
- Never commit secrets or `.env*` files (except `.env.example`).
- Update `README.md`, `headsup.md`, and `deployment.md` with every meaningful change.
- Verify builds/typechecks and state plainly what was not tested.
