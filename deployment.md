# PinOor: deployment
Nothing is deployed yet.

## Vercel Project #1 — Standalone Community POC (`apps/web`)
PinOor's frontend runs cleanly as a standalone HTTPS community preview with zero backend secrets required.

- **Root Directory:** `apps/web`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** None required yet for the standalone POC (`VITE_API_BASE_URL` will be added later when `apps/api` is wired).
- **Config file (`apps/web/vercel.json`):**
  - SPA fallback rewrite: `/(.*) -> /index.html`
  - Service worker freshness: `Cache-Control: no-cache, no-store, must-revalidate` on `/sw.js` and `/registerSW.js` so neighbours always pick up updates cleanly without stale service workers.
  - Security headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.

### Deploy Steps (Vercel CLI or Dashboard)
- **Dashboard:** Import the repo in Vercel → set **Root Directory** to `apps/web` → confirm Framework `Vite`, Build `npm run build`, Output `dist` → click **Deploy**.
- **CLI (from repo root):**
  ```bash
  npx vercel --cwd apps/web
  npx vercel --cwd apps/web --prod
  ```

### Sharing & Testing on Mobile (HTTPS)
- **GPS auto-detect:** Open the `https://*.vercel.app` link on a phone (geolocation requires HTTPS) → tap the **Ward** pill → **Use my location**. Note that Ward 190/191 uses sample GeoJSON boundaries until official GCC boundaries are imported.
- **PWA install:**
  - **Android (Chrome):** Tap the menu (`⋮`) → **Install app** / **Add to Home screen**.
  - **iOS (Safari):** Tap **Share** → **Add to Home Screen**.
- **Local submissions:** Community preview reports are saved strictly on the user's device (`isLocalSubmission: true`) — remind neighbours to tap **File officially** (GCC PGR, GCC WhatsApp `94450 61913`, CMWSSB, TNPDCL, CM Helpline `1100`, or ERSS `112`) for formal agency registration.

## Planned Vercel Project #2 — Backend (`apps/api`, Next Phase)
- Runtime requirement: **Node.js `>= 22.24.0`** (recorded in `apps/api/package.json` `engines.node`, required by `mongodb@^8.0.0`; Vercel Node 22/24 runtime).
- Serverless entrypoint: `api/index.ts` (routed via `apps/api/vercel.json`).
- Security status: `mongodb@^8.0.0` and `zod@^4.6.7` upgraded (`0` vulnerabilities in `npm audit`).
- Server-side env vars (see root `.env.example`, never prefixed with `VITE_`):
  - Phase 1: `WEB_ORIGIN`, `MONGODB_URI`, `MONGO_DB_NAME`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `JWT_SECRET`
  - Media & mail: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `MAIL_PROVIDER=resend`, `RESEND_API_KEY`, `MAIL_FROM`
  - Phase 5 (optional): `GEMINI_API_KEY`, `GROQ_API_KEY`, `BHASHINI_USER_ID`, `BHASHINI_ULCA_API_KEY`
  - Phase 6 (parked): `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`

`design/` contains archived Stage 1 mockups (`npx serve design`) and is not deployed.
