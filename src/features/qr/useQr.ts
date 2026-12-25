import { useEffect, useMemo, useState } from 'react';
import type { QrStyleConfig } from '../../types/qr';
import { renderQrSvg } from '../../lib/qr-renderer';
import { verifyQrScannability, type ScanVerificationResult } from '../../lib/qr-verify';

/** Draws a code and, shortly after, reads it back to confirm that it scans. */
export function useQr(payload: string, style: QrStyleConfig) {
  const render = useMemo(() => renderQrSvg(payload, style), [payload, style]);
  const [result, setResult] = useState<{ svg: string; value: ScanVerificationResult } | null>(null);

  useEffect(() => {
    if (!render.svg) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const value = await verifyQrScannability(
        render.svg,
        render.width,
        render.height,
        payload,
        style.fgColor,
        style.bgColor,
        style.bgTransparent,
        render.moduleCount,
      );
      if (!cancelled) setResult({ svg: render.svg, value });
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [render, payload, style.fgColor, style.bgColor, style.bgTransparent]);

  const verification = result?.svg === render.svg ? result.value : null;
  return { render, verification, verifying: Boolean(render.svg) && !verification };
}
