import { useMemo, useRef, useState } from 'react';
import { zipSync, strToU8 } from 'fflate';
import { Download, FileSpreadsheet, Loader2 } from 'lucide-react';
import type { QrStyleConfig } from '../types/qr';
import { renderQrSvg } from '../lib/qr-renderer';
import { canvasToBlob, sanitizeFilename, svgToCanvas } from '../lib/qr-export';

interface BatchGeneratorProps {
  style: QrStyleConfig;
}

interface BatchItem {
  label: string;
  content: string;
}

function parseBatchLines(raw: string): BatchItem[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, idx) => {
      // Support "label,content" if there's a comma before a URL or content
      const commaIdx = line.indexOf(',');
      if (commaIdx > 0 && commaIdx < line.length - 1) {
        const left = line.slice(0, commaIdx).trim().replace(/^"|"$/g, '');
        const right = line.slice(commaIdx + 1).trim().replace(/^"|"$/g, '');
        // Skip header row like "label,url"
        if (idx === 0 && /^(label|name|title)$/i.test(left) && /^(url|content|data|link)$/i.test(right)) {
          return null;
        }
        return { label: left || `qr-${idx + 1}`, content: right };
      }
      return { label: `qr-${idx + 1}`, content: line };
    })
    .filter((item): item is BatchItem => Boolean(item && item.content));
}

export function BatchGenerator({ style }: BatchGeneratorProps) {
  const [rawInput, setRawInput] = useState(
    'table-01,https://example.com/menu?table=1\ntable-02,https://example.com/menu?table=2\ntable-03,https://example.com/menu?table=3',
  );
  const [format, setFormat] = useState<'png' | 'svg'>('png');
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const items = useMemo(() => parseBatchLines(rawInput), [rawInput]);

  const samplePreviews = useMemo(
    () =>
      items.slice(0, 4).map((item) => ({
        ...item,
        render: renderQrSvg(item.content, style),
      })),
    [items, style],
  );

  const handleCsvUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawInput(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadZip = async () => {
    if (items.length === 0 || generating) return;
    setGenerating(true);
    setProgress(0);

    try {
      const files: Record<string, Uint8Array> = {};
      const usedNames = new Map<string, number>();

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const rendered = renderQrSvg(item.content, style);
        if (!rendered.svg) continue;

        const base = sanitizeFilename(item.label, `qr-${i + 1}`);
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

        setProgress(Math.round(((i + 1) / items.length) * 100));
      }

      const zipped = zipSync(files, { level: 6 });
      const zipBytes = new Uint8Array(zipped.byteLength);
      zipBytes.set(zipped);
      const blob = new Blob([zipBytes.buffer], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qraft-batch-${format}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1000px] space-y-5">
      <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111113]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Batch QR Generator
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Generate dozens of styled QR codes at once using your current QR Studio colors, logo, transparency, and frame settings.
            </p>
          </div>

          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt"
              className="hidden"
              onChange={(e) => handleCsvUpload(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Import CSV / TXT
            </button>
          </div>
        </div>

        <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
          One entry per line — either raw URL/text or <span className="font-mono">filename,content</span>
        </label>
        <textarea
          rows={7}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="ticket-01,https://example.com/t/1&#10;ticket-02,https://example.com/t/2"
          className="w-full rounded-lg border border-zinc-200 bg-white p-3 font-mono text-xs text-zinc-900 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Format:</span>
            <div className="flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              {(['png', 'svg'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`rounded-md px-3 py-1 text-xs font-medium uppercase transition-colors ${
                    format === fmt
                      ? 'bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs text-zinc-500">
              {items.length} {items.length === 1 ? 'item' : 'items'}
              {format === 'png' ? ` · ${style.exportSize}px` : ' · Vector'}
              {style.bgTransparent ? ' · Transparent' : ''}
            </span>
          </div>

          <button
            type="button"
            disabled={items.length === 0 || generating}
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {generating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Packaging ZIP ({progress}%)
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                Download {items.length} QR{items.length === 1 ? '' : 's'} (.zip)
              </>
            )}
          </button>
        </div>
      </div>

      {/* Preview Grid */}
      {samplePreviews.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#111113]">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Style Preview (First {samplePreviews.length} of {items.length})
            </span>
            <span className="text-[11px] text-zinc-500">
              Adjust colors, transparency, or logo in QR Studio tab
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {samplePreviews.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
              >
                <div
                  className={`flex aspect-square items-center justify-center p-4 ${
                    style.bgTransparent ? 'checkerboard-bg' : 'bg-zinc-50 dark:bg-zinc-950'
                  }`}
                >
                  <div
                    className="w-full [&>svg]:h-auto [&>svg]:w-full"
                    dangerouslySetInnerHTML={{ __html: item.render.svg }}
                  />
                </div>
                <div className="border-t border-zinc-200 px-2.5 py-2 dark:border-zinc-800">
                  <div className="truncate font-mono text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                    {sanitizeFilename(item.label)}.{format}
                  </div>
                  <div className="truncate text-[10px] text-zinc-500">{item.content}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
