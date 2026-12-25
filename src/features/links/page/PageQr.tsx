import { useMemo } from 'react';
import { DEFAULT_QR_STYLE } from '../../../lib/presets';
import { renderQrSvg } from '../../../lib/qr-renderer';

/** The code for the page being viewed. Loaded only when a visitor asks for it. */
export function PageQr() {
  const svg = useMemo(() => renderQrSvg(window.location.href, { ...DEFAULT_QR_STYLE, margin: 2 }).svg, []);
  return (
    <div
      className="mx-auto w-full max-w-[260px] rounded-lg bg-white [&>svg]:h-auto [&>svg]:w-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
