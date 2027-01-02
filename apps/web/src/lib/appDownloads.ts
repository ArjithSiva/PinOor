/**
 * Configurable Android APK download & verification endpoints.
 * Override at build time via Vercel environment variables:
 *   - VITE_ANDROID_APK_URL
 *   - VITE_ANDROID_APK_SHA256_URL
 *   - VITE_ANDROID_RELEASES_URL
 */
const DEFAULT_RELEASES_URL = 'https://github.com/ArjithSiva/PinOor/releases';

function cleanUrl(value?: string): string {
  return (value || '').trim();
}

export const ANDROID_APK_URL = cleanUrl(import.meta.env.VITE_ANDROID_APK_URL);
export const ANDROID_APK_SHA256_URL = cleanUrl(import.meta.env.VITE_ANDROID_APK_SHA256_URL);
export const ANDROID_RELEASES_URL =
  cleanUrl(import.meta.env.VITE_ANDROID_RELEASES_URL) || DEFAULT_RELEASES_URL;

export const hasDirectApkUrl = Boolean(ANDROID_APK_URL);

export function isAndroidBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent || '');
}
