import type { LocalBodyKey } from '@/types/domain';
import { SOUTH_CHENNAI_WARDS, type WardPolygonFeature } from '@/data/southChennaiWards';

export interface WardLookupResult {
  id: string;
  ward: string;
  zone: string;
  area: string;
  localBody: LocalBodyKey;
  localBodyLabel: string;
  sampleBoundary: true;
  distanceKm: number;
  inChennaiBounds: boolean;
}

/** Standard ray-casting point-in-polygon check (lng, lat). */
function pointInRing(lng: number, lat: number, ring: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    const intersect =
      yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function quickDistanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLng = (bLng - aLng) * rad;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(aLat * rad) * Math.cos(bLat * rad) * sinLng * sinLng;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function lookupWardFromCoordinates(lat: number, lng: number): WardLookupResult {
  const inChennaiBounds = lat >= 12.68 && lat <= 13.35 && lng >= 79.88 && lng <= 80.42;

  for (const w of SOUTH_CHENNAI_WARDS) {
    if (pointInRing(lng, lat, w.polygon)) {
      return {
        id: w.id,
        ward: w.ward,
        zone: w.zone,
        area: w.area,
        localBody: w.localBody,
        localBodyLabel: w.localBodyLabel,
        sampleBoundary: true,
        distanceKm: Number(quickDistanceKm(lat, lng, w.center[0], w.center[1]).toFixed(2)),
        inChennaiBounds
      };
    }
  }

  let nearest = SOUTH_CHENNAI_WARDS[0];
  let bestDist = quickDistanceKm(lat, lng, nearest.center[0], nearest.center[1]);
  for (let i = 1; i < SOUTH_CHENNAI_WARDS.length; i++) {
    const candidate = SOUTH_CHENNAI_WARDS[i];
    const dist = quickDistanceKm(lat, lng, candidate.center[0], candidate.center[1]);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = candidate;
    }
  }

  return {
    id: nearest.id,
    ward: nearest.ward,
    zone: nearest.zone,
    area: nearest.area,
    localBody: nearest.localBody,
    localBodyLabel: nearest.localBodyLabel,
    sampleBoundary: true,
    distanceKm: Number(bestDist.toFixed(2)),
    inChennaiBounds
  };
}

function normalizeQuery(text: string): string {
  return text.trim().toLowerCase().replace(/[^a-z0-9\u0B80-\u0BFF]+/g, '');
}

/**
 * Matches EN, Tamil, ward numbers, and common alternate spellings
 * (e.g., vellachery, perumbakam, pallikarnai).
 */
export function searchSouthChennaiWards(rawQuery: string): WardPolygonFeature[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const normQ = normalizeQuery(q);

  return SOUTH_CHENNAI_WARDS.filter((w) => {
    if (w.area.toLowerCase().includes(q) || w.areaTa.includes(rawQuery.trim())) return true;
    if (w.ward.toLowerCase().includes(q) || w.zone.toLowerCase().includes(q)) return true;
    return w.aliases.some((alias) => {
      const normA = normalizeQuery(alias);
      return alias.includes(q) || (normQ.length >= 3 && (normA.includes(normQ) || normQ.includes(normA)));
    });
  });
}

export function getWardById(id: string): WardPolygonFeature | undefined {
  return SOUTH_CHENNAI_WARDS.find((w) => w.id === id);
}
