import crypto from 'node:crypto';
import { env } from '../env.js';

export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB strict cap (safely under Vercel 4.5 MB limit)

export type AllowedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

/**
 * Validates file signature (magic bytes) — never trusts Content-Type header alone.
 */
export function detectImageMimeFromMagicBytes(buf: Buffer): AllowedImageMime | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: "RIFF" ???? "WEBP"
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

export interface UploadResult {
  url: string;
  publicId?: string;
  mimeType: AllowedImageMime;
  bytes: number;
}

export type PhotoUploader = (buffer: Buffer, mimeType: AllowedImageMime) => Promise<UploadResult>;

/**
 * Signed upload to Cloudinary with metadata/EXIF stripped via delivery transformation
 * (`fl_strip_profile`) and zero raw EXIF/GPS metadata returned to clients.
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: AllowedImageMime
): Promise<UploadResult> {
  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) {
    throw new Error('Cloudinary is not configured');
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'pinoor/reports';
  const transformation = 'c_limit,w_1280,h_1280,q_auto:good,fl_strip_profile';
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}&transformation=${transformation}${env.cloudinaryApiSecret}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  const dataUri = `data:${mimeType};base64,${buffer.toString('base64')}`;
  const form = new FormData();
  form.set('file', dataUri);
  form.set('api_key', env.cloudinaryApiKey);
  form.set('timestamp', String(timestamp));
  form.set('folder', folder);
  form.set('transformation', transformation);
  form.set('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.cloudinaryCloudName)}/image/upload`;
  const response = await fetch(endpoint, {
    method: 'POST',
    body: form
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Upload failed');
    throw new Error(`Cloudinary upload failed (${response.status}): ${errText.slice(0, 120)}`);
  }

  const payload = (await response.json()) as { secure_url?: string; public_id?: string };
  if (!payload.secure_url || !payload.secure_url.startsWith('https://')) {
    throw new Error('Cloudinary did not return a secure HTTPS URL');
  }

  return {
    url: payload.secure_url,
    publicId: typeof payload.public_id === 'string' ? payload.public_id : undefined,
    mimeType,
    bytes: buffer.length
  };
}

/**
 * Fail-soft deletion of an uploaded photo from Cloudinary.
 * Never throws or blocks MongoDB deletion if the asset is missing or Cloudinary is unconfigured.
 */
export async function destroyCloudinaryPhoto(publicId?: string): Promise<boolean> {
  if (!publicId || typeof publicId !== 'string') return false;
  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) {
    return false;
  }
  try {
    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `public_id=${publicId}&timestamp=${timestamp}${env.cloudinaryApiSecret}`;
    const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

    const form = new FormData();
    form.set('public_id', publicId);
    form.set('api_key', env.cloudinaryApiKey);
    form.set('timestamp', String(timestamp));
    form.set('signature', signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(env.cloudinaryCloudName)}/image/destroy`;
    const response = await fetch(endpoint, { method: 'POST', body: form });
    if (!response.ok) {
      console.warn(`[pinoor-api] Cloudinary destroy returned ${response.status} for ${publicId}`);
      return false;
    }
    const payload = (await response.json().catch(() => ({}))) as { result?: string };
    if (payload.result !== 'ok' && payload.result !== 'not found') {
      console.warn(`[pinoor-api] Cloudinary destroy unexpected result: ${String(payload.result)}`);
    }
    return payload.result === 'ok';
  } catch (err) {
    console.warn(
      `[pinoor-api] Cloudinary destroy failed for ${publicId}: ${err instanceof Error ? err.message : 'unknown'}`
    );
    return false;
  }
}
