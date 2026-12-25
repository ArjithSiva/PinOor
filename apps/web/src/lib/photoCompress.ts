import type { CategoryKey } from '@/types/domain';
import { CATEGORIES } from '@/lib/pins';

export interface CompressedPhotoResult {
  blob: Blob;
  mimeType: string;
  width: number;
  height: number;
  dataUrl: string;
}

const SERVICE_OPTIONAL_CATEGORIES: ReadonlySet<CategoryKey> = new Set(['water', 'power']);

export function isPhotoRequiredCategory(category: CategoryKey): boolean {
  return !SERVICE_OPTIONAL_CATEGORIES.has(category);
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not encode compressed image'));
      },
      mimeType,
      quality
    );
  });
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('Failed to read image preview'));
    reader.readAsDataURL(blob);
  });
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode selected image'));
    img.src = url;
  });
}

/**
 * Client-side image compression via HTMLCanvasElement.
 * Resizes largest dimension to <= maxDimension (default 1280px) and encodes WebP (fallback JPEG).
 * Photo EXIF GPS is intentionally stripped by canvas re-encoding; PinOor captures device coordinates separately.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1280,
  quality = 0.82
): Promise<CompressedPhotoResult> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height, 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    ctx.drawImage(img, 0, 0, width, height);

    let mimeType = 'image/webp';
    let blob: Blob;
    try {
      blob = await canvasToBlob(canvas, 'image/webp', quality);
      if (blob.type !== 'image/webp') {
        mimeType = 'image/jpeg';
        blob = await canvasToBlob(canvas, 'image/jpeg', quality);
      }
    } catch {
      mimeType = 'image/jpeg';
      blob = await canvasToBlob(canvas, 'image/jpeg', quality);
    }

    const dataUrl = await readBlobAsDataUrl(blob);
    return { blob, mimeType, width, height, dataUrl };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Creates a clean synthetic sample photo Blob for desktop reviewers without a camera.
 * Always visibly labelled "Sample photo (demo)".
 */
export async function createSampleDemoPhoto(
  category: CategoryKey
): Promise<CompressedPhotoResult> {
  const width = 640;
  const height = 360;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Subtle neutral street-frame schematic matching SamplePhotoFrame
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(36, 48, 128, 118);
  ctx.fillRect(204, 72, 108, 94);
  ctx.fillRect(352, 54, 152, 112);
  ctx.fillRect(536, 86, 72, 80);

  // Road plane
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 192, width, 168);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 4;
  ctx.setLineDash([28, 22]);
  ctx.beginPath();
  ctx.moveTo(0, 276);
  ctx.lineTo(width, 276);
  ctx.stroke();
  ctx.setLineDash([]);

  // Highlight marker circle
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(320, 266, 98, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Clear sample disclosure stamp
  ctx.fillStyle = 'rgba(7, 14, 23, 0.88)';
  ctx.fillRect(18, 18, 286, 52);
  ctx.fillStyle = '#4CC9F0';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('SAMPLE PHOTO (DEMO)', 30, 40);
  ctx.fillStyle = '#F1F5F9';
  ctx.font = '14px sans-serif';
  ctx.fillText(`Category: ${CATEGORIES[category].en}`, 30, 60);

  const mimeType = 'image/jpeg';
  const blob = await canvasToBlob(canvas, mimeType, 0.84);
  const dataUrl = await readBlobAsDataUrl(blob);
  return { blob, mimeType, width, height, dataUrl };
}

export function formatBytesKb(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
