import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Clipboard,
  Code2,
  Download,
  ExternalLink,
  FileDown,
  History,
  ImageDown,
  Link2,
  Loader2,
  Paintbrush,
  QrCode,
  Smartphone,
  Trash2,
} from 'lucide-react';
import type {
  ExportResolution,
  LinkTreeData,
  QrHistoryEntry,
  QrStyleConfig,
} from '../types/qr';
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
  onOpenSiteEditor?: () => void;
  batchCount?: number;
  batchTotalCount?: number;
  activeBatchPosition?: number;
  onDownloadBatch?: (format: 'png' | 'svg') => Promise<void>;
  batchProgress?: number | null;
  onQuickFixEcc: () => void;
  onChangeExportSize: (size: ExportResolution) => void;
  onSaveHistory: () => void;
  history: QrHistoryEntry[];
  onRestoreHistory: (entry: QrHistoryEntry) => void;
  onClearHistory: () => void;
}

const RESOLUTIONS: ExportResolution[] = [512, 1024, 2048, 4096];

export function PreviewPanel({
  render,
  style,
  verification,
  verifying,
  exportBaseName,
  isLinkTree,
  linkTreeData,
  linkTreeUrl,
  onOpenSiteEditor,
  batchCount = 0,
  batchTotalCount = 0,
  activeBatchPosition = 1,
  onDownloadBatch,
  batchProgress = null,
  onQuickFixEcc,
  onChangeExportSize,
  onSaveHistory,
  history,
  onRestoreHistory,
  onClearHistory,
}: PreviewPanelProps) {
  const [previewTab, setPreviewTab] = useState<'qr' | 'page'>('qr');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyExport, setBusyExport] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [moreOpen]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 1800);
  };

  const runExport = async (fn: () => Promise<void> | void, toastMsg: string) => {
    if (!render.svg || busyExport) return;
    setBusyExport(true);
    setMoreOpen(false);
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
  const hasWarning = !verifying && verification && (!verification.verified || verification.lowContrast);
  const isBatchActive = batchCount > 0 && Boolean(onDownloadBatch);

  return (
    <aside className="space-y-3 lg:sticky lg:top-20">
      <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]">
        {/* Minimal Card Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
          {isLinkTree ? (
            <div className="flex items-center rounded-md border border-zinc-200 bg-zinc-100/80 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              <button
                type="button"
                onClick={() => setPreviewTab('qr')}
                className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  activeTab === 'qr'
                    ? 'bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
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
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Link Page
              </button>
            </div>
          ) : (
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {isBatchActive
                ? `Preview · #${activeBatchPosition} of ${batchTotalCount || batchCount}`
                : 'Preview'}
            </span>
          )}

          {/* Show only if there is an actual contrast/scan warning */}
          {hasWarning && (
            <div className="flex items-center gap-1.5 text-[11px]">
              <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                {verification.lowContrast ? 'Low contrast' : 'Hard to scan'}
              </span>
              {style.ecc !== 'H' && (
                <button
                  type="button"
                  onClick={onQuickFixEcc}
                  className="rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                >
                  Fix (ECC H)
                </button>
              )}
            </div>
          )}
        </div>

        {/* Preview Stage */}
        {activeTab === 'qr' ? (
          <div
            className={`relative flex min-h-[296px] items-center justify-center p-7 sm:p-8 ${
              style.bgTransparent
                ? 'checkerboard-bg'
                : 'bg-zinc-100/60 dark:bg-zinc-950/80'
            }`}
          >
            {render.error ? (
              <div className="max-w-xs rounded-lg border border-red-200 bg-red-50 p-4 text-center text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                <AlertTriangle className="mx-auto mb-1.5 h-5 w-5" />
                {render.error}
              </div>
            ) : (
              <div
                className="w-full max-w-[248px] [&>svg]:h-auto [&>svg]:w-full [&>svg]:drop-shadow-xs"
                dangerouslySetInnerHTML={{ __html: render.svg }}
              />
            )}
          </div>
        ) : (
          <div className="bg-zinc-100/60 p-4 dark:bg-zinc-950/80">
            <div className="mx-auto max-w-[320px] overflow-hidden rounded-2xl border border-zinc-300 shadow-sm dark:border-zinc-700">
              <div className="max-h-[400px] overflow-y-auto">
                <LinkTreeView data={linkTreeData} compact />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {onOpenSiteEditor && (
                <button
                  type="button"
                  onClick={onOpenSiteEditor}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <Paintbrush className="h-3.5 w-3.5" />
                  Edit Design
                </button>
              )}
              <a
                href={linkTreeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Live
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
                Copy Link
              </button>
            </div>
          </div>
        )}

        {/* Streamlined 4-Control Export Area */}
        <div className="space-y-2 border-t border-zinc-200 p-4 dark:border-zinc-800">
          <button
            type="button"
            disabled={!render.svg || busyExport || batchProgress !== null}
            onClick={() => {
              if (isBatchActive && onDownloadBatch) {
                runExport(
                  () => onDownloadBatch('png'),
                  `Downloaded ${batchCount} PNGs (.zip)`,
                );
              } else {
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
                );
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {batchProgress !== null ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Packaging ZIP ({batchProgress}%)...</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                <span>
                  {isBatchActive
                    ? `Download ${batchCount} ${style.bgTransparent ? 'Transparent ' : ''}PNG${batchCount === 1 ? '' : 's'} (.zip)`
                    : style.bgTransparent
                      ? 'Download Transparent PNG'
                      : 'Download PNG'}
                </span>
              </>
            )}
          </button>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              disabled={!render.svg || busyExport || batchProgress !== null}
              onClick={() => {
                if (isBatchActive && onDownloadBatch) {
                  runExport(
                    () => onDownloadBatch('svg'),
                    `Downloaded ${batchCount} SVGs (.zip)`,
                  );
                } else {
                  runExport(() => downloadSvg(render.svg, exportBaseName), 'Downloaded Vector SVG');
                }
              }}
              className="rounded-lg border border-zinc-200 bg-white py-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
            >
              {isBatchActive ? `${batchCount} SVG${batchCount === 1 ? '' : 's'}` : 'SVG'}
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
              className="flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white py-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
            >
              <Clipboard className="h-3.5 w-3.5" />
              Copy PNG
            </button>

            {/* More Export Popover */}
            <div ref={moreRef} className="relative">
              <button
                type="button"
                aria-expanded={moreOpen}
                disabled={!render.svg || busyExport}
                onClick={() => setMoreOpen((v) => !v)}
                className="flex w-full items-center justify-center gap-1 rounded-lg border border-zinc-200 bg-white py-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
              >
                <span>More</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 opacity-70 transition-transform ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreOpen && (
                <div className="absolute right-0 bottom-full z-30 mb-1.5 w-60 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-800 dark:bg-[#141416]">
                  <button
                    type="button"
                    onClick={() =>
                      runExport(
                        () => copySvgToClipboard(render.svg),
                        'SVG copied — paste into Figma',
                      )
                    }
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <Code2 className="h-3.5 w-3.5 text-zinc-500" />
                    Copy SVG (Figma / Illustrator)
                  </button>
                  <button
                    type="button"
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
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <FileDown className="h-3.5 w-3.5 text-zinc-500" />
                    Download PDF (Print)
                  </button>
                  <button
                    type="button"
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
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    <ImageDown className="h-3.5 w-3.5 text-zinc-500" />
                    Download WebP
                  </button>

                  <div className="mt-1.5 border-t border-zinc-200 px-2 pt-2 pb-1 dark:border-zinc-800">
                    <div className="mb-1.5 text-[10px] font-medium tracking-wide text-zinc-400 uppercase">
                      PNG Resolution
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {RESOLUTIONS.map((res) => (
                        <button
                          key={res}
                          type="button"
                          onClick={() => onChangeExportSize(res)}
                          className={`rounded-md py-1.5 font-mono text-xs font-medium transition-colors ${
                            style.exportSize === res
                              ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                          }`}
                        >
                          {res}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {feedback && (
            <div className="flex items-center justify-center gap-1.5 rounded-md bg-zinc-100 py-1.5 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              {feedback}
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Recent Exports */}
      {history.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]">
          <button
            type="button"
            onClick={() => setHistoryOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-2.5 text-xs text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <span className="inline-flex items-center gap-1.5 font-medium">
              <History className="h-3.5 w-3.5" />
              Recent exports ({history.length})
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${historyOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {historyOpen && (
            <div className="border-t border-zinc-200 p-2.5 dark:border-zinc-800">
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
              <div className="mt-2 border-t border-zinc-100 pt-2 text-right dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear history
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
