import type { CategoryKey, Complaint } from '@/types/domain';
import { CATEGORIES } from '@/lib/pins';
import { lookupWardFromCoordinates } from '@/lib/wardLookup';

const VALID_CATEGORIES: ReadonlySet<CategoryKey> = new Set([
  'pothole',
  'drainage',
  'streetlight',
  'garbage',
  'water',
  'power',
  'hazard',
  'footpath'
]);

const CHENNAI_LAT_MIN = 12.68;
const CHENNAI_LAT_MAX = 13.35;
const CHENNAI_LNG_MIN = 79.88;
const CHENNAI_LNG_MAX = 80.42;

const SHARE_PARAM_KEYS = ['pin', 'ward', 'lat', 'lng', 'cat', 'title', 'ref', 'desc'];

/**
 * Builds a compact, zero-backend shareable deep link containing ONLY safe public
 * issue metadata. Reporter name / personal details are NEVER included.
 */
export function buildIssueShareUrl(issue: Complaint): string {
  const origin =
    typeof window !== 'undefined' && window.location
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://pinoor.vercel.app/';

  const params = new URLSearchParams();
  params.set('pin', '1');
  if (issue.ward) params.set('ward', issue.ward.slice(0, 32));
  params.set('lat', issue.lat.toFixed(5));
  params.set('lng', issue.lng.toFixed(5));
  params.set('cat', issue.category);
  params.set('title', issue.title.trim().slice(0, 110));
  const refStr =
    typeof issue.officialRef === 'string'
      ? issue.officialRef.trim()
      : issue.officialRef?.referenceId?.trim() || '';
  if (refStr) params.set('ref', refStr.slice(0, 48));
  if (issue.description?.trim()) params.set('desc', issue.description.trim().slice(0, 160));
  return `${origin}?${params.toString()}`;
}

export interface ParsedSharedIssue {
  complaint: Complaint;
  wardId: string | null;
}

export function parseSharedIssueFromUrl(search: string): ParsedSharedIssue | null {
  if (!search) return null;
  const params = new URLSearchParams(search);
  const latRaw = params.get('lat');
  const lngRaw = params.get('lng');
  const catRaw = params.get('cat') as CategoryKey | null;
  const titleRaw = params.get('title');
  if (!latRaw || !lngRaw || !catRaw || !titleRaw) return null;

  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < CHENNAI_LAT_MIN || lat > CHENNAI_LAT_MAX) return null;
  if (lng < CHENNAI_LNG_MIN || lng > CHENNAI_LNG_MAX) return null;
  if (!VALID_CATEGORIES.has(catRaw)) return null;

  const title = titleRaw.trim().slice(0, 120);
  if (!title) return null;

  const wardInfo = lookupWardFromCoordinates(lat, lng);
  const refRaw = params.get('ref')?.trim().slice(0, 48);
  const descRaw = params.get('desc')?.trim().slice(0, 200);
  const todayIso = new Date().toISOString().slice(0, 10);

  const complaint: Complaint = {
    id: refRaw ? `SHARED-${refRaw.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 16)}` : 'SHARED-PIN',
    title,
    category: catRaw,
    department: CATEGORIES[catRaw].department,
    status: 'open',
    lat,
    lng,
    localBody: wardInfo.localBody,
    zone: wardInfo.zone,
    ward: params.get('ward')?.trim() || wardInfo.ward,
    area: wardInfo.area,
    date: todayIso,
    ageDays: 0,
    votes: 1,
    overdue: false,
    safetyHazard: catRaw === 'hazard',
    locationUnverified: false,
    isLocalSubmission: false,
    reportedByMe: false,
    officialRef: refRaw || undefined,
    photoMode: 'none',
    captureMeta: 'Shared via PinOor link',
    description: descRaw || 'Shared by a neighbour for visibility and official filing.',
    events: [
      {
        date: todayIso,
        status: 'open',
        note: 'Opened from a neighbour share link.'
      }
    ]
  };

  return {
    complaint,
    wardId: wardInfo.distanceKm <= 3.5 ? wardInfo.id : null
  };
}

export function clearShareParamsFromUrl(): void {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  const url = new URL(window.location.href);
  let changed = false;
  for (const key of SHARE_PARAM_KEYS) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  }
  if (changed) {
    const next = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState({}, '', next);
  }
}
