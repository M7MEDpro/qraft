import { useEffect, useState, type ReactNode } from 'react';
import { Eye, Redo2, Undo2 } from 'lucide-react';
import { iconButton, primaryButton, secondaryButton } from '../../ui/controls';
import { Dialog } from '../../ui/Dialog';
import { ContentTab } from './ContentTab';
import { DesignTab, type DesignSection } from './design/DesignTab';
import type { PageTarget } from './page/LinkTreeView';
import { PhonePreview } from './PhonePreview';
import { PublishTab } from './PublishTab';
import type { LinkPage } from './useLinkPage';

type Tab = 'links' | 'design' | 'publish';

const TABS: { id: Tab; label: string }[] = [
  { id: 'links', label: 'Links' },
  { id: 'design', label: 'Design' },
  { id: 'publish', label: 'Publish' },
];

export function LinksWorkspace({ page, qr }: { page: LinkPage; qr: ReactNode }) {
  const { data, setData, undo, redo, notice } = page;
  const [tab, setTab] = useState<Tab>('links');
  const [section, setSection] = useState<DesignSection>('templates');
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      e.preventDefault();
      if (key === 'y' || e.shiftKey) redo();
      else undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo]);

  /** Tapping something in the preview opens the place that edits it. */
  const select = (target: PageTarget) => {
    setPreviewOpen(false);
    if (typeof target === 'object') {
      setTab('links');
      setOpenItem(target.item);
      requestAnimationFrame(() =>
        document.getElementById(`edit-${target.item}`)?.scrollIntoView({ block: 'center' }),
      );
      return;
    }
    if (target === 'text' && tab !== 'design') {
      setTab('links');
      return;
    }
    setTab('design');
    setSection(target);
  };

  const publishLabel = !page.deployed ? 'Publish' : page.dirty ? 'Publish changes' : 'Share';
  const publishNow = () => {
    if (page.deployed && page.dirty) void page.publish().then((ok) => !ok && setTab('publish'));
    else setTab('publish');
  };

  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-8 sm:px-6">
      <div className="sticky top-14 z-20 -mx-4 mb-4 flex items-center gap-1 border-b border-zinc-200 bg-[#F7F7F8] px-4 sm:-mx-6 sm:px-6 dark:border-zinc-800 dark:bg-[#09090B]">
        <nav aria-label="Link page" className="flex">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={tab === t.id ? 'page' : undefined}
              onClick={() => setTab(t.id)}
              className={`h-14 border-b-2 px-3 text-[15px] font-medium transition-colors sm:px-4 ${
                tab === t.id
                  ? 'border-zinc-950 text-zinc-950 dark:border-zinc-100 dark:text-zinc-50'
                  : 'border-transparent text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <span
          role="status"
          className={`ms-auto hidden text-xs sm:block ${page.stored ? 'text-zinc-600 dark:text-zinc-400' : 'text-red-700 dark:text-red-400'}`}
        >
          {page.stored ? 'Saved on this device' : 'Not saved: browser storage is full'}
        </span>
        <div className="ms-auto flex sm:ms-2">
          <button type="button" aria-label="Undo" title="Undo (Ctrl+Z)" disabled={!page.canUndo} onClick={undo} className={iconButton}>
            <Undo2 className="h-[18px] w-[18px]" />
          </button>
          <button type="button" aria-label="Redo" title="Redo (Ctrl+Y)" disabled={!page.canRedo} onClick={redo} className={iconButton}>
            <Redo2 className="h-[18px] w-[18px]" />
          </button>
        </div>
        <div className="ms-1 hidden lg:block">
          <button type="button" disabled={page.busy} onClick={publishNow} className={primaryButton}>
            {page.busy ? 'Working...' : publishLabel}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {tab === 'links' && (
            <ContentTab
              data={data}
              onChange={setData}
              openItem={openItem}
              onOpenItem={setOpenItem}
              onEditPhoto={() => {
                setTab('design');
                setSection('header');
              }}
              onRemoved={(name) => page.setNotice({ text: `${name} deleted`, undo: true })}
            />
          )}
          {tab === 'design' && <DesignTab data={data} onChange={setData} section={section} onSection={setSection} />}
          {tab === 'publish' && <PublishTab page={page} qr={qr} />}
        </div>
        <aside aria-label="Preview" className="sticky top-32 hidden h-[min(680px,calc(100dvh-9.5rem))] lg:block">
          <PhonePreview data={data} onSelect={select} />
        </aside>
      </div>

      {/* Phones: preview and publish stay within thumb reach. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-zinc-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden dark:border-zinc-800 dark:bg-[#111113]">
        <button type="button" onClick={() => setPreviewOpen(true)} className={`${secondaryButton} flex-1`}>
          <Eye className="h-4 w-4" />
          Preview
        </button>
        <button type="button" disabled={page.busy} onClick={publishNow} className={`${primaryButton} flex-1`}>
          {page.busy ? 'Working...' : publishLabel}
        </button>
      </div>
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} title="Preview" variant="sheet">
        <p className="mb-3 text-[13px] text-zinc-600 dark:text-zinc-400">Tap any part to edit it.</p>
        <div className="min-h-0 flex-1">
          <PhonePreview data={data} onSelect={select} />
        </div>
      </Dialog>

      {notice && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-lg bg-zinc-950 px-4 py-3 text-sm text-white shadow-lg lg:bottom-6 dark:bg-zinc-100 dark:text-zinc-950"
        >
          <span>{notice.text}</span>
          {notice.undo && (
            <button type="button" onClick={undo} className="font-semibold underline">
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
