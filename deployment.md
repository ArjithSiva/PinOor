# PinOor: deployment
Live API proxy target configured in `apps/web/vercel.json`: **`https://pin-oor.vercel.app/api/$1`** (keep `/api/(.*)` strictly above `/(.*)`).

## Vercel Project #1 — Frontend PWA (`apps/web`)
PinOor's frontend runs as a Civic Calm light-only HTTPS PWA and proxies `/api/*` same-origin to `apps/api`.

- **Root Directory:** `apps/web`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** None required when using the same-origin Vercel proxy (`VITE_API_BASE_URL` optional override only).
- **Config file (`apps/web/vercel.json`):**
  - Same-origin API proxy rewrite: `/api/(.*) -> https://pin-oor.vercel.app/api/$1`
  - SPA fallback rewrite: `/(.*) -> /index.html`
  - Service worker freshness: `Cache-Control: no-cache, no-store, must-revalidate` on `/sw.js` and `/registerSW.js` so neighbours always pick up updates cleanly without stale service workers.
  - Security headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: geolocation=(self), camera=(self), microphone=()`.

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

## Vercel Project #2 — Backend (`apps/api`, Phase 2 Ready)
- **Hosting:** Vercel Functions (`api/index.ts`, routed via `apps/api/vercel.json`)
- **Database:** MongoDB Atlas free M0 cluster, **Mumbai (`ap-south-1`)** region
- **Rate limiting / cache:** Upstash Redis free tier
- **Photos:** Cloudinary free tier (`<= 2 MB`, magic-byte check, server-side metadata/EXIF stripping via `fl_strip_profile`)
- **Runtime requirement:** **Node.js `>= 22.24.0`** (in `apps/api/package.json` `engines.node`)
- **Same-origin cookie proxy (Safari ITP fix):** Configured in `apps/web/vercel.json` (`/api/(.*) -> https://pin-oor.vercel.app/api/$1`) so `/api/*` requests stay same-origin and the `HttpOnly; SameSite=Lax; Secure` moderator session cookie works cleanly on iPhone Safari. Keep `/api/(.*)` **above** `/(.*)` in `rewrites`.
- **Live-deploy reminders (before opening to public):**
  1. **Cloudinary EXIF stripping:** Verify in Cloudinary that EXIF/GPS metadata is stripped on the **incoming upload** (not only on the delivery URL transformation) so the stored original asset holds zero GPS coordinates.
  2. **Vercel rewrite ordering:** Ensure `/api/(.*)` remains strictly **above** `/(.*)` in `apps/web/vercel.json` once the real `apps/api` URL is set.
  3. **Ward boundary polygons:** Replace approximate Ward 190/191 polygons with official GCC GeoJSON boundaries before relying on strict `422` border rejections for real-world street-edge complaints.
- **Generate moderator password hash locally:**
  ```bash
  npm run hash-password --prefix apps/api -- "<strong-password>"
  ```
- **Server-side env vars (Vercel `apps/api` only — NEVER prefix with `VITE_`, NEVER commit values, NO Resend):**
  - `NODE_ENV=production`
  - `WEB_ORIGIN`
  - `MONGODB_URI`
  - `MONGO_DB_NAME`
  - `UPSTASH_REDIS_REST_URL`
  - `UPSTASH_REDIS_REST_TOKEN`
  - `CLOUDINARY_CLOUD_NAME`
  - `CLOUDINARY_API_KEY`
  - `CLOUDINARY_API_SECRET`
  - `ADMIN_EMAIL`
  - `ADMIN_PASSWORD_HASH`
  - `SESSION_SECRET`

## Final Two-Project Vercel Pre-Deploy Checklist
1. **Deploy `apps/api` first** (Root Directory: `apps/api`, Node `>= 22.24.0`). Set all 12 server-side env vars above (`npm run hash-password --prefix apps/api -- "<strong-password>"` for `ADMIN_PASSWORD_HASH`). Confirm `GET https://<api-url>/api/health` returns `ok: true`.
2. **Confirm `apps/web/vercel.json`**: `/api/(.*) -> https://pin-oor.vercel.app/api/$1` is strictly **above** `/(.*) -> /index.html` (update destination only if your `apps/api` Vercel URL changes).
3. **Deploy `apps/web`** (Root Directory: `apps/web`, Framework: `Vite`, Output: `dist`). Verify `/sw.js` returns `Cache-Control: no-cache, no-store, must-revalidate`.
4. **Verify Cloudinary incoming EXIF stripping**: upload one JPEG with GPS EXIF via `/report`, download the stored Cloudinary original asset, and confirm zero GPS/EXIF metadata remains.
5. **Ward 190/191 GeoJSON upgrade**: replace approximate POC polygons in `apps/api/src/lib/wardBoundary.ts` and `apps/web/src/data/southChennaiWards.ts` with official GCC boundaries before relying on strict `422` border rejections.
6. **7-Day Cross-Device Acceptance Test**:
   - Create a report on Android Chrome (offline → reconnect → confirm server ID in `My reports`)
   - Verify the same pin appears on iOS Safari & desktop Chrome within 60 s / tab focus
   - Support the pin from a second device (and confirm self-support is blocked on the creator's device)
   - Flag the pin via `Report abuse`, sign into `/moderator` on iOS Safari (confirms same-origin HttpOnly cookie across Safari ITP), and test status update + `Sign out`
   - Print both EN & தமிழ் A4 guides from `/help` and verify clean page breaks
   - Run Chrome DevTools **Lighthouse** (Mobile, mid-range preset) against the deployed HTTPS URL to record real LCP (`< 2.5 s`), INP (`< 200 ms`), Performance, Accessibility, and Best Practices scores

## Release & Launch Runbook (Web PWA + API + Android APK)

### 1. Vercel Web Env Vars (Optional, `apps/web`)
- `VITE_ANDROID_APK_URL` — direct HTTPS download URL to `pinoor-android-latest.apk` from your GitHub Release
- `VITE_ANDROID_APK_SHA256_URL` — direct HTTPS URL to `pinoor-android-latest.apk.sha256`
- `VITE_ANDROID_RELEASES_URL` — defaults to `https://github.com/ArjithSiva/PinOor/releases`
- `VITE_API_BASE_URL` — optional override (leave unset to use the same-origin `/api/(.*)` proxy)

### 2. Generate & Secure Android Release Keystore
Run locally (never commit `pinoor-release.jks` or `key.properties`):
```bash
keytool -genkey -v -keystore pinoor-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias pinoor
```
Encode Base64 on Windows PowerShell:
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("pinoor-release.jks"))
```

### 3. Set the 4 GitHub Actions Secrets
In **GitHub → Settings → Secrets and variables → Actions**:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS` (`pinoor`)
- `ANDROID_KEY_PASSWORD`

### 4. Cut the First Live Android APK Release
```bash
git tag mobile-v1.0.0
git push origin mobile-v1.0.0
```
GitHub Actions (`.github/workflows/android-apk.yml`) runs `flutter analyze`, `flutter test`, builds & signs `pinoor-android-latest.apk`, prints its SHA-256 hash in the job summary, and attaches both files to the GitHub Release.

### 5. Post-Deploy Verification
- **Cloudinary EXIF check:** Upload a JPEG with GPS EXIF, inspect the original stored asset in Cloudinary, confirm zero GPS metadata remains.
- **Lighthouse PWA & Security check:** Verify CSP, `X-Frame-Options: DENY`, `HSTS` (API), service worker freshness, and installability on mobile Chrome/Edge.
- **Android APK sideload test:** Download `pinoor-android-latest.apk` on an Android device, verify SHA-256 checksum, install, test offline report queueing, reconnect sync, `Share Photo + Details`, and `Delete Pin`.

`design/` contains archived Stage 1 mockups (`npx serve design`) and is not deployed.
