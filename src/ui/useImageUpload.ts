import { useState } from 'react';
import { compressImageForQr } from '../lib/image-compress';

export const IMAGE_LIMITS = {
  avatar: { maxWidth: 512, maxHeight: 512, preserveAspect: true, maxBytes: 60_000 },
  cover: { maxWidth: 1280, maxHeight: 520, preserveAspect: true, maxBytes: 90_000 },
  background: { maxWidth: 1080, maxHeight: 1920, preserveAspect: true, maxBytes: 120_000 },
  icon: { maxWidth: 256, maxHeight: 256, preserveAspect: true, maxBytes: 24_000 },
};

export function useImageUpload(kind: keyof typeof IMAGE_LIMITS, onDone: (dataUrl: string) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onDone((await compressImageForQr(file, IMAGE_LIMITS[kind])).dataUrl);
    } catch {
      setError('That image could not be read. Try a JPG or PNG.');
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, upload };
}
