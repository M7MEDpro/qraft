import jsQR from 'jsqr';
import { svgToCanvas } from './qr-export';
import { SITE_URL } from './link-tree';

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace(/^#/, '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ScanVerificationResult {
  verified: boolean;
  decoded: string | null;
  inverted: boolean;
  lowContrast: boolean;
  contrastRatio: number;
}

export async function verifyQrScannability(
  svgString: string,
  svgWidth: number,
  svgHeight: number,
  expectedPayload: string,
  fgColor: string,
  bgColor: string,
  bgTransparent: boolean,
  moduleCount = 40,
): Promise<ScanVerificationResult> {
  const fgLum = relativeLuminance(fgColor);
  const effectiveBg = bgTransparent ? (fgLum > 0.5 ? '#09090B' : '#FFFFFF') : bgColor;
  const bgLum = relativeLuminance(effectiveBg);
  const contrastRatio = computeContrastRatio(fgColor, effectiveBg);
  const inverted = fgLum > bgLum;
  const lowContrast = contrastRatio < 3.0;

  try {
    const verifyDim = Math.max(480, Math.min(960, (moduleCount + 8) * 6));
    const canvas = await svgToCanvas(svgString, verifyDim, svgWidth, svgHeight, effectiveBg);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return { verified: false, decoded: null, inverted, lowContrast, contrastRatio };
    }
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const result = jsQR(imageData.data, canvas.width, canvas.height, {
      inversionAttempts: 'attemptBoth',
    });
    const expected = expectedPayload.trim() ? expectedPayload : SITE_URL;
    const verified = Boolean(result && result.data === expected);
    return {
      verified,
      decoded: result?.data ?? null,
      inverted,
      lowContrast,
      contrastRatio,
    };
  } catch {
    return { verified: false, decoded: null, inverted, lowContrast, contrastRatio };
  }
}

export async function decodeQrFromImageFile(file: File | Blob): Promise<string | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not read image'));
      image.src = url;
    });

    const maxDim = 1200;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Composite on white first (handles transparent PNG QR uploads cleanly!)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const imageData = ctx.getImageData(0, 0, w, h);
    const decoded = jsQR(imageData.data, w, h, { inversionAttempts: 'attemptBoth' });
    if (decoded?.data) return decoded.data;

    // Fallback: try compositing on dark background (for light transparent PNGs)
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const darkData = ctx.getImageData(0, 0, w, h);
    const decodedDark = jsQR(darkData.data, w, h, { inversionAttempts: 'attemptBoth' });
    return decodedDark?.data ?? null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
