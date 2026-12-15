import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import type { LinkTreeData, LinkTreeTheme } from '../types/qr';

interface CompactTreeWire {
  n: string; // name
  b?: string; // bio
  m?: 'i' | 'c' | 'u'; // avatarMode: initials | icon | image url
  v?: string; // avatarValue
  t?: LinkTreeTheme; // theme
  a?: string; // accent hex
  l: [string, string, string][]; // [title, url, icon]
}

const VALID_THEMES: LinkTreeTheme[] = ['light', 'dark', 'stone', 'contrast'];

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeLinkTree(data: LinkTreeData): string {
  const modeMap = { initials: 'i', icon: 'c', image: 'u' } as const;
  const wire: CompactTreeWire = {
    n: data.name.trim(),
    l: data.links
      .filter((item) => item.title.trim() || item.url.trim())
      .map((item) => [item.title.trim(), item.url.trim(), item.icon || 'link']),
  };
  if (data.bio.trim()) wire.b = data.bio.trim();
  if (data.avatarMode !== 'initials') wire.m = modeMap[data.avatarMode];
  if (data.avatarValue.trim()) wire.v = data.avatarValue.trim();
  if (data.theme !== 'light') wire.t = data.theme;
  if (data.accent && data.accent.toLowerCase() !== '#18181b') wire.a = data.accent;

  const json = JSON.stringify(wire);
  const compressed = deflateSync(strToU8(json), { level: 9 });
  return toBase64Url(compressed);
}

export function decodeLinkTree(encoded: string): LinkTreeData | null {
  try {
    const clean = encoded.trim();
    if (!clean) return null;
    const bytes = fromBase64Url(clean);
    const json = strFromU8(inflateSync(bytes));
    const wire = JSON.parse(json) as Partial<CompactTreeWire>;
    if (!wire || typeof wire !== 'object' || !Array.isArray(wire.l)) return null;

    const reverseMode: Record<string, LinkTreeData['avatarMode']> = {
      i: 'initials',
      c: 'icon',
      u: 'image',
    };

    const theme: LinkTreeTheme =
      wire.t && VALID_THEMES.includes(wire.t) ? wire.t : 'light';

    return {
      name: typeof wire.n === 'string' ? wire.n : '',
      bio: typeof wire.b === 'string' ? wire.b : '',
      avatarMode: (wire.m && reverseMode[wire.m]) || 'initials',
      avatarValue: typeof wire.v === 'string' ? wire.v : '',
      theme,
      accent: typeof wire.a === 'string' && /^#[0-9a-fA-F]{6}$/.test(wire.a) ? wire.a : '#18181B',
      links: wire.l
        .filter((row): row is [string, string, string] => Array.isArray(row) && row.length >= 2)
        .map((row, idx) => ({
          id: `link-${idx}-${Date.now()}`,
          title: String(row[0] ?? ''),
          url: String(row[1] ?? ''),
          icon: String(row[2] ?? 'link'),
        })),
    };
  } catch {
    return null;
  }
}

export function buildLinkTreeUrl(data: LinkTreeData, origin?: string): string {
  const base =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : 'https://qraft.vercel.app');
  const encoded = encodeLinkTree(data);
  return `${base}/t#${encoded}`;
}

export function parseLinkTreeFromLocation(): { data: LinkTreeData | null; rawEncoded: string } {
  if (typeof window === 'undefined') return { data: null, rawEncoded: '' };
  const hashVal = window.location.hash.replace(/^#/, '').trim();
  const queryVal = new URLSearchParams(window.location.search).get('d')?.trim() ?? '';
  const encoded = hashVal || queryVal;
  if (!encoded) return { data: null, rawEncoded: '' };
  return { data: decodeLinkTree(encoded), rawEncoded: encoded };
}

export function normalizeExternalHref(raw: string): string {
  const t = raw.trim();
  if (!t) return '#';
  if (/^(https?:|mailto:|tel:)/i.test(t)) return t;
  return `https://${t}`;
}

export const DEFAULT_LINK_TREE: LinkTreeData = {
  name: 'Alex Morgan',
  bio: 'Product designer & photographer · Cairo',
  avatarMode: 'initials',
  avatarValue: 'AM',
  theme: 'light',
  accent: '#18181B',
  links: [
    { id: 'l1', title: 'Portfolio Website', url: 'https://example.com', icon: 'globe' },
    { id: 'l2', title: 'Instagram', url: 'https://instagram.com', icon: 'instagram' },
    { id: 'l3', title: 'LinkedIn', url: 'https://linkedin.com', icon: 'linkedin' },
    { id: 'l4', title: 'Contact via WhatsApp', url: 'https://wa.me/201000000000', icon: 'whatsapp' },
  ],
};
