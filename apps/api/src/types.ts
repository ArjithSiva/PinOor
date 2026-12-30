export type StatusKey =
  | 'open'
  | 'in_progress'
  | 'awaiting_confirmation'
  | 'confirmed'
  | 'under_appeal'
  | 'reopened'
  | 'rejected';

export type CategoryKey =
  | 'pothole'
  | 'drainage'
  | 'streetlight'
  | 'garbage'
  | 'water'
  | 'power'
  | 'hazard'
  | 'footpath';

export interface ComplaintEvent {
  date: string;
  status: StatusKey;
  note: string;
}

export interface ComplaintEvidence {
  kind: 'before' | 'after';
  url: string;
  captureMeta: string;
  capturedAt?: string;
}

export interface AbuseFlag {
  id: string;
  deviceId: string;
  reason: string;
  createdAt: string;
}

export interface ComplaintDoc {
  id: string;
  clientRequestId?: string;
  title: string;
  category: CategoryKey;
  department: string;
  status: StatusKey;
  lat: number;
  lng: number;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  localBody: 'GCC' | 'STM_PU';
  zone: string;
  wardId: string;
  ward: string;
  area: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
  votes: number;
  upvoterDeviceIds: string[];
  reporterDeviceId: string;
  overdue: boolean;
  safetyHazard: boolean;
  locationUnverified: boolean;
  boundaryApproximate?: boolean;
  officialRef?: string;
  photoMode: 'before' | 'before_after' | 'none';
  captureMeta: string;
  evidence?: ComplaintEvidence[];
  description: string;
  events: ComplaintEvent[];
  flags: AbuseFlag[];
  moderationNote?: string;
  hidden?: boolean;
}

export interface PublicComplaint extends Omit<ComplaintDoc, 'upvoterDeviceIds' | 'reporterDeviceId' | 'flags' | 'location'> {
  flaggedCount: number;
  ageDays: number;
  archived: boolean;
  hasUpvoted?: boolean;
  reportedByMe?: boolean;
}

export const CATEGORY_DEPARTMENTS: Record<CategoryKey, string> = {
  pothole: 'Roads',
  drainage: 'Stormwater Drains',
  streetlight: 'Electrical',
  garbage: 'Solid Waste',
  water: 'Water Supply',
  power: 'Electrical',
  hazard: 'Emergency Works',
  footpath: 'Roads'
};

export const RESOLVED_STATUSES: ReadonlySet<StatusKey> = new Set(['confirmed']);
export const DUPLICATE_ACTIVE_STATUSES: ReadonlySet<StatusKey> = new Set([
  'open',
  'in_progress',
  'reopened'
]);
export const RESOLVED_ARCHIVE_DAYS = 30;
