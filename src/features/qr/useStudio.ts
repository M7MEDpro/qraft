import { useMemo, useState } from 'react';
import type { BatchLinkItem, ContentState, QrContentType } from '../../types/qr';
import { buildQrPayload, DEFAULT_CONTENT_STATE, getPayloadSummaryLabel } from '../../lib/payloads';

const withScheme = (raw: string) => {
  const url = raw.trim();
  return !url || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url) ? url : `https://${url}`;
};

/** What the QR code section encodes: one value, or a batch of links. */
export function useStudio() {
  const [type, setType] = useState<QrContentType>('url');
  const [content, setContent] = useState<ContentState>(DEFAULT_CONTENT_STATE);
  const [batchOn, setBatchOn] = useState(false);
  const [batchItems, setBatchItems] = useState<BatchLinkItem[]>([]);
  const [batchIndex, setBatchIndex] = useState(0);

  const patch = <K extends keyof ContentState>(key: K, next: Partial<ContentState[K]>) =>
    setContent((prev) => ({ ...prev, [key]: { ...prev[key], ...next } }));

  const toggleBatch = (on: boolean) => {
    if (on) {
      const [first, ...rest] = batchItems;
      const now = Date.now();
      setBatchItems([
        first?.url.trim() ? first : { id: `b-${now}-1`, url: content.url.url, label: '' },
        ...(rest.length > 0 ? rest : [{ id: `b-${now}-2`, url: '', label: '' }]),
      ]);
      setBatchIndex(0);
    } else {
      const filled = batchItems.find((item) => item.url.trim());
      if (filled) patch('url', { url: filled.url });
    }
    setBatchOn(on);
  };

  /** Puts text that came from a scanned or earlier code back in the form. */
  const load = (text: string) => {
    if (/^https?:\/\//i.test(text)) {
      setType('url');
      setBatchOn(false);
      patch('url', { url: text });
    } else {
      setType('text');
      patch('text', { text });
    }
  };

  const batchActive = type === 'url' && batchOn;
  const filled = useMemo(() => batchItems.filter((item) => item.url.trim()), [batchItems]);
  const payload = batchActive
    ? withScheme((batchItems[batchIndex] ?? filled[0])?.url ?? '')
    : buildQrPayload(type, content, '');

  return {
    type,
    setType,
    content,
    patch,
    toggleBatch,
    load,
    payload,
    name: getPayloadSummaryLabel(type, content, ''),
    batch: {
      active: batchActive,
      items: batchItems,
      setItems: setBatchItems,
      index: batchIndex,
      setIndex: setBatchIndex,
      ready: filled.map((item, i) => ({ label: item.label.trim() || `qr-${i + 1}`, content: withScheme(item.url) })),
    },
  };
}
