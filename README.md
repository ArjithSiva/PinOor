# PinOor
Map-first civic issue PWA for Chennai.

**Current stage:** **Pre-Deploy Final Pass** complete (`02 Night Ops`). Clean local-first start (zero hardcoded sample data; validated `localStorage` persistence with self-upvote protection & `officialRef` token tracking), original icon restored from commit `3e8d315`, zero-backend shareable neighbour deep links (`?pin=1&...`, safe public params only), live blue GPS dot + accuracy ring (`zoom 17–18`), civic red teardrop report pin, strict duplicate-pin blocking (`50 m` / `15 m`), Guided Official Portal Handoff (checklist, `GCC WhatsApp`, auto-copy + `"Save photo for portal"`), 20 live-verified direct civic services, quiet PWA install inside `Community` Hub, strictly horizontal tab animation, and zero left-edge colored strips. Zero Radix packages, zero native `<select>`. Ready for Vercel deployment. Stage 1 static mockups remain archived untouched in `design/`.

## Project Layout
- `apps/web/`: React + Vite + TypeScript + Tailwind CSS v4 + Leaflet + `vite-plugin-pwa` (frontend Vercel project).
  - `src/components/ui/`: Installed registry primitives — `@coss`: `button.tsx`, `select.tsx`, `input.tsx`, `textarea.tsx`, `field.tsx`, `badge.tsx`, `separator.tsx`, `command.tsx`, `autocomplete.tsx`, `scroll-area.tsx`, `spinner.tsx`; `@motion-primitives`: `sliding-number.tsx`; `@kibo-ui`: `dropzone.tsx` (adapted to Base UI `@coss/button`, zero Radix).
  - `src/types/domain.ts`: Domain interfaces (`Complaint`, `ComplaintEvent`, `Ward`, `Zone`, `Department`, `Category`, `Evidence`, `StatusKey`, `OfflineDraft`).
  - `src/i18n/messages.ts`: EN / தமிழ் message dictionary (including full Report Flow & Saved Drafts copy).
  - `src/data/sampleComplaints.ts`: 17 synthetic Chennai sample issues covering all 7 statuses, vote boundaries (`0`, `9`, `24`, `99`, `112`), 4 active T. Nagar cluster items, `before_after` photos, 2 no-photo service issues, 1 `locationUnverified` issue, and 2 rejected/duplicate items (hidden by default).
  - `src/lib/complaintService.ts`: Typed local-demo complaint adapter (`applyCreateComplaint`, `applyToggleUpvote`, `applyConfirmFixed`, `applySubmitAppeal`).
  - `src/lib/wardLookup.ts`: Sample Chennai ward centroid lookup (clearly labelled sample boundary lookup until GCC GeoJSON + MongoDB `2dsphere` import).
  - `src/lib/geo.ts`: Haversine distance (`<= 50 m` same-category duplicate detection) and capture metadata formatting.
  - `src/lib/photoCompress.ts`: Client-side `<canvas>` photo compression (max `1280px`, WebP/JPEG) + desktop demo sample photo helper.
  - `src/lib/pins.ts`: `STATUS_META`, pure inline SVG pins (`1.75` stroke, `10`/`25` size steps, `99+` cap), distinct octagonal `GRP` cluster badges, legend rings.
  - `src/lib/offlineDrafts.ts`: Native `IndexedDB` wrapper for offline drafts + compressed photo Blobs (`"Saved on device — not submitted"`).
  - `src/components/map/ChennaiMap.tsx`: Leaflet map with `map.remove()` StrictMode cleanup, `ResizeObserver` `invalidateSize()`, deterministic pixel clustering, `.leaflet-tile-pane`-only dark filter, `keyboard: false` wrappers, and draggable report target pin mode.
  - `src/components/shell/`: `NightOpsDrawer.tsx` (`@base-ui/react/drawer`), `JumpCommandPalette.tsx` (`Cmd+K` `@coss/command` jump to complaint/ward/action), `SegmentedToggle.tsx` (`layoutId` `< 200ms` segmented controls).
  - `src/components/report/`: `ReportPanel.tsx` (`@coss` form primitives + `@kibo-ui/dropzone` + 50 m duplicate check + auto ward derivation), `SavedDraftsDrawer.tsx`.
  - `src/components/detail/`: `ComplaintDetail.tsx` (`@coss` primitives), `SamplePhotoFrame.tsx` (supports real compressed photo evidence + SVG schematics), `VoteCount.tsx` (`@motion-primitives/sliding-number`).
  - `src/App.tsx`: Night Ops control-room shell (primary `+ Report issue`, `⌘K` palette, animated status filters, `EN / தமிழ்` and Light/Dark segmented toggles, `useAutoAnimate` incident feed, quiet bottom QA state strip).
- `apps/api/`: Express + TypeScript + MongoDB `^8.0.0` + Upstash Redis + Zod `^4.6.7` + `bcryptjs` (backend Vercel Functions project, `0` npm audit vulnerabilities).
  - `api/index.ts` + `vercel.json`: Vercel serverless entrypoint.
  - `src/dev.ts`: local dev server entrypoint (`http://localhost:4000`).
- `design/`: Archived Stage 1 mockups (`01-civic-blue`, `02-night-ops`, `03-warm-oor`, `shared/`, `index.html`).

## Local Commands
```bash
npm run dev:web       # Vite dev server (http://localhost:5173)
npm run dev:api       # Express API dev server (http://localhost:4000)
npm run build:web     # Typecheck + production PWA build
npm run build:api     # Typecheck + compile API
npm run design        # Preview archived Stage 1 mockups (npx serve design)
```
