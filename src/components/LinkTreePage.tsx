import { useEffect, useState } from 'react';
import { Check, Pencil, Share2 } from 'lucide-react';
import { parseLinkTreeFromLocation } from '../lib/link-tree';
import { relativeLuminance } from '../lib/qr-verify';
import { LinkTreeView } from './LinkTreeView';

export function LinkTreePage() {
  const [parsed, setParsed] = useState(() => parseLinkTreeFromLocation());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onHashChange = () => setParsed(parseLinkTreeFromLocation());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (parsed.data?.name) {
      document.title = `${parsed.data.name} — Links`;
    }
  }, [parsed.data?.name]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: parsed.data?.name || 'Links', url });
        return;
      } catch {
        // User cancelled or unsupported — fall through to copy
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!parsed.data) {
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

  const isDark = relativeLuminance(parsed.data.style.bgColor) < 0.35;

  return (
    <div className="relative min-h-screen">
      {/* Subtle Share Button */}
      <div className="fixed top-4 right-4 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleShare}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-sm transition-colors ${
            isDark
              ? 'border-white/15 bg-black/40 text-white hover:bg-black/60'
              : 'border-black/10 bg-white/85 text-zinc-800 hover:bg-white'
          }`}
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
          {copied ? 'Link copied' : 'Share'}
        </button>
      </div>

      <LinkTreeView data={parsed.data} />

      {/* Discreet Footer */}
      <footer
        className={`fixed right-0 bottom-0 left-0 z-20 flex items-center justify-center gap-4 py-3 text-[11px] ${
          isDark ? 'text-white/55' : 'text-black/45'
        }`}
      >
        <a href="/" className="hover:underline">
          Built with Qraft
        </a>
        <span>·</span>
        <a
          href={`/?editTree=${encodeURIComponent(parsed.rawEncoded)}`}
          className="inline-flex items-center gap-1 hover:underline"
        >
          <Pencil className="h-3 w-3" />
          Edit a copy
        </a>
      </footer>
    </div>
  );
}
