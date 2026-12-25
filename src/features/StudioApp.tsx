import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import type { QrHistoryEntry, QrStyleConfig, StudioMode } from '../types/qr';
import { clearHistory, loadHistory, saveHistoryEntry } from '../lib/history';
import { decodeLinkTree } from '../lib/link-tree';
import { DEFAULT_QR_STYLE } from '../lib/presets';
import { downloadBatchZip } from '../lib/qr-export';
import { cardClass, primaryButton } from '../ui/controls';
import { Header } from '../ui/Header';
import { LinksWorkspace } from './links/LinksWorkspace';
import { useLinkPage } from './links/useLinkPage';
import { ContentForm } from './qr/ContentForm';
import { ContentTypeSelector } from './qr/ContentTypeSelector';
import { PreviewPanel } from './qr/PreviewPanel';
import { QrScannerModal } from './qr/QrScannerModal';
import { StyleControls } from './qr/StyleControls';
import { useQr } from './qr/useQr';
import { useStudio } from './qr/useStudio';

/** Edit links made before /links existed point at the home page. */
function readMode(): StudioMode {
  const { pathname, search } = window.location;
  return pathname.startsWith('/links') || /[?&]edit(Tree)?=/.test(search) ? 'linktree' : 'studio';
}

export function StudioApp() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [mode, setMode] = useState(readMode);
  const [style, setStyle] = useState<QrStyleConfig>(DEFAULT_QR_STYLE);
  const [history, setHistory] = useState<QrHistoryEntry[]>(loadHistory);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [batchProgress, setBatchProgress] = useState<number | null>(null);

  const page = useLinkPage();
  const studio = useStudio();
  const isLinks = mode === 'linktree';
  const payload = isLinks ? page.url : studio.payload;
  const name = isLinks ? page.data.name.trim() || 'link-page' : studio.name;
  const { render, verification, verifying } = useQr(payload, style);

  useEffect(() => {
    const onPop = () => setMode(readMode());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.title = isLinks ? 'Link page | Qraft' : 'Qraft: free QR codes and link pages';
  }, [isLinks]);

  const changeMode = useCallback((next: StudioMode) => {
    setMode(next);
    window.history.pushState({}, '', next === 'linktree' ? '/links' : '/');
    window.scrollTo(0, 0);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    setDark(next);
    try {
      localStorage.setItem('qraft-theme', next ? 'dark' : 'light');
    } catch {
      // Private mode: the choice lasts until the tab closes.
    }
  };

  const patchStyle = (patch: Partial<QrStyleConfig>) => setStyle((prev) => ({ ...prev, ...patch }));

  /** Opens whatever a code contains: a link page in the page editor, the rest as a QR code. */
  const loadText = (text: string) => {
    const encoded = text.match(/\/t#([A-Za-z0-9_.-]+)/)?.[1];
    const tree = encoded ? decodeLinkTree(encoded) : null;
    if (tree) {
      page.open(tree);
      page.setNotice({ text: 'Opened that link page', undo: true });
      changeMode('linktree');
      return;
    }
    studio.load(text);
    if (isLinks) changeMode('studio');
  };

  const downloadBatch = async (format: 'png' | 'svg') => {
    setBatchProgress(0);
    try {
      await downloadBatchZip(studio.batch.ready, style, format, setBatchProgress);
    } finally {
      setBatchProgress(null);
    }
  };

  const batch = !isLinks && studio.batch.active ? studio.batch : null;
  const controls = (
    <StyleControls
      style={style}
      onChange={patchStyle}
      onReset={() => setStyle(DEFAULT_QR_STYLE)}
      rawPayload={payload}
      version={render.version}
      moduleCount={render.moduleCount}
      byteLength={render.byteLength}
      versionAutoUpgraded={render.versionAutoUpgraded}
    />
  );
  const preview = (
    <PreviewPanel
      title={isLinks ? 'QR code for this page' : 'Your code'}
      render={render}
      style={style}
      verification={verification}
      verifying={verifying}
      exportBaseName={name}
      batchCount={batch?.ready.length ?? 0}
      batchTotalCount={batch?.items.length ?? 0}
      activeBatchPosition={(batch?.index ?? 0) + 1}
      onDownloadBatch={batch ? downloadBatch : undefined}
      batchProgress={batchProgress}
      onQuickFixEcc={() => patchStyle({ ecc: 'H' })}
      onChangeExportSize={(exportSize) => patchStyle({ exportSize })}
      onSaveHistory={() => payload && setHistory(saveHistoryEntry(isLinks ? 'linktree' : studio.type, name, payload, style))}
      history={history}
      onRestoreHistory={(entry) => {
        setStyle({ ...DEFAULT_QR_STYLE, ...entry.style, logoImage: entry.style.logoImage ?? '' });
        loadText(entry.payload);
      }}
      onClearHistory={() => {
        clearHistory();
        setHistory([]);
      }}
    />
  );

  return (
    <div className="min-h-dvh bg-[#F7F7F8] text-zinc-950 dark:bg-[#09090B] dark:text-zinc-50">
      <Header mode={mode} onModeChange={changeMode} dark={dark} onToggleTheme={toggleTheme} onOpenScanner={() => setScannerOpen(true)} />

      <main>
        {isLinks ? (
          <LinksWorkspace
            page={page}
            qr={
              <div className="space-y-4">
                {preview}
                {controls}
              </div>
            }
          />
        ) : (
          <div className="mx-auto grid max-w-[1080px] grid-cols-1 items-start gap-6 px-4 pt-6 pb-8 sm:px-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-4 lg:col-span-7">
              <section aria-label="Content" className={`${cardClass} p-4 sm:p-5`}>
                <ContentTypeSelector value={studio.type} onChange={studio.setType} />
                <div className="mt-4 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <ContentForm
                    type={studio.type}
                    content={studio.content}
                    onChange={studio.patch}
                    batchEnabled={studio.batch.active}
                    batchItems={studio.batch.items}
                    activeBatchIndex={studio.batch.index}
                    onToggleBatch={studio.toggleBatch}
                    onChangeBatchItems={studio.batch.setItems}
                    onSelectBatchIndex={studio.batch.setIndex}
                  />
                </div>
              </section>
              {controls}
            </div>
            <div id="qr-preview" className="min-w-0 scroll-mt-20 lg:sticky lg:top-20 lg:col-span-5">
              {preview}
            </div>

            {/* Phones: the code stays in view while the form is edited. */}
            <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-zinc-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden dark:border-zinc-800 dark:bg-[#111113]">
              <span
                aria-hidden="true"
                className={`h-14 w-14 shrink-0 overflow-hidden rounded-md [&>svg]:h-full [&>svg]:w-full ${style.bgTransparent ? 'checkerboard-bg' : 'bg-white'}`}
                dangerouslySetInnerHTML={{ __html: render.svg }}
              />
              <button
                type="button"
                className={`${primaryButton} flex-1`}
                onClick={() => document.getElementById('qr-preview')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Download className="h-4 w-4" />
                Preview and download
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="pb-28 text-center text-xs text-zinc-600 lg:pb-6 dark:text-zinc-400">
        Made by Mohamed Badawy
      </footer>

      <QrScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} onLoadIntoStudio={loadText} />
    </div>
  );
}
