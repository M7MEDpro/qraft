import { strToU8, zipSync } from 'fflate';
import type { QrStyleConfig } from '../types/qr';
import { renderQrSvg } from './qr-renderer';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sanitizeFilename(raw: string, fallback = 'qraft-qr'): string {
  const clean = raw
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return clean || fallback;
}

export async function svgToCanvas(
  svgString: string,
  targetWidth: number,
  svgWidth: number,
  svgHeight: number,
  backingColor?: string,
): Promise<HTMLCanvasElement> {
  const aspect = svgHeight / svgWidth;
  const targetHeight = Math.round(targetWidth * aspect);

  // Set explicit high-res pixel dimensions on the SVG root so browsers rasterize sharply
  const sizedSvg = svgString.replace(
    /<svg([^>]*)>/,
    (_, attrs: string) =>
      `<svg${attrs.replace(/\s+(width|height)="[^"]*"/g, '')} width="${targetWidth}" height="${targetHeight}">`,
  );

  const blob = new Blob([sizedSvg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to rasterize SVG'));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    if (backingColor) {
      ctx.fillStyle = backingColor;
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    } else {
      ctx.clearRect(0, 0, targetWidth, targetHeight);
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: 'image/png' | 'image/webp',
  quality = 0.96,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error(`Failed to encode ${mime}`));
      },
      mime,
      quality,
    );
  });
}

export function downloadSvg(svgString: string, baseName: string): void {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, `${sanitizeFilename(baseName)}.svg`);
}

export async function downloadPng(
  svgString: string,
  targetSize: number,
  svgWidth: number,
  svgHeight: number,
  baseName: string,
): Promise<void> {
  const canvas = await svgToCanvas(svgString, targetSize, svgWidth, svgHeight);
  const blob = await canvasToBlob(canvas, 'image/png');
  triggerDownload(blob, `${sanitizeFilename(baseName)}.png`);
}

export async function downloadWebp(
  svgString: string,
  targetSize: number,
  svgWidth: number,
  svgHeight: number,
  baseName: string,
): Promise<void> {
  const canvas = await svgToCanvas(svgString, targetSize, svgWidth, svgHeight);
  const blob = await canvasToBlob(canvas, 'image/webp', 0.95);
  triggerDownload(blob, `${sanitizeFilename(baseName)}.webp`);
}

export async function downloadPdf(
  svgString: string,
  targetSize: number,
  svgWidth: number,
  svgHeight: number,
  baseName: string,
): Promise<void> {
  const canvas = await svgToCanvas(svgString, Math.min(targetSize, 2048), svgWidth, svgHeight, '#FFFFFF');
  const dataUrl = canvas.toDataURL('image/png');
  const { jsPDF } = await import('jspdf');
  const aspect = svgHeight / svgWidth;
  const pageW = 140;
  const pageH = Math.round(pageW * aspect);
  const pdf = new jsPDF({
    orientation: pageH > pageW ? 'portrait' : 'landscape',
    unit: 'mm',
    format: [pageW + 20, pageH + 20],
  });
  pdf.addImage(dataUrl, 'PNG', 10, 10, pageW, pageH);
  pdf.save(`${sanitizeFilename(baseName)}.pdf`);
}

export async function copyPngToClipboard(
  svgString: string,
  targetSize: number,
  svgWidth: number,
  svgHeight: number,
): Promise<void> {
  const canvas = await svgToCanvas(svgString, Math.min(targetSize, 2048), svgWidth, svgHeight);
  const blob = await canvasToBlob(canvas, 'image/png');
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}

export async function copySvgToClipboard(svgString: string): Promise<void> {
  await navigator.clipboard.writeText(svgString);
}

export async function downloadBatchZip(
  items: { label: string; content: string }[],
  style: QrStyleConfig,
  format: 'png' | 'svg',
  onProgress?: (pct: number) => void,
): Promise<void> {
  const valid = items.filter((item) => item.content.trim());
  if (valid.length === 0) return;

  const files: Record<string, Uint8Array> = {};
  const usedNames = new Map<string, number>();

  for (let i = 0; i < valid.length; i++) {
    const item = valid[i];
    const rendered = renderQrSvg(item.content, style);
    if (!rendered.svg) continue;

    const base = sanitizeFilename(item.label || item.content, `qr-${i + 1}`);
    const count = usedNames.get(base) ?? 0;
    usedNames.set(base, count + 1);
    const uniqueBase = count === 0 ? base : `${base}-${count + 1}`;

    if (format === 'svg') {
      files[`${uniqueBase}.svg`] = strToU8(rendered.svg);
    } else {
      const canvas = await svgToCanvas(
        rendered.svg,
        style.exportSize,
        rendered.width,
        rendered.height,
      );
      const blob = await canvasToBlob(canvas, 'image/png');
      const buf = await blob.arrayBuffer();
      files[`${uniqueBase}.png`] = new Uint8Array(buf);
    }

    onProgress?.(Math.round(((i + 1) / valid.length) * 100));
  }

  const zipped = zipSync(files, { level: 6 });
  const zipBytes = new Uint8Array(zipped.byteLength);
  zipBytes.set(zipped);
  const blob = new Blob([zipBytes.buffer], { type: 'application/zip' });
  triggerDownload(blob, `qraft-batch-${format}.zip`);
}
