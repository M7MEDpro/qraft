import { useEffect, useMemo, useState } from 'react';
import { Check, Pencil, QrCode, Share2, X } from 'lucide-react';
import { parseLinkTreeFromLocation } from '../lib/link-tree';
import { fetchDeployedLinkTree } from '../lib/supabase-trees';
import { relativeLuminance } from '../lib/qr-verify';
import { renderQrSvg } from '../lib/qr-renderer';
import { DEFAULT_QR_STYLE } from '../lib/presets';
import type { LinkTreeData } from '../types/qr';
import { LinkTreeView } from './LinkTreeView';

interface LinkTreePageProps {
  deployedId?: string;
}

export function LinkTreePage({ deployedId }: LinkTreePageProps) {
  const [parsed, setParsed] = useState(() => parseLinkTreeFromLocation());
  const [deployedData, setDeployedData] = useState<LinkTreeData | null>(null);
  const [loading, setLoading] = useState(Boolean(deployedId));
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    if (!deployedId) return;
    let cancelled = false;
    setLoading(true);
    fetchDeployedLinkTree(deployedId)
      .then((res) => {
        if (!cancelled) {
          setDeployedData(res);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDeployedData(null);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [deployedId]);

  useEffect(() => {
    if (deployedId) return;
    const onHashChange = () => setParsed(parseLinkTreeFromLocation());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [deployedId]);

  const activeData = deployedId ? deployedData : parsed.data;

  useEffect(() => {
    if (activeData?.name) {
      document.title = `${activeData.name} — Links`;
    }
  }, [activeData?.name]);

  const pageQrSvg = useMemo(() => {
    if (!qrOpen || typeof window === 'undefined') return '';
    return renderQrSvg(window.location.href, {
      ...DEFAULT_QR_STYLE,
      margin: 2,
      ecc: 'M',
    }).svg;
  }, [qrOpen]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: activeData?.name || 'Links', url });
        return;
      } catch {
        // User cancelled or unsupported — fall through to copy
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAFAFA] text-xs text-zinc-500 dark:bg-[#09090B] dark:text-zinc-400">
        Loading...
      </main>
    );
  }

  if (!activeData) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] px-4 text-center text-zinc-900 dark:bg-[#09090B] dark:text-zinc-100">
        <h1 className="text-lg font-semibold">Link Tree not found</h1>
        <p className="mt-1.5 max-w-sm text-sm text-zinc-500">
          This link appears incomplete or invalid. Create your own free QR Link Tree in seconds.
        </p>
        <a
          href="/"
          className="mt-5 inline-flex items-center rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950"
        >
          Open Qraft Studio
        </a>
      </main>
    );
  }

  const hasBgImage = activeData.style?.bgMode === 'image' && Boolean(activeData.style?.bgImage?.trim());
  const isDark = hasBgImage || relativeLuminance(activeData.style?.bgColor || '#FAFAFA') < 0.35;

  const pillCls = isDark
    ? 'border-white/15 bg-black/40 text-white hover:bg-black/60'
    : 'border-black/10 bg-white/85 text-zinc-800 hover:bg-white';

  return (
    <div className="relative min-h-screen">
      {/* Top-Right Floating QR + Share Buttons */}
      <div className="fixed top-4 right-4 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setQrOpen(true)}
          aria-label="Show QR code for this page"
          className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition-colors ${pillCls}`}
        >
          <QrCode className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={handleShare}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium backdrop-blur-sm transition-colors ${pillCls}`}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
          {copied ? 'Link copied' : 'Share'}
        </button>
      </div>

      <LinkTreeView data={activeData} />

      {/* Discreet Footer */}
      <footer
        className={`fixed right-0 bottom-0 left-0 z-20 flex items-center justify-center gap-4 py-3 text-[11px] font-light tracking-wide ${
          isDark ? 'text-white/55' : 'text-black/45'
        }`}
      >
        <a href="/" className="hover:underline">
          Made by Mohamed Badawy
        </a>
        {!deployedId && parsed.rawEncoded && (
          <>
            <span>·</span>
            <a
              href={`/?editTree=${encodeURIComponent(parsed.rawEncoded)}`}
              className="inline-flex items-center gap-1 hover:underline"
            >
              <Pencil className="h-3 w-3" />
              Edit a copy
            </a>
          </>
        )}
      </footer>

      {/* In-Person Share QR Modal */}
      {qrOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setQrOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Page QR Code"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[280px] rounded-2xl bg-white p-5 text-center shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="truncate text-sm font-semibold text-zinc-950">
                {activeData.name || 'Link Tree'}
              </span>
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label="Close QR modal"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div
              className="mx-auto w-full max-w-[220px] [&>svg]:h-auto [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: pageQrSvg }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
