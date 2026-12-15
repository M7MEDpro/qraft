import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clipboard,
  Code2,
  Download,
  ExternalLink,
  History,
  Link2,
  QrCode,
  Smartphone,
  Trash2,
} from 'lucide-react';
import type { LinkTreeData, QrHistoryEntry, QrStyleConfig } from '../types/qr';
import type { QrRenderResult } from '../lib/qr-renderer';
import type { ScanVerificationResult } from '../lib/qr-verify';
import {
  copyPngToClipboard,
  copySvgToClipboard,
  downloadPdf,
  downloadPng,
  downloadSvg,
  downloadWebp,
} from '../lib/qr-export';
import { LinkTreeView } from './LinkTreeView';

interface PreviewPanelProps {
  render: QrRenderResult;
  style: QrStyleConfig;
  verification: ScanVerificationResult | null;
  verifying: boolean;
  exportBaseName: string;
  isLinkTree: boolean;
  linkTreeData: LinkTreeData;
  linkTreeUrl: string;
  onQuickFixEcc: () => void;
  onSaveHistory: () => void;
  history: QrHistoryEntry[];
  onRestoreHistory: (entry: QrHistoryEntry) => void;
  onClearHistory: () => void;
}

export function PreviewPanel({
  render,
  style,
  verification,
  verifying,
  exportBaseName,
  isLinkTree,
  linkTreeData,
  linkTreeUrl,
  onQuickFixEcc,
  onSaveHistory,
  history,
  onRestoreHistory,
  onClearHistory,
}: PreviewPanelProps) {
  const [previewTab, setPreviewTab] = useState<'qr' | 'page'>('qr');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyExport, setBusyExport] = useState(false);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 1800);
  };

  const runExport = async (fn: () => Promise<void> | void, toastMsg: string) => {
    if (!render.svg || busyExport) return;
    setBusyExport(true);
    try {
      await fn();
      onSaveHistory();
      showToast(toastMsg);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setBusyExport(false);
    }
  };

  const activeTab = isLinkTree ? previewTab : 'qr';

  return (
    <aside className="space-y-4 lg:sticky lg:top-20">
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]">
        {/* Top bar inside preview card */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
          {isLinkTree ? (
            <div className="flex items-center rounded-md border border-zinc-200 bg-zinc-100/80 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              <button
                type="button"
                onClick={() => setPreviewTab('qr')}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTab === 'qr'
                    ? 'bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                }`}
              >
                <QrCode className="h-3.5 w-3.5" />
                QR Code
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('page')}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTab === 'page'
                    ? 'bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Link Page
              </button>
            </div>
          ) : (
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Live Preview
            </span>
          )}

          <div className="flex items-center gap-2 font-mono text-[11px] text-zinc-500">
            {style.bgTransparent && (
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                ALPHA PNG
              </span>
            )}
            <span>
              v{render.version || '-'} · {render.moduleCount}×{render.moduleCount} · ECC {style.ecc}
            </span>
          </div>
        </div>

        {/* Preview Stage */}
        {activeTab === 'qr' ? (
          <div
            className={`relative flex min-h-[300px] items-center justify-center p-6 sm:p-8 ${
              style.bgTransparent
                ? 'checkerboard-bg'
                : 'bg-zinc-100/70 dark:bg-zinc-950/80'
            }`}
          >
            {render.error ? (
              <div className="max-w-xs rounded-lg border border-red-200 bg-red-50 p-4 text-center text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                <AlertTriangle className="mx-auto mb-1.5 h-5 w-5" />
                {render.error}
              </div>
            ) : (
              <div
                className="w-full max-w-[270px] transition-all [&>svg]:h-auto [&>svg]:w-full [&>svg]:drop-shadow-xs"
                dangerouslySetInnerHTML={{ __html: render.svg }}
              />
            )}
          </div>
        ) : (
          <div className="bg-zinc-100/70 p-4 dark:bg-zinc-950/80">
            <div className="mx-auto max-w-[340px] overflow-hidden rounded-2xl border border-zinc-300 shadow-sm dark:border-zinc-700">
              <div className="max-h-[420px] overflow-y-auto">
                <LinkTreeView data={linkTreeData} compact />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-center gap-2">
              <a
                href={linkTreeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Live Page
              </a>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(linkTreeUrl);
                  showToast('Tree URL copied');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Link2 className="h-3.5 w-3.5" />
                Copy Tree URL
              </button>
            </div>
          </div>
        )}

        {/* Scannability Health Strip */}
        <div className="border-t border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
          {verifying ? (
            <div className="text-[11px] text-zinc-500">Verifying scannability...</div>
          ) : verification?.verified && !verification.lowContrast ? (
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified scannable
              </span>
              <span className="font-mono text-zinc-500">
                {style.bgTransparent
                  ? 'Transparent PNG ready'
                  : `Contrast ${verification.contrastRatio.toFixed(1)}:1`}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                {verification?.lowContrast
                  ? `Low contrast (${verification.contrastRatio.toFixed(1)}:1) — darken foreground`
                  : 'Scan test failed — try smaller logo or ECC H'}
              </span>
              {style.ecc !== 'H' && (
                <button
                  type="button"
                  onClick={onQuickFixEcc}
                  className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                >
                  Set ECC H
                </button>
              )}
            </div>
          )}
        </div>

        {/* Export Controls */}
        <div className="space-y-2.5 border-t border-zinc-200 p-4 dark:border-zinc-800">
          <button
            type="button"
            disabled={!render.svg || busyExport}
            onClick={() =>
              runExport(
                () =>
                  downloadPng(
                    render.svg,
                    style.exportSize,
                    render.width,
                    render.height,
                    exportBaseName,
                  ),
                style.bgTransparent
                  ? `Downloaded ${style.exportSize}px Transparent PNG`
                  : `Downloaded ${style.exportSize}px PNG`,
              )
            }
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Download className="h-4 w-4" />
            <span>
              Download PNG{style.bgTransparent ? ' (Transparent)' : ''} · {style.exportSize}px
            </span>
          </button>

          <div className="grid grid-cols-5 gap-1.5">
            <button
              type="button"
              disabled={!render.svg || busyExport}
              onClick={() =>
                runExport(() => downloadSvg(render.svg, exportBaseName), 'Downloaded Vector SVG')
              }
              className="rounded-lg border border-zinc-200 bg-white py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
            >
              SVG
            </button>
            <button
              type="button"
              disabled={!render.svg || busyExport}
              onClick={() =>
                runExport(
                  () =>
                    downloadWebp(
                      render.svg,
                      style.exportSize,
                      render.width,
                      render.height,
                      exportBaseName,
                    ),
                  'Downloaded WebP',
                )
              }
              className="rounded-lg border border-zinc-200 bg-white py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
            >
              WebP
            </button>
            <button
              type="button"
              disabled={!render.svg || busyExport}
              onClick={() =>
                runExport(
                  () =>
                    downloadPdf(
                      render.svg,
                      style.exportSize,
                      render.width,
                      render.height,
                      exportBaseName,
                    ),
                  'Downloaded Print PDF',
                )
              }
              className="rounded-lg border border-zinc-200 bg-white py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
            >
              PDF
            </button>
            <button
              type="button"
              disabled={!render.svg || busyExport}
              onClick={() =>
                runExport(
                  () =>
                    copyPngToClipboard(
                      render.svg,
                      style.exportSize,
                      render.width,
                      render.height,
                    ),
                  'PNG copied to clipboard',
                )
              }
              title="Copy PNG image to clipboard"
              className="flex items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-white py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
            >
              <Clipboard className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">PNG</span>
            </button>
            <button
              type="button"
              disabled={!render.svg || busyExport}
              onClick={() =>
                runExport(() => copySvgToClipboard(render.svg), 'SVG copied — paste into Figma!')
              }
              title="Copy SVG code (paste directly into Figma or Illustrator)"
              className="flex items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-white py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">SVG</span>
            </button>
          </div>

          {feedback && (
            <div className="flex items-center justify-center gap-1.5 rounded-md bg-zinc-100 py-1.5 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {feedback}
            </div>
          )}
        </div>
      </div>

      {/* Local History */}
      {history.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#111113]">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <History className="h-3.5 w-3.5" />
              Recent Exports
            </span>
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-red-600 dark:hover:text-red-400"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          </div>
          <div className="space-y-1">
            {history.slice(0, 5).map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onRestoreHistory(entry)}
                className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800/70"
              >
                <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                  {entry.label}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-zinc-400 uppercase">
                  {entry.type}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
