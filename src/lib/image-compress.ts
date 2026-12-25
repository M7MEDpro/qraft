import type { LogoAlphaMask } from '../types/qr';

export interface CompressedQrImage {
  dataUrl: string;
  bytes: number;
  mime: 'image/webp' | 'image/jpeg' | 'image/svg+xml';
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not load image file'));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: 'image/webp' | 'image/jpeg',
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to encode image'));
    };
    reader.onerror = () => reject(new Error('Failed to read compressed image'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Compresses an uploaded image client-side into an ultra-compact WebP (or JPEG fallback)
 * that fits directly inside a QR code URL with zero external storage.
 */
export async function compressImageForQr(
  file: File,
  opts: {
    maxWidth: number;
    maxHeight: number;
    cropSquare?: boolean;
    preserveAspect?: boolean;
    maxBytes: number;
  },
): Promise<CompressedQrImage> {
  // Lossless SVG passthrough so vector logos stay infinitely sharp at any zoom level
  if (file.type === 'image/svg+xml' && file.size <= opts.maxBytes) {
    const dataUrl = await blobToDataUrl(file);
    return { dataUrl, bytes: file.size, mime: 'image/svg+xml' };
  }

  const img = await loadImage(file);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  let baseW = opts.maxWidth;
  let baseH = opts.maxHeight;

  if (opts.preserveAspect) {
    const fitScale = Math.min(opts.maxWidth / srcW, opts.maxHeight / srcH, 1);
    baseW = Math.max(1, Math.round(srcW * fitScale));
    baseH = Math.max(1, Math.round(srcH * fitScale));
  } else {
    // Compute centered crop box matching target aspect ratio
    const targetRatio = opts.cropSquare ? 1 : opts.maxWidth / opts.maxHeight;
    const srcRatio = srcW / srcH;

    if (srcRatio > targetRatio) {
      sw = srcH * targetRatio;
      sx = (srcW - sw) / 2;
    } else if (srcRatio < targetRatio) {
      sh = srcW / targetRatio;
      sy = (srcH - sh) / 2;
    }
  }

  const qualities = [0.92, 0.84, 0.72, 0.58, 0.44];
  const scales = [1, 0.88, 0.74, 0.6];

  let bestBlob: Blob | null = null;
  let bestMime: 'image/webp' | 'image/jpeg' = 'image/webp';

  for (const scale of scales) {
    const w = Math.max(24, Math.round(baseW * scale));
    const h = Math.max(24, Math.round(baseH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);

    // Probe WebP support once
    let mime: 'image/webp' | 'image/jpeg' = 'image/webp';
    const probe = await canvasToBlob(canvas, 'image/webp', 0.5);
    if (!probe || probe.type !== 'image/webp') {
      mime = 'image/jpeg';
    }

    for (const q of qualities) {
      const blob = await canvasToBlob(canvas, mime, q);
      if (!blob) continue;
      if (!bestBlob || blob.size < bestBlob.size) {
        bestBlob = blob;
        bestMime = mime;
      }
      if (blob.size <= opts.maxBytes) {
        const dataUrl = await blobToDataUrl(blob);
        return { dataUrl, bytes: blob.size, mime };
      }
    }
  }

  if (!bestBlob) throw new Error('Image compression failed');
  const dataUrl = await blobToDataUrl(bestBlob);
  return { dataUrl, bytes: bestBlob.size, mime: bestMime };
}

/**
 * Extracts a compact alpha silhouette mask from an uploaded logo (PNG/SVG/WebP)
 * using the exact same aspect-fit geometry as SVG <image preserveAspectRatio="xMidYMid meet">.
 */
export function extractLogoAlphaMask(dataUrl: string, size = 64): Promise<LogoAlphaMask> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ size, bits: '', hasTransparency: false });
          return;
        }
        ctx.clearRect(0, 0, size, size);

        const iw = img.naturalWidth || img.width || size;
        const ih = img.naturalHeight || img.height || size;
        const scale = Math.min(size / iw, size / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (size - dw) / 2;
        const dy = (size - dh) / 2;

        ctx.drawImage(img, dx, dy, dw, dh);
        const data = ctx.getImageData(0, 0, size, size).data;

        const chars: string[] = new Array(size * size);
        let opaqueCount = 0;
        let transparentCount = 0;

        for (let i = 0; i < size * size; i++) {
          const alpha = data[i * 4 + 3];
          if (alpha > 20) {
            chars[i] = '1';
            opaqueCount++;
          } else {
            chars[i] = '0';
            transparentCount++;
          }
        }

        const hasTransparency =
          opaqueCount > 0 && transparentCount > size * size * 0.05;
        resolve({ size, bits: chars.join(''), hasTransparency });
      } catch {
        resolve({ size, bits: '', hasTransparency: false });
      }
    };
    img.onerror = () => resolve({ size, bits: '', hasTransparency: false });
    img.src = dataUrl;
  });
}
