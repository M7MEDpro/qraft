import type { LinkTreeContact, LinkTreeData, LinkTreeItem } from '../types/qr';
import { hasContent, normalizeExternalHref } from './link-tree';

const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;
const LETTER = /\p{L}/u;

/** Picks the page direction from the first letter the visitor will read. */
export function resolveDirection(data: LinkTreeData): 'ltr' | 'rtl' {
  if (data.dir === 'rtl' || data.dir === 'ltr') return data.dir;
  const texts = [data.name, data.bio, ...data.links.map((item) => item.title)];
  for (const text of texts) {
    for (const char of text) {
      if (LETTER.test(char)) return RTL.test(char) ? 'rtl' : 'ltr';
    }
  }
  return 'ltr';
}

export function isWithinSchedule(item: LinkTreeItem, now = Date.now()): boolean {
  const start = item.startAt ? Date.parse(item.startAt) : NaN;
  const end = item.endAt ? Date.parse(item.endAt) : NaN;
  if (!Number.isNaN(start) && now < start) return false;
  if (!Number.isNaN(end) && now >= end) return false;
  return true;
}

export function visibleItems(data: LinkTreeData, now = Date.now()): LinkTreeItem[] {
  return data.links.filter(
    (item) => !item.hidden && hasContent(item) && isWithinSchedule(item, now),
  );
}

export type Embed =
  | { provider: 'youtube'; id: string; src: string; poster: string; short: boolean }
  | { provider: 'spotify'; src: string; height: number };

const SPOTIFY_TYPES = ['track', 'album', 'playlist', 'artist', 'episode', 'show'];

/**
 * Reads a YouTube or Spotify address. The player address is rebuilt from the id
 * alone, so nothing else the owner typed reaches the iframe.
 */
export function parseEmbed(raw: string): Embed | null {
  let url: URL;
  try {
    url = new URL(normalizeExternalHref(raw));
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
  const path = url.pathname.split('/').filter(Boolean);

  if (host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
    const short = path[0] === 'shorts';
    const id =
      host === 'youtu.be'
        ? path[0]
        : short || path[0] === 'embed' || path[0] === 'live'
          ? path[1]
          : url.searchParams.get('v');
    if (!id || !/^[\w-]{11}$/.test(id)) return null;
    return {
      provider: 'youtube',
      id,
      short,
      src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      poster: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    };
  }

  if (host === 'open.spotify.com') {
    const [type, id] = path[0]?.startsWith('intl-') ? path.slice(1) : path;
    if (!type || !id || !SPOTIFY_TYPES.includes(type) || !/^[A-Za-z0-9]{10,40}$/.test(id)) {
      return null;
    }
    return {
      provider: 'spotify',
      src: `https://open.spotify.com/embed/${type}/${id}`,
      height: type === 'track' || type === 'episode' ? 152 : 352,
    };
  }
  return null;
}

function escapeVCard(val: string): string {
  return val
    .trim()
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/([;,])/g, '\\$1');
}

export function buildContactCard(contact: LinkTreeContact, pageUrl = ''): string {
  const name = contact.name.trim() || contact.org.trim() || contact.phone.trim();
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:;${escapeVCard(name)};;;`];
  lines.push(`FN:${escapeVCard(name)}`);
  if (contact.org.trim()) lines.push(`ORG:${escapeVCard(contact.org)}`);
  if (contact.phone.trim()) {
    lines.push(`TEL;TYPE=CELL:${contact.phone.replace(/[^\d+]/g, '')}`);
  }
  if (contact.email.trim()) lines.push(`EMAIL:${escapeVCard(contact.email)}`);
  if (pageUrl) lines.push(`URL:${pageUrl}`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}
