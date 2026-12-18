import type { QrContentType, QrHistoryEntry, QrStyleConfig } from '../types/qr';

const STORAGE_KEY = 'qraft-history-v1';
const MAX_ENTRIES = 8;

export function loadHistory(): QrHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryEntry(
  type: QrContentType,
  label: string,
  payload: string,
  style: QrStyleConfig,
): QrHistoryEntry[] {
  const existing = loadHistory();
  // Strip large uploaded data URLs so localStorage never overflows
  const safeStyle = {
    ...style,
    logoImage: style.logoImage && style.logoImage.length < 24_000 ? style.logoImage : '',
    logoAlphaMask: null,
    logoType:
      style.logoType === 'upload' && style.logoImage.length >= 24_000 ? 'none' : style.logoType,
  };

  const nextEntry: QrHistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    type,
    label: label.slice(0, 60),
    payload,
    style: safeStyle,
  };

  const deduped = existing.filter((e) => !(e.payload === payload && e.type === type));
  const updated = [nextEntry, ...deduped].slice(0, MAX_ENTRIES);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
