# PinOor

Calm, accessible, map-first civic issue PWA for **Pallikaranai (Wards 190 & 191)**, South Chennai.

**Current stage:** **Phase 6 complete — Dead-Code Cleanup, Policy-Safe Tile Cache, Pin Clustering & WCAG 2.2 AA/AAA Audit** (all 6 phases ready for live two-project Vercel deployment; see `deployment.md` for the final pre-deploy & 7-day cross-device checklist). Built on the approved **Civic Calm** light-only design system (`#FAF8F4`, `#FFFFFF` flat cards with `1px solid #D9D2C5`, `#1A1F24`, `#0F5257`, `#F2A93B`, `Catamaran` solo `>= 18px` body text, `>= 48px` touch targets, always-visible `EN / தமிழ்` switch, plain-text `PinOor`, Proposal A icons).

## Project Layout
- `apps/web/`: React + Vite + TypeScript + Tailwind CSS v4 + Leaflet + `react-router-dom` + `vite-plugin-pwa` (Vercel frontend project).
  - `public/`: Proposal A `favicon.svg`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`.
  - `src/lib/PinOorContext.tsx`: Real sync engine wired to `apiClient.ts` + IndexedDB `syncStore.ts` (`pinoor-sync` binary `Blob` outbox, legacy `pinoor.localComplaints.v1` migration detector, 60 s visibility-aware polling, Undo window).
  - `src/lib/pins.ts`: Civic Calm inline SVG pins (shape + icon + ring, zero neon, zero animations) and octagonal `GRP` cluster badges.
  - `src/components/shell/AppShell.tsx`: Responsive shell (desktop top bar with plain-text `PinOor`, ward selector, `EN / தமிழ்`; phone bottom bar `Home`, `Map`, `Report`, `My reports`, `Help`; Undo toast).
  - `src/components/ui/`: `@coss` / Base UI primitives (`select`, `button`, etc.) and `@kibo-ui/dropzone` (**0 `@radix-ui/*`**, **0 native `<select>`**).
  - `src/pages/`: `HomePage`, `ReportPage` (4-step wizard), `MapPage` (Leaflet), `ListPage` (filters + 30-day resolved archive), `PinDetailPage`, `MyReportsPage` (outbox + legacy migration), `ContactsPage`, `SummaryPage`, `AboutPage`, plus Phase 5 shells `PinsExplainedPage`, `HelpPage`, `ModeratorPage`.
- `apps/api/`: Express 5 + TypeScript + MongoDB 8 (`2dsphere`) + Upstash Redis + Zod + `bcryptjs` + Cloudinary `<= 2 MB` upload (Vercel Functions backend project).
- `design/`: Archived Stage 1 static mockups and approved Phase 3 `design/civic-calm/` mockups.

## Local Commands
```bash
npm run dev:web                  # Vite dev server (http://localhost:5173)
npm run dev:api                  # Express API dev server (http://localhost:4000)
npm run build --prefix apps/web  # Typecheck + production PWA build
npm run typecheck --prefix apps/api
npm run test:smoke --prefix apps/api
```
