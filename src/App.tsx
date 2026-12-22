import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  BatchLinkItem,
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
import {
  buildDeployedLiveUrl,
  deployLinkTree,
  fetchDeployedLinkTree,
  loadSavedDeployments,
  saveDeploymentToLocal,
  updateDeployedLinkTree,
  type DeployedLinkTree,
  type SavedDeployment,
} from './lib/supabase-trees';
import { DEFAULT_QR_STYLE } from './lib/presets';
import { renderQrSvg } from './lib/qr-renderer';
import { downloadBatchZip } from './lib/qr-export';
import { verifyQrScannability, type ScanVerificationResult } from './lib/qr-verify';
import { clearHistory, loadHistory, saveHistoryEntry } from './lib/history';
import { Header } from './components/Header';
import { ContentTypeSelector } from './components/ContentTypeSelector';
import { ContentForm } from './components/ContentForm';
import { StyleControls } from './components/StyleControls';
import { PreviewPanel } from './components/PreviewPanel';
import { LinkTreeBuilder } from './components/LinkTreeBuilder';
import { LinkTreePage } from './components/LinkTreePage';
import { LinkTreeSiteEditor } from './components/LinkTreeSiteEditor';
import { QrScannerModal } from './components/QrScannerModal';

export function App() {
  if (typeof window !== 'undefined') {
    // Deployed persistent Link Tree route: /p/<id>
    const deployedMatch = window.location.pathname.match(/^\/p\/([^/]+)\/?$/);
    if (deployedMatch) {
      return <LinkTreePage deployedId={decodeURIComponent(deployedMatch[1])} />;
    }
    // Zero-backend compressed Link Tree viewer route: /t#<compressed>
    if (window.location.pathname === '/t') {
      return <LinkTreePage />;
    }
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
  const [siteEditorOpen, setSiteEditorOpen] = useState(false);

  // Deployed Link Tree state (Supabase free persistent hosting)
  const [deployed, setDeployed] = useState<DeployedLinkTree | null>(null);
  const [deploying, setDeploying] = useState(false);
  const [deployError, setDeployError] = useState<string | null>(null);
  const [deployedSnapshot, setDeployedSnapshot] = useState<string | null>(null);
  const [savedDeployments, setSavedDeployments] = useState<SavedDeployment[]>(() =>
    loadSavedDeployments(),
  );

  // Inline Batch state inside Link or Website (starts with 2 slots when toggled ON)
  const [batchEnabled, setBatchEnabled] = useState(false);
  const [batchItems, setBatchItems] = useState<BatchLinkItem[]>([
    { id: 'b-1', url: DEFAULT_CONTENT_STATE.url.url, label: '' },
    { id: 'b-2', url: '', label: '' },
  ]);
  const [activeBatchIndex, setActiveBatchIndex] = useState(0);
  const [batchProgress, setBatchProgress] = useState<number | null>(null);

  // Support both "Edit a copy" (/?editTree=<encoded>) and real deployed Edit Link (/?edit=<id>&key=<secret>)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const editId = params.get('edit')?.trim();
    const editKey = params.get('key')?.trim();

    if (editId && editKey) {
      setMode('linktree');
      setContentType('linktree');
      setDeploying(true);
      fetchDeployedLinkTree(editId)
        .then((remote) => {
          if (remote) {
            setLinkTreeData(remote);
            setDeployed({ id: editId, editToken: editKey, updatedAt: '' });
            setDeployedSnapshot(JSON.stringify(remote));
            setDeployError(null);
          } else {
            setDeployError('Could not load this deployed Link Tree.');
          }
        })
        .catch(() => {
          setDeployError('Failed to fetch deployed Link Tree.');
        })
        .finally(() => {
          setDeploying(false);
        });
      return;
    }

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

  const handleToggleBatch = (enabled: boolean) => {
    if (enabled) {
      setBatchItems((prev) => {
        const hasAny = prev.some((i) => i.url.trim());
        if (hasAny && prev.length >= 2) {
          return prev.map((item, idx) =>
            idx === 0 && !item.url.trim() ? { ...item, url: content.url.url } : item,
          );
        }
        return [
          { id: `b-${Date.now()}-1`, url: content.url.url, label: '' },
          { id: `b-${Date.now()}-2`, url: '', label: '' },
        ];
      });
      setActiveBatchIndex(0);
      setBatchEnabled(true);
    } else {
      const firstFilled = batchItems.find((i) => i.url.trim());
      if (firstFilled) {
        handleContentPatch('url', { url: firstFilled.url });
      }
      setBatchEnabled(false);
    }
  };

  const handleDeploy = async (customSlug?: string) => {
    setDeploying(true);
    setDeployError(null);
    try {
      const res = await deployLinkTree(linkTreeData, customSlug);
      setDeployed(res);
      setDeployedSnapshot(JSON.stringify(linkTreeData));
      setSavedDeployments(saveDeploymentToLocal(res, linkTreeData.name));
      window.history.replaceState(
        {},
        '',
        `/?edit=${encodeURIComponent(res.id)}&key=${encodeURIComponent(res.editToken)}`,
      );
    } catch (err) {
      setDeployError(err instanceof Error ? err.message : 'Failed to deploy Link Tree');
    } finally {
      setDeploying(false);
    }
  };

  const handleUpdateDeployed = async () => {
    if (!deployed) return;
    setDeploying(true);
    setDeployError(null);
    try {
      const res = await updateDeployedLinkTree(deployed.id, deployed.editToken, linkTreeData);
      const updated: DeployedLinkTree = { ...deployed, updatedAt: res.updatedAt };
      setDeployed(updated);
      setDeployedSnapshot(JSON.stringify(linkTreeData));
      setSavedDeployments(saveDeploymentToLocal(updated, linkTreeData.name));
    } catch (err) {
      setDeployError(err instanceof Error ? err.message : 'Failed to update deployed Link Tree');
    } finally {
      setDeploying(false);
    }
  };

  const handleDetachDeployed = () => {
    setDeployed(null);
    setDeployedSnapshot(null);
    setDeployError(null);
    window.history.replaceState({}, '', '/');
  };

  const handleLoadSavedDeployment = async (dep: SavedDeployment) => {
    setDeploying(true);
    setDeployError(null);
    try {
      const remote = await fetchDeployedLinkTree(dep.id);
      if (!remote) {
        setDeployError('Could not load that deployed page.');
        return;
      }
      setLinkTreeData(remote);
      setDeployed({ id: dep.id, editToken: dep.editToken, updatedAt: dep.updatedAt });
      setDeployedSnapshot(JSON.stringify(remote));
      window.history.replaceState(
        {},
        '',
        `/?edit=${encodeURIComponent(dep.id)}&key=${encodeURIComponent(dep.editToken)}`,
      );
    } catch {
      setDeployError('Failed to fetch deployed page.');
    } finally {
      setDeploying(false);
    }
  };

  const dirtySinceDeploy = useMemo(() => {
    if (!deployed || deployedSnapshot === null) return false;
    return JSON.stringify(linkTreeData) !== deployedSnapshot;
  }, [deployed, deployedSnapshot, linkTreeData]);

  // Use short permanent /p/<id> URL in QR when deployed; otherwise compact /t#... URL
  const linkTreeUrl = useMemo(
    () => (deployed ? buildDeployedLiveUrl(deployed.id) : buildLinkTreeUrl(linkTreeData)),
    [deployed, linkTreeData],
  );

  const activeContentType: QrContentType = mode === 'linktree' ? 'linktree' : contentType;
  const isInlineBatch = mode === 'studio' && contentType === 'url' && batchEnabled;

  const filledBatchItems = useMemo(
    () => batchItems.filter((i) => i.url.trim()),
    [batchItems],
  );

  const rawPayload = useMemo(() => {
    if (isInlineBatch) {
      const activeItem = batchItems[activeBatchIndex] ?? filledBatchItems[0];
      const raw = activeItem?.url.trim() ?? '';
      if (!raw) return '';
      return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(raw) ? raw : `https://${raw}`;
    }
    return buildQrPayload(activeContentType, content, linkTreeUrl);
  }, [isInlineBatch, batchItems, activeBatchIndex, filledBatchItems, activeContentType, content, linkTreeUrl]);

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
        render.moduleCount,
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
  }, [render.svg, render.width, render.height, render.moduleCount, rawPayload, style.fgColor, style.bgColor, style.bgTransparent]);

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

  const handleDownloadBatch = async (format: 'png' | 'svg') => {
    const valid = batchItems
      .filter((i) => i.url.trim())
      .map((i, idx) => ({
        label: i.label.trim() || `qr-${idx + 1}`,
        content: /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(i.url.trim())
          ? i.url.trim()
          : `https://${i.url.trim()}`,
      }));
    if (valid.length === 0) return;
    setBatchProgress(0);
    try {
      await downloadBatchZip(valid, style, format, setBatchProgress);
    } finally {
      setBatchProgress(null);
    }
  };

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
      setBatchEnabled(false);
      handleContentPatch('url', { url: entry.payload });
    } else {
      setMode('studio');
      setContentType('text');
      handleContentPatch('text', { text: entry.payload });
    }
  };

  const handleLoadDecoded = (decodedText: string) => {
    const treeMatch = decodedText.match(/\/t#([A-Za-z0-9_.-]+)/);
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
      setBatchEnabled(false);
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

      <main className="mx-auto max-w-[1080px] px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Column: Content + Customization */}
          <div className="space-y-4 lg:col-span-7">
            {/* Content Card */}
            <section className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-[#111113]">
              {mode === 'studio' && (
                <div className="mb-4">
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
                  onOpenSiteEditor={() => setSiteEditorOpen(true)}
                  deployed={deployed}
                  deploying={deploying}
                  deployError={deployError}
                  dirtySinceDeploy={dirtySinceDeploy}
                  savedDeployments={savedDeployments}
                  onLoadSavedDeployment={handleLoadSavedDeployment}
                  onDeploy={handleDeploy}
                  onUpdateDeployed={handleUpdateDeployed}
                  onDetachDeployed={handleDetachDeployed}
                />
              ) : (
                <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <ContentForm
                    type={contentType}
                    content={content}
                    onChange={handleContentPatch}
                    batchEnabled={batchEnabled}
                    batchItems={batchItems}
                    activeBatchIndex={activeBatchIndex}
                    onToggleBatch={handleToggleBatch}
                    onChangeBatchItems={setBatchItems}
                    onSelectBatchIndex={setActiveBatchIndex}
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
              onOpenSiteEditor={() => setSiteEditorOpen(true)}
              batchCount={isInlineBatch ? filledBatchItems.length : 0}
              batchTotalCount={isInlineBatch ? batchItems.length : 0}
              activeBatchPosition={activeBatchIndex + 1}
              onDownloadBatch={isInlineBatch ? handleDownloadBatch : undefined}
              batchProgress={batchProgress}
              onQuickFixEcc={() => handleStylePatch({ ecc: 'H' })}
              onChangeExportSize={(exportSize) => handleStylePatch({ exportSize })}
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
      </main>

      <footer className="pb-6 pt-2 text-center text-[11px] font-light tracking-wide text-zinc-400 dark:text-zinc-600">
        Made by Mohamed Badawy
      </footer>

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onLoadIntoStudio={handleLoadDecoded}
      />

      {siteEditorOpen && (
        <LinkTreeSiteEditor
          data={linkTreeData}
          onChange={setLinkTreeData}
          generatedUrl={linkTreeUrl}
          onClose={() => setSiteEditorOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
