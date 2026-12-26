import { useMemo } from 'react';
import type { QrStyleConfig } from '../../types/qr';
import { SITE_URL } from '../../lib/link-tree';
import { DEFAULT_QR_STYLE, QR_PRESETS } from '../../lib/presets';
import { renderQrSvg } from '../../lib/qr-renderer';

/** Ready-made looks, each drawn as the real code it produces. */
export function PresetStrip({ style, onPick }: { style: QrStyleConfig; onPick: (patch: Partial<QrStyleConfig>) => void }) {
  const thumbs = useMemo(
    () => QR_PRESETS.map((preset) => ({ preset, svg: renderQrSvg(SITE_URL, { ...DEFAULT_QR_STYLE, margin: 2, ...preset.patch }).svg })),
    [],
  );
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none] sm:grid sm:grid-cols-4 sm:overflow-visible [&::-webkit-scrollbar]:hidden">
      {thumbs.map(({ preset, svg }) => {
        const active = Object.entries(preset.patch).every(([key, val]) => style[key as keyof QrStyleConfig] === val);
        return (
          <button
            key={preset.id}
            type="button"
            aria-pressed={active}
            onClick={() => onPick(preset.patch)}
            className={`w-[84px] shrink-0 sm:w-auto rounded-lg border-2 p-1.5 transition-colors ${
              active
                ? 'border-zinc-950 dark:border-zinc-100'
                : 'border-zinc-200 hover:border-zinc-400 dark:border-zinc-800 dark:hover:border-zinc-600'
            }`}
          >
            <span
              className={`flex h-[68px] items-center justify-center overflow-hidden rounded [&>svg]:h-full [&>svg]:w-full ${
                preset.transparent ? 'checkerboard-bg' : 'bg-white'
              }`}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
            <span className="mt-1.5 block truncate text-center text-xs font-medium">{preset.name}</span>
          </button>
        );
      })}
    </div>
  );
}
