import { ArrowUpRight } from 'lucide-react';
import type { LinkTreeData } from '../types/qr';
import { getVectorIcon } from '../lib/icon-registry';
import { normalizeExternalHref } from '../lib/link-tree';

interface LinkTreeViewProps {
  data: LinkTreeData;
  compact?: boolean;
}

const THEME_CLASSES = {
  light: {
    page: 'bg-[#FAFAFA] text-zinc-950',
    subtext: 'text-zinc-500',
    card: 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400',
    iconBox: 'bg-zinc-100 text-zinc-700',
    arrow: 'text-zinc-400',
  },
  dark: {
    page: 'bg-[#09090B] text-zinc-50',
    subtext: 'text-zinc-400',
    card: 'border-zinc-800 bg-[#131316] text-zinc-100 hover:border-zinc-600',
    iconBox: 'bg-zinc-800/80 text-zinc-200',
    arrow: 'text-zinc-500',
  },
  stone: {
    page: 'bg-[#F4F1EA] text-[#1C1917]',
    subtext: 'text-[#57534E]',
    card: 'border-[#E2DDD3] bg-[#FCFBF8] text-[#1C1917] hover:border-[#A8A29E]',
    iconBox: 'bg-[#EFECE4] text-[#44403C]',
    arrow: 'text-[#78716C]',
  },
  contrast: {
    page: 'bg-white text-black',
    subtext: 'text-zinc-700',
    card: 'border-2 border-black bg-white text-black hover:bg-black hover:text-white',
    iconBox: 'bg-black text-white',
    arrow: 'text-current',
  },
} as const;

export function LinkTreeView({ data, compact = false }: LinkTreeViewProps) {
  const theme = THEME_CLASSES[data.theme] ?? THEME_CLASSES.light;
  const initials =
    data.avatarValue.trim().slice(0, 2).toUpperCase() ||
    data.name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ||
    'QR';

  const iconDef = getVectorIcon(data.avatarValue || 'link');

  return (
    <div
      className={`flex w-full flex-col items-center ${theme.page} ${
        compact ? 'min-h-[420px] rounded-xl px-5 py-7' : 'min-h-screen px-4 py-12 sm:py-16'
      }`}
    >
      <div className="w-full max-w-[440px]">
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center">
          {data.avatarMode === 'image' && data.avatarValue.trim() ? (
            <img
              src={data.avatarValue.trim()}
              alt={data.name || 'Profile avatar'}
              className="h-16 w-16 rounded-full border border-black/10 object-cover"
            />
          ) : data.avatarMode === 'icon' ? (
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: data.accent || '#18181B' }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-7 w-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                dangerouslySetInnerHTML={{ __html: iconDef.svg }}
              />
            </div>
          ) : (
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full text-lg font-semibold tracking-tight text-white"
              style={{ backgroundColor: data.accent || '#18181B' }}
            >
              {initials}
            </div>
          )}

          <h1 className="mt-4 text-lg font-semibold tracking-tight">
            {data.name.trim() || 'Untitled Page'}
          </h1>

          {data.bio.trim() && (
            <p className={`mt-1 max-w-xs text-xs leading-relaxed sm:text-sm ${theme.subtext}`}>
              {data.bio.trim()}
            </p>
          )}
        </div>

        {/* Links */}
        <div className="mt-6 space-y-2.5">
          {data.links.filter((l) => l.title.trim() || l.url.trim()).length === 0 ? (
            <div className={`rounded-xl border border-dashed px-4 py-8 text-center text-xs ${theme.subtext}`}>
              Add links in the builder to populate this page.
            </div>
          ) : (
            data.links
              .filter((l) => l.title.trim() || l.url.trim())
              .map((item) => {
                const ic = getVectorIcon(item.icon);
                const href = normalizeExternalHref(item.url);
                return (
                  <a
                    key={item.id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors ${theme.card}`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${theme.iconBox}`}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          dangerouslySetInnerHTML={{ __html: ic.svg }}
                        />
                      </span>
                      <span className="truncate text-sm font-medium">
                        {item.title.trim() || item.url.trim()}
                      </span>
                    </div>
                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${theme.arrow}`}
                      strokeWidth={1.8}
                    />
                  </a>
                );
              })
          )}
        </div>
      </div>
    </div>
  );
}
