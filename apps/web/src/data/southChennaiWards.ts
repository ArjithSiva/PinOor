import type { LocalBodyKey } from '@/types/domain';

export interface WardPolygonFeature {
  id: string;
  area: string;
  areaTa: string;
  ward: string;
  shortLabel: string;
  zone: string;
  localBody: LocalBodyKey;
  localBodyLabel: string;
  localBodyLabelTa: string;
  aliases: string[];
  center: [number, number]; // [lat, lng]
  /** Approximate GeoJSON Polygon ring in [lng, lat] order for POC visualization. */
  polygon: [number, number][];
}

/**
 * Primary showcase: GCC Zone 14 (Perungudi) — Pallikaranai Ward 190 & Ward 191.
 * Surrounding wards included for City View orientation:
 * - Velachery (GCC)
 * - Madipakkam (GCC)
 * - Perumbakkam (St. Thomas Mount Panchayat Union, Chengalpattu — NOT GCC)
 * - Medavakkam (St. Thomas Mount Panchayat Union, Chengalpattu — NOT GCC)
 *
 * All polygons are clearly labelled as approximate POC boundaries until official
 * OpenCity GCC GeoJSON import runs in the backend milestone.
 */
export const SOUTH_CHENNAI_WARDS: WardPolygonFeature[] = [
  {
    id: 'ward-190',
    area: 'Pallikaranai',
    areaTa: 'பள்ளிக்கரணை',
    ward: 'Ward 190',
    shortLabel: 'Ward 190 · Pallikaranai',
    zone: 'Zone 14 (Perungudi)',
    localBody: 'GCC',
    localBodyLabel: 'Greater Chennai Corporation',
    localBodyLabelTa: 'பெருநகர சென்னை மாநகராட்சி',
    aliases: [
      'ward 190',
      '190',
      'pallikaranai',
      'pallikarnai',
      'pallikkaranai',
      'oil mill',
      'ambal nagar',
      'kovalan nagar',
      'varadharajapuram',
      'vivekananda nagar',
      'velachery main rd'
    ],
    center: [12.9425, 80.2088],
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
    area: 'Jalladianpet / Pallikaranai',
    areaTa: 'ஜல்லடியன்பேட்டை / பள்ளிக்கரணை',
    ward: 'Ward 191',
    shortLabel: 'Ward 191 · Jalladianpet',
    zone: 'Zone 14 (Perungudi)',
    localBody: 'GCC',
    localBodyLabel: 'Greater Chennai Corporation',
    localBodyLabelTa: 'பெருநகர சென்னை மாநகராட்சி',
    aliases: [
      'ward 191',
      '191',
      'jalladianpet',
      'jalladiampet',
      'jalladianpettai',
      'sri vishnu maya amman temple',
      'vishnu maya',
      'sai ganesh nagar',
      'sai balaji nagar',
      'thandukarai kulam',
      'pari nagar',
      'dharmalinga nagar',
      'narayanapuram',
      'south pallikaranai',
      'pallikaranai south'
    ],
    center: [12.9222, 80.2102],
    polygon: [
      [80.196, 12.934],
      [80.226, 12.934],
      [80.226, 12.912],
      [80.196, 12.912],
      [80.196, 12.934]
    ]
  },
  {
    id: 'velachery',
    area: 'Velachery',
    areaTa: 'வேளச்சேரி',
    ward: 'Ward 175 / 181',
    shortLabel: 'Velachery',
    zone: 'Zone 13 (Adyar) / Zone 14 (Perungudi)',
    localBody: 'GCC',
    localBodyLabel: 'Greater Chennai Corporation',
    localBodyLabelTa: 'பெருநகர சென்னை மாநகராட்சி',
    aliases: ['velachery', 'vellachery', 'vellacherry', 'velacheri', 'velacherry', '175', '181', 'ward 175', 'ward 181', 'mrts'],
    center: [12.9788, 80.2206],
    polygon: [
      [80.205, 12.990],
      [80.236, 12.990],
      [80.239, 12.968],
      [80.211, 12.966],
      [80.204, 12.978],
      [80.205, 12.990]
    ]
  },
  {
    id: 'madipakkam',
    area: 'Madipakkam',
    areaTa: 'மடிப்பாக்கம்',
    ward: 'Ward 187',
    shortLabel: 'Madipakkam · Ward 187',
    zone: 'Zone 14 (Perungudi)',
    localBody: 'GCC',
    localBodyLabel: 'Greater Chennai Corporation',
    localBodyLabelTa: 'பெருநகர சென்னை மாநகராட்சி',
    aliases: ['madipakkam', 'madipakam', 'madippakkam', '187', 'ward 187'],
    center: [12.9628, 80.1995],
    polygon: [
      [80.186, 12.972],
      [80.211, 12.972],
      [80.211, 12.952],
      [80.186, 12.952],
      [80.186, 12.972]
    ]
  },
  {
    id: 'medavakkam',
    area: 'Medavakkam',
    areaTa: 'மேடவாக்கம்',
    ward: 'Village Panchayat',
    shortLabel: 'Medavakkam',
    zone: 'St. Thomas Mount PU (Chengalpattu)',
    localBody: 'STM_PU',
    localBodyLabel: 'St. Thomas Mount Panchayat Union',
    localBodyLabelTa: 'செயின்ட் தாமஸ் மவுண்ட் ஊராட்சி ஒன்றியம்',
    aliases: ['medavakkam', 'medavakam', 'medawakkam', 'medavakkm'],
    center: [12.9125, 80.1905],
    polygon: [
      [80.175, 12.922],
      [80.196, 12.922],
      [80.196, 12.902],
      [80.175, 12.902],
      [80.175, 12.922]
    ]
  },
  {
    id: 'perumbakkam',
    area: 'Perumbakkam',
    areaTa: 'பெரும்பாக்கம்',
    ward: 'Village Panchayat',
    shortLabel: 'Perumbakkam',
    zone: 'St. Thomas Mount PU (Chengalpattu)',
    localBody: 'STM_PU',
    localBodyLabel: 'St. Thomas Mount Panchayat Union',
    localBodyLabelTa: 'செயின்ட் தாமஸ் மவுண்ட் ஊராட்சி ஒன்றியம்',
    aliases: ['perumbakkam', 'perumbakam', 'perumpakkam', 'perumbakkam main rd'],
    center: [12.9005, 80.2065],
    polygon: [
      [80.196, 12.912],
      [80.223, 12.912],
      [80.223, 12.888],
      [80.196, 12.888],
      [80.196, 12.912]
    ]
  }
];

/** Default City View bounds covering Pallikaranai Ward 190/191 & surrounding corridor. */
export const SOUTH_CHENNAI_CORRIDOR_BOUNDS: [[number, number], [number, number]] = [
  [12.888, 80.175],
  [12.990, 80.239]
];

/** Pad a polygon ring's bounding box by ~1.2 km (approx 0.011 deg lat/lng). */
export function getPaddedWardBounds(
  ward: WardPolygonFeature,
  padDeg = 0.011
): [[number, number], [number, number]] {
  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;
  for (const [lng, lat] of ward.polygon) {
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  }
  return [
    [minLat - padDeg, minLng - padDeg],
    [maxLat + padDeg, maxLng + padDeg]
  ];
}
