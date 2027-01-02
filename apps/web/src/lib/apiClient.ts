import type { CategoryKey, Complaint, OfficialPortalKey, OfficialRefRecord, StatusKey } from '@/types/domain';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(apiUrl(path), {
      ...init,
      credentials: 'include',
      signal: controller.signal
    });
    const payload = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
      code?: string;
      existing?: unknown;
    } & T;

    if (!res.ok) {
      throw new ApiError(
        payload.error || `Request failed (${res.status})`,
        res.status,
        payload.code,
        payload.existing
      );
    }
    return payload;
  } finally {
    window.clearTimeout(timeout);
  }
}

export interface ServerComplaintListResponse {
  ok: boolean;
  items: Complaint[];
  serverTime: string;
}

export interface CreateServerComplaintPayload {
  clientRequestId: string;
  deleteToken?: string;
  title: string;
  category: CategoryKey;
  description: string;
  lat: number;
  lng: number;
  accuracyMeters?: number;
  capturedAt?: string;
  locationUnverified: boolean;
  safetyHazard?: boolean;
  deviceId: string;
  photoUrl?: string;
  photoPublicId?: string;
  captureMeta?: string;
  officialRef?: OfficialRefRecord | string;
  isLegacyMigration?: boolean;
}

export async function fetchServerComplaints(opts?: {
  wardId?: string;
  status?: StatusKey;
  includeArchive?: boolean;
  archiveOnly?: boolean;
  since?: string;
  deviceId?: string;
}): Promise<ServerComplaintListResponse> {
  const params = new URLSearchParams();
  if (opts?.wardId) params.set('wardId', opts.wardId);
  if (opts?.status) params.set('status', opts.status);
  if (opts?.includeArchive) params.set('includeArchive', 'true');
  if (opts?.archiveOnly) params.set('archiveOnly', 'true');
  if (opts?.since) params.set('since', opts.since);
  if (opts?.deviceId) params.set('deviceId', opts.deviceId);
  const qs = params.toString();
  return fetchJson<ServerComplaintListResponse>(`/api/complaints${qs ? `?${qs}` : ''}`);
}

export async function uploadReportPhoto(
  blob: Blob
): Promise<{ url: string; photoPublicId?: string; bytes: number }> {
  if (blob.size > 2 * 1024 * 1024) {
    throw new ApiError('Photo exceeds the 2 MB upload limit.', 413, 'FILE_TOO_LARGE');
  }
  const res = await fetch(apiUrl('/api/uploads/photo'), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': blob.type || 'application/octet-stream'
    },
    body: blob
  });
  const payload = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    url?: string;
    photoUrl?: string;
    photoPublicId?: string;
    bytes?: number;
  };
  const resolvedUrl = payload.photoUrl || payload.url;
  if (!res.ok || !resolvedUrl) {
    throw new ApiError(payload.error || `Upload failed (${res.status})`, res.status);
  }
  return {
    url: resolvedUrl,
    photoPublicId: payload.photoPublicId,
    bytes: payload.bytes ?? blob.size
  };
}

export async function createServerComplaint(
  body: CreateServerComplaintPayload
): Promise<{ ok: boolean; idempotent?: boolean; deleteToken?: string; item: Complaint }> {
  return fetchJson<{ ok: boolean; idempotent?: boolean; deleteToken?: string; item: Complaint }>(
    '/api/complaints',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }
  );
}

export async function deleteServerComplaint(
  id: string,
  deleteToken?: string
): Promise<{ ok: boolean; deleted: boolean; id: string }> {
  const headers: Record<string, string> = {};
  if (deleteToken) {
    headers['X-Delete-Token'] = deleteToken;
  }
  return fetchJson<{ ok: boolean; deleted: boolean; id: string }>(
    `/api/complaints/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      headers
    }
  );
}

export async function updateServerOfficialRef(
  id: string,
  payload: { portal: OfficialPortalKey; referenceId: string; filedAt?: string },
  deleteToken?: string
): Promise<{ ok: boolean; item: Complaint }> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (deleteToken) {
    headers['X-Delete-Token'] = deleteToken;
  }
  return fetchJson<{ ok: boolean; item: Complaint }>(
    `/api/complaints/${encodeURIComponent(id)}/official-ref`,
    {
      method: 'PATCH',
      headers,
      body: JSON.stringify(payload)
    }
  );
}

export async function toggleServerUpvote(
  id: string,
  deviceId: string
): Promise<{ ok: boolean; added: boolean; item: Complaint }> {
  return fetchJson<{ ok: boolean; added: boolean; item: Complaint }>(
    `/api/complaints/${encodeURIComponent(id)}/upvote`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId })
    }
  );
}

export async function confirmServerFixed(
  id: string,
  deviceId: string
): Promise<{ ok: boolean; item: Complaint }> {
  return fetchJson<{ ok: boolean; item: Complaint }>(
    `/api/complaints/${encodeURIComponent(id)}/confirm`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId })
    }
  );
}

export async function submitServerAppeal(
  id: string,
  deviceId: string,
  reason: string
): Promise<{ ok: boolean; item: Complaint }> {
  return fetchJson<{ ok: boolean; item: Complaint }>(
    `/api/complaints/${encodeURIComponent(id)}/appeal`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId, reason })
    }
  );
}

export async function flagServerComplaint(
  id: string,
  deviceId: string,
  reason: string
): Promise<{ ok: boolean; flaggedCount: number }> {
  return fetchJson<{ ok: boolean; flaggedCount: number }>(
    `/api/complaints/${encodeURIComponent(id)}/flag`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId, reason })
    }
  );
}

export interface ModeratorIdentity {
  email: string;
  role: 'moderator';
}

export interface ModerationQueueItem extends Complaint {
  flaggedCount?: number;
  flags?: Array<{ id: string; reason: string; createdAt: string }>;
  moderationNote?: string;
  hidden?: boolean;
}

export async function getModeratorSession(): Promise<{
  ok: boolean;
  moderator: ModeratorIdentity;
}> {
  return fetchJson<{ ok: boolean; moderator: ModeratorIdentity }>('/api/auth/me');
}

export async function loginModerator(
  email: string,
  password: string
): Promise<{ ok: boolean; moderator: ModeratorIdentity }> {
  return fetchJson<{ ok: boolean; moderator: ModeratorIdentity }>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
}

export async function logoutModerator(): Promise<{ ok: boolean }> {
  return fetchJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export async function fetchModerationQueue(): Promise<{
  ok: boolean;
  items: ModerationQueueItem[];
}> {
  return fetchJson<{ ok: boolean; items: ModerationQueueItem[] }>('/api/moderation/queue');
}

export async function moderateComplaint(
  id: string,
  payload: {
    status?: StatusKey;
    hidden?: boolean;
    note?: string;
    officialRef?: string;
  }
): Promise<{ ok: boolean; item: Complaint }> {
  return fetchJson<{ ok: boolean; item: Complaint }>(
    `/api/moderation/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }
  );
}
