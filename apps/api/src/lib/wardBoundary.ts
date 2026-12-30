export interface ServerWardPolygon {
  id: string;
  ward: string;
  area: string;
  zone: string;
  localBody: 'GCC' | 'STM_PU';
  polygon: [number, number][]; // [lng, lat]
}

/**
 * Mirrors apps/web/src/data/southChennaiWards.ts for Wards 190 & 191.
 * Approximate polygons until official GCC GeoJSON import.
 */
export const ALLOWED_WARDS: ServerWardPolygon[] = [
  {
    id: 'ward-190',
    ward: 'Ward 190',
    area: 'Pallikaranai',
    zone: 'Zone 14 (Perungudi)',
    localBody: 'GCC',
    polygon: [
      [80.197, 12.958],
      [80.223, 12.958],
      [80.226, 12.934],
      [80.197, 12.934],
      [80.197, 12.958]
    ]
  },
  {
    id: 'ward-191',
    ward: 'Ward 191',
    area: 'Jalladianpet / Pallikaranai',
    zone: 'Zone 14 (Perungudi)',
    localBody: 'GCC',
    polygon: [
      [80.196, 12.934],
      [80.226, 12.934],
      [80.226, 12.912],
      [80.196, 12.912],
      [80.196, 12.934]
    ]
  }
];

export const DUPLICATE_RADIUS_METERS = 50;
export const ANY_CATEGORY_DUPLICATE_RADIUS_METERS = 15;
const EARTH_RADIUS_M = 6371000;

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

function pointInPolygon(lat: number, lng: number, ring: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]; // [lng, lat]
    const [xj, yj] = ring[j];
    const intersect =
      yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi || 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function findAllowedWard(lat: number, lng: number): ServerWardPolygon | null {
  for (const ward of ALLOWED_WARDS) {
    if (pointInPolygon(lat, lng, ward.polygon)) {
      return ward;
    }
  }
  return null;
}
