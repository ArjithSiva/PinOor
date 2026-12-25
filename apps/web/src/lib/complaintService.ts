import type { CategoryKey, Complaint, Evidence } from '@/types/domain';
import { INITIAL_SAMPLE_COMPLAINTS } from '@/data/sampleComplaints';
import { CATEGORIES } from '@/lib/pins';
import { lookupWardFromCoordinates } from '@/lib/wardLookup';
import { formatCaptureMeta } from '@/lib/geo';

export interface CreateComplaintInput {
  title: string;
  category: CategoryKey;
  description: string;
  lat: number;
  lng: number;
  accuracyMeters?: number;
  capturedAt?: string;
  locationUnverified: boolean;
  safetyHazard?: boolean;
  photoDataUrl?: string;
  isSamplePhoto?: boolean;
}

/**
 * Typed Complaint service adapter.
 * Currently operates in-memory over clearly labelled sample data (Phase 1 local demo).
 * Backend Express/MongoDB CRUD will replace this implementation without changing UI components.
 */
function cloneComplaints(list: Complaint[]): Complaint[] {
  return list.map((c) => ({
    ...c,
    evidence: c.evidence ? c.evidence.map((ev) => ({ ...ev })) : undefined,
    events: c.events.map((e) => ({ ...e }))
  }));
}

export function loadInitialComplaints(): Complaint[] {
  return cloneComplaints(INITIAL_SAMPLE_COMPLAINTS);
}

function nextLocalComplaintId(complaints: Complaint[]): string {
  let maxNum = 3019;
  for (const item of complaints) {
    const match = /^PIN-(\d+)$/.exec(item.id);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `PIN-${maxNum + 1}`;
}

export function applyCreateComplaint(
  complaints: Complaint[],
  input: CreateComplaintInput
): { complaints: Complaint[]; created: Complaint } {
  const id = nextLocalComplaintId(complaints);
  const wardInfo = lookupWardFromCoordinates(input.lat, input.lng);
  const cat = CATEGORIES[input.category];
  const capturedAt = input.capturedAt ?? new Date().toISOString();
  const todayIso = capturedAt.slice(0, 10);
  const hasPhoto = Boolean(input.photoDataUrl);
  const captureMeta = formatCaptureMeta({
    accuracyMeters: input.accuracyMeters,
    capturedAt,
    locationUnverified: input.locationUnverified,
    photoAttached: hasPhoto
  });
  const photoMetaSuffix = input.isSamplePhoto ? ' · sample photo (demo)' : '';

  const evidence: Evidence[] | undefined = hasPhoto
    ? [
        {
          kind: 'before',
          captureMeta: `${captureMeta}${photoMetaSuffix}`,
          url: input.photoDataUrl,
          accuracyMeters: input.accuracyMeters,
          capturedAt
        }
      ]
    : undefined;

  const created: Complaint = {
    id,
    title: input.title.trim(),
    category: input.category,
    department: cat.department,
    status: 'open',
    lat: input.lat,
    lng: input.lng,
    localBody: wardInfo.localBody,
    zone: wardInfo.zone,
    ward: wardInfo.ward,
    area: wardInfo.area,
    date: todayIso,
    ageDays: 0,
    votes: 1,
    overdue: false,
    safetyHazard: Boolean(input.safetyHazard || input.category === 'hazard'),
    locationUnverified: input.locationUnverified,
    isLocalSubmission: true,
    photoMode: hasPhoto ? 'before' : 'none',
    captureMeta: hasPhoto
      ? `${captureMeta}${photoMetaSuffix}`
      : input.locationUnverified
        ? captureMeta
        : `${captureMeta} · photo optional`,
    evidence,
    description: input.description.trim(),
    events: [
      {
        date: todayIso,
        status: 'open',
        note: `Submitted (${input.locationUnverified ? 'location unverified, ' : ''}local demo).`
      }
    ]
  };

  return {
    complaints: [created, ...complaints],
    created
  };
}

export function applyToggleUpvote(
  complaints: Complaint[],
  upvotedIds: Set<string>,
  id: string
): { complaints: Complaint[]; upvotedIds: Set<string> } {
  const nextUpvoted = new Set(upvotedIds);
  const removing = nextUpvoted.has(id);
  if (removing) nextUpvoted.delete(id);
  else nextUpvoted.add(id);

  const nextComplaints = complaints.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      votes: removing ? Math.max(0, item.votes - 1) : item.votes + 1
    };
  });

  return { complaints: nextComplaints, upvotedIds: nextUpvoted };
}

export function applyConfirmFixed(complaints: Complaint[], id: string): Complaint[] {
  return complaints.map((item) => {
    if (item.id !== id || item.status !== 'awaiting_confirmation') return item;
    return {
      ...item,
      status: 'confirmed',
      overdue: false,
      events: [
        ...item.events,
        {
          date: '2026-12-25',
          status: 'confirmed',
          note: 'Confirmed fixed by citizen (local demo action).'
        }
      ]
    };
  });
}

export function applySubmitAppeal(
  complaints: Complaint[],
  id: string,
  reason: string
): Complaint[] {
  const trimmed = reason.trim();
  if (!trimmed) return complaints;

  return complaints.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      status: 'under_appeal',
      events: [
        ...item.events,
        {
          date: '2026-12-25',
          status: 'under_appeal',
          note: `Not fixed (local demo appeal): ${trimmed}`
        }
      ]
    };
  });
}
