# PinOor

Calm, accessible, map-first civic issue PWA for **Pallikaranai (Wards 190 & 191)**, South Chennai.

**Current stage:** **Upgraded (Civic Calm light-only, Phase 6 + Security Audit, Ward Selector UX & Direct PWA Install)** — live Vercel API proxy configured at `https://pin-oor.vercel.app/api/$1` (see `deployment.md` for pre-deploy & cross-device checks). Built on the approved **Civic Calm** light-only design system (`#FAF8F4`, `#FFFFFF` flat cards with `1px solid #D9D2C5`, `#1A1F24`, `#0F5257`, `#F2A93B`, `Catamaran` solo `>= 18px` body text, `>= 48px` touch targets, always-visible `EN / தமிழ்` switch, plain-text `PinOor`, Proposal A icons).

## Key Features
- **Security & hardening:** Security headers (`X-Frame-Options`, `HSTS` in prod, `Permissions-Policy`, `nosniff`), CSRF `Origin`/`Referer` verification on cookie-authenticated routes, rate limiting on all mutating/auth endpoints, Zod validation on all route params/queries/bodies, constant-time HMAC cookie auth, magic-byte `<= 2 MB` photo upload checks with Cloudinary incoming `fl_strip_profile`, and strict HTML attribute escaping (`escapeHtmlAttr`) on Leaflet markers.
- **Ward Selector UX:** Clean `PinOor` header (no cramped badge); accessible **Ward Filter Segmented Control** (`All Wards (190 & 191)` | `Ward 190` | `Ward 191`) across Home, Map, List, and Summary; Map defaults to both wards with distinct boundary styles & labels; Report Step 2 shows both wards, quick-jump pills (`Use My GPS`, `Ward 190`, `Ward 191`), and live auto-detected ward confirmation chip.
- **Secure Pin Deletion:** Offline-safe `deleteToken` (SHA-256 hashed in MongoDB, never leaked in `GET`), `DELETE /api/complaints/:id` authorized via `X-Delete-Token` or moderator cookie + CSRF check, fail-soft Cloudinary `destroyCloudinaryPhoto`, IndexedDB `pin_delete_tokens` store, and accessible `@base-ui/react/dialog` confirmation modals across `PinDetailPage`, `MyReportsPage`, and `ModeratorPage`.
- **Official Portal Handoff Engine:** `portalHandoff.ts` + `PortalHandoffSheet.tsx` with smart category routing (GCC PGR, Namma Chennai, GCC WhatsApp `94450 61913`, CMWSSB, TNPDCL, CM Helpline `1100`), pre-filled complaint packet generator, 1-tap `Copy & Open`, `navigator.share` with photo fallback, photo download, and server-synced `PATCH /api/complaints/:id/official-ref` ticket tracking.
- **Direct Website PWA & Android APK Download:** `usePwaInstall` + `PwaInstallBanner` (Android/Chrome/Edge `beforeinstallprompt`, iOS Safari 2-step Share sheet, hidden when installed) plus `GetAppSection` on Help & About pages (configurable `VITE_ANDROID_APK_URL`, `.sha256` verification link, 3-step bilingual APK install guide).
- **Offline Sync Outbox:** IndexedDB `pinoor-sync` binary `Blob` queue with safe cancellation helper (`deleteOutboxReport`), concurrent flush lock, and idempotent `clientRequestId` retries.

## Project Layout
- `apps/web/`: React + Vite + TypeScript + Tailwind CSS v4 + Leaflet + `react-router-dom` + `vite-plugin-pwa` (Vercel frontend project).
  - `public/`: Proposal A `favicon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`.
  - `src/lib/PinOorContext.tsx`: Real sync engine wired to `apiClient.ts` + IndexedDB `syncStore.ts` (`pinoor-sync` binary `Blob` outbox, legacy `pinoor.localComplaints.v1` migration detector, 60 s visibility-aware polling, Undo window).
  - `src/lib/usePwaInstall.ts` + `src/components/common/PwaInstallBanner.tsx`: Direct-from-website PWA install hook, banner, button, and iOS guide dialog.
  - `src/components/common/WardFilterControl.tsx`: Accessible bilingual segmented control (`All Wards (190 & 191)` | `Ward 190` | `Ward 191`).
  - `src/lib/pins.ts`: Civic Calm inline SVG pins (shape + icon + ring, zero neon, zero animations) and octagonal `GRP` cluster badges.
  - `src/components/shell/AppShell.tsx`: Responsive shell (clean plain-text `PinOor` header, primary nav, always-visible `EN / தமிழ்`, PWA banner; phone bottom bar `Home`, `Map`, `Report`, `My reports`, `Help`; Undo toast).
  - `src/components/ui/`: `@coss` / Base UI primitives (`select`, `button`, etc.) and `@kibo-ui/dropzone` (**0 `@radix-ui/*`**, **0 native `<select>`**).
  - `src/pages/`: `HomePage`, `ReportPage` (4-step wizard), `MapPage` (Leaflet, both wards), `ListPage` (filters + 30-day resolved archive), `PinDetailPage`, `MyReportsPage` (outbox + legacy migration), `ContactsPage`, `SummaryPage`, `AboutPage`, `PinsExplainedPage`, `HelpPage`, `ModeratorPage`.
- `apps/api/`: Express 5 + TypeScript + MongoDB 8 (`2dsphere`) + Upstash Redis + Zod + `bcryptjs` + Cloudinary `<= 2 MB` upload (Vercel Functions backend project).
- `apps/mobile/`: Native Flutter Android/iOS app (`in.pinoor.app`, Civic Calm light-only, EN/தமிழ், `flutter_map` + OSM, SQLite outbox, `flutter_secure_storage`, on-device EXIF stripping via `flutter_image_compress`, native Portal Handoff & `Share.shareXFiles`, automated GitHub Actions APK release pipeline in `.github/workflows/android-apk.yml`).
- `design/`: Archived Stage 1 static mockups and approved Phase 3 `design/civic-calm/` mockups.

## Local Commands
```bash
npm run dev:web                  # Vite dev server (http://localhost:5173)
npm run dev:api                  # Express API dev server (http://localhost:4000)
npm run build --prefix apps/web  # Typecheck + production PWA build
npm run typecheck --prefix apps/api
npm run test:smoke --prefix apps/api
```
