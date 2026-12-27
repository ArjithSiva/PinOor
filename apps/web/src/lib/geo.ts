import type { CategoryKey, Complaint, StatusKey } from '@/types/domain';

const EARTH_RADIUS_M = 6371000;

export const DUPLICATE_RADIUS_METERS = 50;
export const ANY_CATEGORY_DUPLICATE_RADIUS_METERS = 15;

const DUPLICATE_CHECK_STATUSES: ReadonlySet<StatusKey> = new Set([
  'open',
  'in_progress',
  'reopened'
]);

export function haversineMeters(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLng = (bLng - aLng) * rad;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(aLat * rad) * Math.cos(bLat * rad) * sinLng * sinLng;
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export interface NearbyDuplicateMatch {
  complaint: Complaint;
  distanceMeters: number;
  reason: 'same_category' | 'very_close';
}

export function findNearbyDuplicates(
  complaints: Complaint[],
  category: CategoryKey,
  lat: number,
  lng: number,
  sameCategoryRadiusMeters = DUPLICATE_RADIUS_METERS,
  anyCategoryRadiusMeters = ANY_CATEGORY_DUPLICATE_RADIUS_METERS
): NearbyDuplicateMatch[] {
  const matches: NearbyDuplicateMatch[] = [];
  for (const item of complaints) {
    if (!DUPLICATE_CHECK_STATUSES.has(item.status)) continue;
    const dist = haversineMeters(lat, lng, item.lat, item.lng);
    if (item.category === category && dist <= sameCategoryRadiusMeters) {
      matches.push({ complaint: item, distanceMeters: Math.round(dist), reason: 'same_category' });
    } else if (dist <= anyCategoryRadiusMeters) {
      matches.push({ complaint: item, distanceMeters: Math.round(dist), reason: 'very_close' });
    }
  }
  return matches.sort((a, b) => a.distanceMeters - b.distanceMeters);
}

export function formatCaptureTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatCaptureMeta(opts: {
  accuracyMeters?: number;
  capturedAt?: string;
  locationUnverified?: boolean;
  photoAttached?: boolean;
}): string {
  const timePart = opts.capturedAt ? formatCaptureTimestamp(opts.capturedAt) : undefined;
  if (opts.locationUnverified) {
    return ['Manual pin · location unverified', timePart].filter(Boolean).join(' · ');
  }
  const prefix = opts.photoAttached ? 'Near pin' : 'Device pin';
  const acc =
    typeof opts.accuracyMeters === 'number'
      ? `±${Math.round(opts.accuracyMeters)} m accuracy`
      : 'manual map pin';
  return [prefix, acc, timePart].filter(Boolean).join(' · ');
}
