import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, ScanLine, Upload, X } from 'lucide-react';
import { decodeQrFromImageFile } from '../lib/qr-verify';
import { detectPayloadType } from '../lib/payloads';

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onLoadIntoStudio: (decodedText: string) => void;
}

export function QrScannerModal({ open, onClose, onLoadIntoStudio }: QrScannerModalProps) {
  const [decoded, setDecoded] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File | Blob) => {
    setLoading(true);
    setError(null);
    setDecoded(null);
    try {
      const result = await decodeQrFromImageFile(file);
      if (result) {
        setDecoded(result);
      } else {
        setError('No readable QR code detected in this image. Ensure good contrast and clear quiet zone.');
      }
    } catch {
      setError('Could not read image file.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) processFile(blob);
          break;
        }
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('paste', onPaste);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('paste', onPaste);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const detected = decoded ? detectPayloadType(decoded) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Scan and verify QR image"
        className="w-full max-w-md rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-[#111113]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            <ScanLine className="h-4 w-4" />
            Scan & Verify QR Image
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) processFile(f);
            }}
          />

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) processFile(f);
            }}
            onClick={() => fileRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-8 text-center transition-colors hover:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/50"
          >
            <Upload className="h-5 w-5 text-zinc-400" />
            <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
              {loading ? 'Decoding image...' : 'Drop a QR image, click to upload, or press Ctrl+V'}
            </div>
            <p className="text-[11px] text-zinc-500">
              Works with PNG, transparent PNG, JPG, and WebP — processed 100% locally.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          {decoded && detected && (
            <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between">
                <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  Decoded · {detected.label}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(decoded);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <pre className="max-h-36 overflow-auto break-all whitespace-pre-wrap rounded border border-zinc-200 bg-white p-2.5 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                {decoded}
              </pre>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onLoadIntoStudio(decoded);
                    onClose();
                  }}
                  className="flex-1 rounded-lg bg-zinc-950 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
                >
                  Load into Studio
                </button>
                {detected.isUrl && (
                  <a
                    href={decoded}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    Open
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
