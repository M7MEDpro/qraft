import { useEffect, useMemo, useState } from 'react';
import { Check, Pencil, QrCode, Share2 } from 'lucide-react';
import type { LinkTreeData } from '../../../types/qr';
import { resolveDirection } from '../../../lib/link-page';
import { parseLinkTreeFromLocation } from '../../../lib/link-tree';
import { DEFAULT_QR_STYLE } from '../../../lib/presets';
import { renderQrSvg } from '../../../lib/qr-renderer';
import { track } from '../../../lib/stats';
import { fetchDeployedLinkTree } from '../../../lib/supabase-trees';
import { Dialog } from '../../../ui/Dialog';
import { LinkTreeView } from './LinkTreeView';
import { isDarkPage } from './page-style';

const COPY = {
  ltr: { share: 'Share', copied: 'Link copied', qr: 'Show QR code', close: 'Close', edit: 'Edit a copy' },
  rtl: { share: 'مشاركة', copied: 'تم نسخ الرابط', qr: 'عرض رمز QR', close: 'إغلاق', edit: 'عدّل نسخة' },
};

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; data: LinkTreeData }
  | { status: 'missing' }
  | { status: 'offline' };

function Message({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-zinc-50 px-6 text-center text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2 mb-6 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">{text}</p>
      {children}
    </main>
  );
}

const messageButton =
  'inline-flex h-11 items-center rounded-lg bg-zinc-950 px-5 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-950';

export function LinkTreePage({ deployedId }: { deployedId?: string }) {
  const [parsed, setParsed] = useState(parseLinkTreeFromLocation);
  const [remote, setRemote] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    if (!deployedId) {
      const onHashChange = () => setParsed(parseLinkTreeFromLocation());
      window.addEventListener('hashchange', onHashChange);
      return () => window.removeEventListener('hashchange', onHashChange);
    }
    let cancelled = false;
    fetchDeployedLinkTree(deployedId)
      .then((data) => {
        if (cancelled) return;
        setRemote(data ? { status: 'ready', data } : { status: 'missing' });
        if (data) track(deployedId, 'view');
      })
      .catch(() => !cancelled && setRemote({ status: 'offline' }));
    return () => {
      cancelled = true;
    };
  }, [deployedId, attempt]);

  const state: LoadState = deployedId
    ? remote
    : parsed.data
      ? { status: 'ready', data: parsed.data }
      : { status: 'missing' };
  const data = state.status === 'ready' ? state.data : null;
  const dir = data ? resolveDirection(data) : 'ltr';

  useEffect(() => {
    if (!data) return;
    document.title = data.name.trim() || 'Links';
    document.documentElement.lang = dir === 'rtl' ? 'ar' : 'en';
  }, [data, dir]);

  const qrSvg = useMemo(
    () => (qrOpen ? renderQrSvg(window.location.href, { ...DEFAULT_QR_STYLE, margin: 2 }).svg : ''),
    [qrOpen],
  );

  if (state.status === 'loading') {
    return (
      <main aria-busy="true" className="flex min-h-dvh flex-col items-center bg-zinc-50 px-5 pt-16 dark:bg-zinc-950">
        <span className="sr-only">Loading</span>
        <div className="h-20 w-20 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-4 h-6 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-8 w-full max-w-[440px] space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          ))}
        </div>
      </main>
    );
  }
  if (state.status === 'offline') {
    return (
      <Message title="This page did not load" text="Check your connection, then try again.">
        <button
          type="button"
          className={messageButton}
          onClick={() => {
            setRemote({ status: 'loading' });
            setAttempt((n) => n + 1);
          }}
        >
          Try again
        </button>
      </Message>
    );
  }
  if (!data) {
    return (
      <Message title="No page at this link" text="The link may be incomplete, or the page was never published.">
        <a href="/links" className={messageButton}>
          Make your own page
        </a>
      </Message>
    );
  }

  const copy = COPY[dir];
  const pill = isDarkPage(data.style)
    ? 'border-white/20 bg-black/45 text-white hover:bg-black/65'
    : 'border-black/10 bg-white/90 text-zinc-800 hover:bg-white';

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: data.name || 'Links', url });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setQrOpen(true);
    }
  };

  return (
    <div className="relative">
      <LinkTreeView
        data={data}
        onOpenItem={(item) => deployedId && track(deployedId, 'click', item.id)}
        footer={
          <>
            <a href="/links" className="py-2 hover:underline">
              Made by Mohamed Badawy
            </a>
            {!deployedId && parsed.rawEncoded && (
              <a
                href={`/links#editTree=${encodeURIComponent(parsed.rawEncoded)}`}
                className="inline-flex items-center gap-1 py-2 hover:underline"
              >
                <Pencil className="h-3 w-3" />
                {copy.edit}
              </a>
            )}
          </>
        }
      />

      <div dir={dir} className="absolute end-3 top-3 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setQrOpen(true)}
          aria-label={copy.qr}
          className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-colors ${pill}`}
        >
          <QrCode className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={share}
          className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium backdrop-blur-sm transition-colors ${pill}`}
        >
          {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
          <span aria-live="polite">{copied ? copy.copied : copy.share}</span>
        </button>
      </div>

      <Dialog open={qrOpen} onClose={() => setQrOpen(false)} title={data.name || copy.qr} closeLabel={copy.close} dir={dir}>
        <div
          className="mx-auto w-full max-w-[260px] rounded-lg bg-white [&>svg]:h-auto [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
      </Dialog>
    </div>
  );
}
