import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  ContentState,
  LinkTreeData,
  QrContentType,
  QrHistoryEntry,
  QrStyleConfig,
  StudioMode,
} from './types/qr';
import {
  buildQrPayload,
  DEFAULT_CONTENT_STATE,
  getPayloadSummaryLabel,
} from './lib/payloads';
import { buildLinkTreeUrl, decodeLinkTree, DEFAULT_LINK_TREE } from './lib/link-tree';
import { DEFAULT_QR_STYLE } from './lib/presets';
import { renderQrSvg } from './lib/qr-renderer';
import { verifyQrScannability, type ScanVerificationResult } from './lib/qr-verify';
import { clearHistory, loadHistory, saveHistoryEntry } from './lib/history';
import { Header } from './components/Header';
import { ContentTypeSelector } from './components/ContentTypeSelector';
import { ContentForm } from './components/ContentForm';
import { StyleControls } from './components/StyleControls';
import { PreviewPanel } from './components/PreviewPanel';
import { LinkTreeBuilder } from './components/LinkTreeBuilder';
import { LinkTreePage } from './components/LinkTreePage';
import { BatchGenerator } from './components/BatchGenerator';
import { QrScannerModal } from './components/QrScannerModal';

export function App() {
  // Dedicated standalone Link Tree viewer route: /t#<compressed>
  if (typeof window !== 'undefined' && window.location.pathname === '/t') {
    return <LinkTreePage />;
  }

  return <StudioApp />;
}

function StudioApp() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [mode, setMode] = useState<StudioMode>('studio');
  const [contentType, setContentType] = useState<QrContentType>('url');
  const [content, setContent] = useState<ContentState>(DEFAULT_CONTENT_STATE);
  const [linkTreeData, setLinkTreeData] = useState<LinkTreeData>(DEFAULT_LINK_TREE);
  const [style, setStyle] = useState<QrStyleConfig>(DEFAULT_QR_STYLE);
  const [history, setHistory] = useState<QrHistoryEntry[]>(() => loadHistory());
  const [scannerOpen, setScannerOpen] = useState(false);

  // Support "Edit a copy" link from /t -> /?editTree=<encoded>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const editTree = params.get('editTree');
    if (editTree) {
      const decoded = decodeLinkTree(editTree);
      if (decoded) {
        setLinkTreeData(decoded);
        setMode('linktree');
        setContentType('linktree');
      }
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('qraft-theme', next ? 'dark' : 'light');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleModeChange = (nextMode: StudioMode) => {
    setMode(nextMode);
    if (nextMode === 'linktree') {
      setContentType('linktree');
    } else if (nextMode === 'studio' && contentType === 'linktree') {
      setContentType('url');
    }
  };

  const handleContentTypeChange = (nextType: QrContentType) => {
    setContentType(nextType);
    if (nextType === 'linktree') {
      setMode('linktree');
    } else if (mode === 'linktree') {
      setMode('studio');
    }
  };

  const handleContentPatch = <K extends keyof ContentState>(
    key: K,
    patch: Partial<ContentState[K]>,
  ) => {
    setContent((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const handleStylePatch = (patch: Partial<QrStyleConfig>) => {
    setStyle((prev) => ({ ...prev, ...patch }));
  };

  const linkTreeUrl = useMemo(() => buildLinkTreeUrl(linkTreeData), [linkTreeData]);

  const activeContentType: QrContentType = mode === 'linktree' ? 'linktree' : contentType;

  const rawPayload = useMemo(
    () => buildQrPayload(activeContentType, content, linkTreeUrl),
    [activeContentType, content, linkTreeUrl],
  );

  const render = useMemo(() => renderQrSvg(rawPayload, style), [rawPayload, style]);

  // Real-time debounced scan verification via jsQR
  const [verification, setVerification] = useState<ScanVerificationResult | null>(null);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (!render.svg) {
      setVerification(null);
      return;
    }
    let cancelled = false;
    setVerifying(true);
    const timer = setTimeout(async () => {
      const res = await verifyQrScannability(
        render.svg,
        render.width,
        render.height,
        rawPayload,
        style.fgColor,
        style.bgColor,
        style.bgTransparent,
      );
      if (!cancelled) {
        setVerification(res);
        setVerifying(false);
      }
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [render.svg, render.width, render.height, rawPayload, style.fgColor, style.bgColor, style.bgTransparent]);

  const exportBaseName = useMemo(
    () => getPayloadSummaryLabel(activeContentType, content, linkTreeData.name),
    [activeContentType, content, linkTreeData.name],
  );

  const handleSaveHistory = useCallback(() => {
    const next = saveHistoryEntry(
      activeContentType,
      exportBaseName,
      rawPayload || 'https://qraft.vercel.app',
      style,
    );
    setHistory(next);
  }, [activeContentType, exportBaseName, rawPayload, style]);

  const handleRestoreHistory = (entry: QrHistoryEntry) => {
    setStyle({
      ...DEFAULT_QR_STYLE,
      ...entry.style,
      logoImage: entry.style.logoImage ?? '',
    });
    if (entry.type === 'linktree') {
      const hashIdx = entry.payload.indexOf('#');
      if (hashIdx !== -1) {
        const parsed = decodeLinkTree(entry.payload.slice(hashIdx + 1));
        if (parsed) setLinkTreeData(parsed);
      }
      setMode('linktree');
      setContentType('linktree');
    } else if (/^https?:\/\//i.test(entry.payload)) {
      setMode('studio');
      setContentType('url');
      handleContentPatch('url', { url: entry.payload });
    } else {
      setMode('studio');
      setContentType('text');
      handleContentPatch('text', { text: entry.payload });
    }
  };

  const handleLoadDecoded = (decodedText: string) => {
    const treeMatch = decodedText.match(/\/t#([A-Za-z0-9_-]+)/);
    if (treeMatch) {
      const parsed = decodeLinkTree(treeMatch[1]);
      if (parsed) {
        setLinkTreeData(parsed);
        setMode('linktree');
        setContentType('linktree');
        return;
      }
    }
    setMode('studio');
    if (/^https?:\/\//i.test(decodedText)) {
      setContentType('url');
      handleContentPatch('url', { url: decodedText });
    } else {
      setContentType('text');
      handleContentPatch('text', { text: decodedText });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-zinc-950 dark:bg-[#09090B] dark:text-zinc-50">
      <Header
        mode={mode}
        onModeChange={handleModeChange}
        dark={dark}
        onToggleTheme={toggleTheme}
        onOpenScanner={() => setScannerOpen(true)}
      />

      <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6">
        {mode === 'batch' ? (
          <BatchGenerator style={style} />
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left Column: Content + Customization */}
            <div className="space-y-5 lg:col-span-7">
              {/* Content Card */}
              <section className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-[#111113]">
                {mode === 'studio' && (
                  <div className="mb-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        Content Type
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        100% free · client-side · no tracking
                      </span>
                    </div>
                    <ContentTypeSelector
                      value={contentType}
                      onChange={handleContentTypeChange}
                    />
                  </div>
                )}

                {mode === 'linktree' ? (
                  <LinkTreeBuilder
                    data={linkTreeData}
                    onChange={setLinkTreeData}
                    generatedUrl={linkTreeUrl}
                  />
                ) : (
                  <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
                    <ContentForm
                      type={contentType}
                      content={content}
                      onChange={handleContentPatch}
                    />
                  </div>
                )}
              </section>

              {/* Style & Technical Controls */}
              <StyleControls
                style={style}
                onChange={handleStylePatch}
                onReset={() => setStyle(DEFAULT_QR_STYLE)}
                rawPayload={rawPayload}
                version={render.version}
                moduleCount={render.moduleCount}
                byteLength={render.byteLength}
                versionAutoUpgraded={render.versionAutoUpgraded}
              />
            </div>

            {/* Right Column: Sticky Preview & Export */}
            <div className="lg:col-span-5">
              <PreviewPanel
                render={render}
                style={style}
                verification={verification}
                verifying={verifying}
                exportBaseName={exportBaseName}
                isLinkTree={mode === 'linktree'}
                linkTreeData={linkTreeData}
                linkTreeUrl={linkTreeUrl}
                onQuickFixEcc={() => handleStylePatch({ ecc: 'H' })}
                onSaveHistory={handleSaveHistory}
                history={history}
                onRestoreHistory={handleRestoreHistory}
                onClearHistory={() => {
                  clearHistory();
                  setHistory([]);
                }}
              />
            </div>
          </div>
        )}
      </main>

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onLoadIntoStudio={handleLoadDecoded}
      />
    </div>
  );
}

export default App;
