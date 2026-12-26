import type { LinkTreeItem } from '../types/qr';
import { normalizeExternalHref } from './link-tree';

export interface DetectedLink {
  icon: string;
  title: string;
}

/** Host endings mapped to an icon id and the name people know the site by. */
const SITES: [host: string, icon: string, name: string][] = [
  ['instagram.com', 'instagram', 'Instagram'],
  ['facebook.com', 'facebook', 'Facebook'],
  ['fb.com', 'facebook', 'Facebook'],
  ['fb.me', 'facebook', 'Facebook'],
  ['wa.me', 'whatsapp', 'WhatsApp'],
  ['whatsapp.com', 'whatsapp', 'WhatsApp'],
  ['tiktok.com', 'tiktok', 'TikTok'],
  ['youtube.com', 'youtube', 'YouTube'],
  ['youtu.be', 'youtube', 'YouTube'],
  ['x.com', 'x', 'X'],
  ['twitter.com', 'x', 'X'],
  ['threads.net', 'threads', 'Threads'],
  ['threads.com', 'threads', 'Threads'],
  ['snapchat.com', 'snapchat', 'Snapchat'],
  ['linkedin.com', 'linkedin', 'LinkedIn'],
  ['github.com', 'github', 'GitHub'],
  ['t.me', 'telegram', 'Telegram'],
  ['telegram.me', 'telegram', 'Telegram'],
  ['discord.gg', 'discord', 'Discord'],
  ['discord.com', 'discord', 'Discord'],
  ['twitch.tv', 'twitch', 'Twitch'],
  ['spotify.com', 'spotify', 'Spotify'],
  ['pinterest.com', 'pinterest', 'Pinterest'],
  ['pin.it', 'pinterest', 'Pinterest'],
  ['behance.net', 'behance', 'Behance'],
  ['dribbble.com', 'dribbble', 'Dribbble'],
  ['ipn.eg', 'instapay', 'InstaPay'],
  ['paypal.me', 'paypal', 'PayPal'],
  ['paypal.com', 'paypal', 'PayPal'],
  ['maps.app.goo.gl', 'map-pin', 'Location'],
  ['maps.google.com', 'map-pin', 'Location'],
  ['forms.gle', 'form', 'Form'],
  ['docs.google.com', 'file', 'Document'],
  ['drive.google.com', 'file', 'Files'],
  ['calendly.com', 'calendar', 'Book a time'],
];

/** Guesses a fitting icon and button name for whatever the owner pasted. */
export function detectLink(raw: string): DetectedLink {
  const href = normalizeExternalHref(raw);
  if (/^mailto:/i.test(href)) return { icon: 'mail', title: 'Email' };
  if (/^tel:/i.test(href)) return { icon: 'phone', title: 'Call' };
  if (/^sms:/i.test(href)) return { icon: 'phone', title: 'Message' };
  if (/^whatsapp:/i.test(href)) return { icon: 'whatsapp', title: 'WhatsApp' };
  if (/^tg:/i.test(href)) return { icon: 'telegram', title: 'Telegram' };
  if (/^geo:/i.test(href)) return { icon: 'map-pin', title: 'Location' };

  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return { icon: 'link', title: '' };
  }
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (/^google\.[a-z.]+$/.test(host) && url.pathname.startsWith('/maps')) {
    return { icon: 'map-pin', title: 'Location' };
  }
  for (const [site, icon, name] of SITES) {
    if (host === site || host.endsWith(`.${site}`)) return { icon, title: name };
  }
  if (/\.pdf$/i.test(url.pathname)) return { icon: 'file', title: 'PDF' };

  const base = host.split('.')[0] ?? '';
  return { icon: 'globe', title: base ? base[0].toUpperCase() + base.slice(1) : '' };
}

/** Names people use on Arabic pages. Anything missing keeps its own name. */
const ARABIC_NAMES: Record<string, string> = {
  Instagram: 'إنستجرام',
  Facebook: 'فيسبوك',
  WhatsApp: 'واتساب',
  TikTok: 'تيك توك',
  YouTube: 'يوتيوب',
  X: 'إكس',
  Threads: 'ثريدز',
  Snapchat: 'سناب شات',
  LinkedIn: 'لينكدإن',
  Telegram: 'تيليجرام',
  Discord: 'ديسكورد',
  Spotify: 'سبوتيفاي',
  InstaPay: 'إنستاباي',
  PayPal: 'باي بال',
  Email: 'البريد الإلكتروني',
  Call: 'اتصل بنا',
  Message: 'رسالة',
  Location: 'الموقع',
  Form: 'استمارة',
  Document: 'مستند',
  Files: 'ملفات',
  PDF: 'ملف PDF',
  'Book a time': 'احجز موعد',
};

export function localizeName(name: string, arabic: boolean): string {
  return arabic ? (ARABIC_NAMES[name] ?? name) : name;
}

export function createId(prefix = 'l'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Reads one or many pasted addresses, separated by new lines or spaces. */
export function parsePastedLinks(raw: string, arabic = false): LinkTreeItem[] {
  const text = raw.trim();
  if (!text) return [];
  const parts = text.split(/\r?\n/).flatMap((line) => {
    const bits = line.trim().split(/\s+/);
    // "+20 100 000 0000" has spaces but is one phone number.
    return bits.length > 1 && bits.every((bit) => /[a-z]/i.test(bit) && bit.includes('.'))
      ? bits
      : [line.trim()];
  });
  return parts.filter(Boolean).map((url) => {
    const { icon, title } = detectLink(url);
    return { id: createId(), title: localizeName(title, arabic), url, icon };
  });
}

/**
 * Applies a new address to a link. The name and icon follow the address only
 * while they are still the ones Qraft filled in.
 */
export function retargetLink(item: LinkTreeItem, url: string): Partial<LinkTreeItem> {
  const before = detectLink(item.url);
  const after = detectLink(url);
  const patch: Partial<LinkTreeItem> = { url };
  const arabic = item.title === ARABIC_NAMES[before.title];
  if (!item.title.trim() || (item.url.trim() && (arabic || item.title === before.title))) {
    patch.title = url.trim() ? localizeName(after.title, arabic) : '';
  }
  if (item.icon === 'link' || (item.url.trim() && item.icon === before.icon)) {
    patch.icon = url.trim() ? after.icon : 'link';
  }
  return patch;
}
