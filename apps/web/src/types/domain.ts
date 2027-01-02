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

export type PhotoMode = 'before' | 'before_after' | 'none';

export type Locale = 'en' | 'ta';
export type ThemeMode = 'dark' | 'light';
export type ViewState = 'normal' | 'empty' | 'loading' | 'offline' | 'error';

export interface Zone {
  id: string;
  name: string;
  active: boolean;
}

export interface Ward {
  id: string;
  code: string;
  name: string;
  zoneId: string;
  zoneName: string;
}

export interface Department {
  id: string;
  name: string;
}

export interface Category {
  key: CategoryKey;
  icon: CategoryKey;
  department: string;
  en: string;
  ta: string;
}

export interface Evidence {
  kind: 'before' | 'after';
  captureMeta: string;
  url?: string;
  accuracyMeters?: number;
  capturedAt?: string;
}

export interface ComplaintEvent {
  date: string;
  status: StatusKey;
  note: string;
}

export type LocalBodyKey = 'GCC' | 'STM_PU';

export type OfficialPortalKey =
  | 'namma_chennai'
  | 'gcc_pgr'
  | 'gcc_whatsapp'
  | 'cmwssb'
  | 'tnpdcl'
  | 'cm_helpline';

export interface OfficialRefRecord {
  portal: OfficialPortalKey;
  referenceId: string;
  filedAt: string;
}

export interface Complaint {
  id: string;
  title: string;
  titleTa?: string;
  translationSample?: boolean;
  category: CategoryKey;
  department: string;
  status: StatusKey;
  lat: number;
  lng: number;
  localBody?: LocalBodyKey;
  zone: string;
  ward: string;
  area: string;
  date: string;
  ageDays: number;
  votes: number;
  overdue: boolean;
  safetyHazard: boolean;
  locationUnverified: boolean;
  isLocalSubmission?: boolean;
  reportedByMe?: boolean;
  reporterDeviceId?: string;
  officialRef?: OfficialRefRecord | string;
  photoMode: PhotoMode;
  captureMeta: string;
  evidence?: Evidence[];
  description: string;
  events: ComplaintEvent[];
}

export interface OfflineDraft {
  id: string;
  title: string;
  category: CategoryKey;
  description: string;
  lat?: number;
  lng?: number;
  accuracyMeters?: number;
  capturedAt?: string;
  locationUnverified?: boolean;
  ward?: string;
  zone?: string;
  area?: string;
  safetyHazard?: boolean;
  photoBlob?: Blob;
  photoMimeType?: string;
  photoWidth?: number;
  photoHeight?: number;
  isSamplePhoto?: boolean;
  createdAt: string;
  updatedAt?: string;
  status: 'saved_on_device';
}
