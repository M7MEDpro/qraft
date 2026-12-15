import type { ContentState, QrContentType, SocialPlatform } from '../types/qr';

function escapeWifi(val: string): string {
  return val.replace(/([\\;,:"])/g, '\\$1');
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function formatIcalDate(dateStr: string, allDay: boolean): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  const y = d.getFullYear();
  const m = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  if (allDay) return `${y}${m}${day}`;
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  return `${y}${m}${day}T${hh}${mm}00`;
}

function cleanHandle(raw: string): string {
  return raw.trim().replace(/^@+/, '');
}

export function formatSocialPayload(
  platform: SocialPlatform,
  handle: string,
  amount: string,
): string {
  const h = cleanHandle(handle);
  if (!h) return '';

  // If user pasted a full URL already for web platforms, preserve it
  if (/^https?:\/\//i.test(handle.trim()) && platform !== 'bitcoin' && platform !== 'ethereum') {
    return handle.trim();
  }

  switch (platform) {
    case 'instagram':
      return `https://instagram.com/${h}`;
    case 'x':
      return `https://x.com/${h}`;
    case 'linkedin':
      return `https://linkedin.com/in/${h}`;
    case 'youtube':
      return `https://youtube.com/@${h}`;
    case 'tiktok':
      return `https://tiktok.com/@${h}`;
    case 'github':
      return `https://github.com/${h}`;
    case 'telegram':
      return `https://t.me/${h}`;
    case 'facebook':
      return `https://facebook.com/${h}`;
    case 'paypal':
      return amount.trim()
        ? `https://paypal.me/${h}/${encodeURIComponent(amount.trim())}`
        : `https://paypal.me/${h}`;
    case 'bitcoin': {
      const amt = amount.trim();
      return amt ? `bitcoin:${h}?amount=${encodeURIComponent(amt)}` : `bitcoin:${h}`;
    }
    case 'ethereum': {
      const amt = amount.trim();
      return amt ? `ethereum:${h}?value=${encodeURIComponent(amt)}` : `ethereum:${h}`;
    }
  }
}

export function buildQrPayload(
  type: QrContentType,
  content: ContentState,
  linkTreeUrl: string,
): string {
  switch (type) {
    case 'url':
      return normalizeUrl(content.url.url);

    case 'linktree':
      return linkTreeUrl;

    case 'text':
      return content.text.text;

    case 'wifi': {
      const { ssid, password, encryption, hidden } = content.wifi;
      if (!ssid.trim()) return '';
      const passPart = encryption === 'nopass' ? '' : `P:${escapeWifi(password)};`;
      const hiddenPart = hidden ? 'H:true;' : '';
      return `WIFI:T:${encryption};S:${escapeWifi(ssid)};${passPart}${hiddenPart};`;
    }

    case 'vcard': {
      const v = content.vcard;
      const fn = `${v.firstName} ${v.lastName}`.trim();
      if (!fn && !v.organization && !v.phone && !v.email) return '';
      const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
      lines.push(`N:${v.lastName.trim()};${v.firstName.trim()};;;`);
      lines.push(`FN:${fn || v.organization.trim()}`);
      if (v.organization.trim()) lines.push(`ORG:${v.organization.trim()}`);
      if (v.title.trim()) lines.push(`TITLE:${v.title.trim()}`);
      if (v.phone.trim()) lines.push(`TEL;TYPE=WORK,VOICE:${v.phone.trim()}`);
      if (v.mobile.trim()) lines.push(`TEL;TYPE=CELL:${v.mobile.trim()}`);
      if (v.email.trim()) lines.push(`EMAIL:${v.email.trim()}`);
      if (v.website.trim()) lines.push(`URL:${normalizeUrl(v.website)}`);
      if (v.street.trim() || v.city.trim() || v.country.trim()) {
        lines.push(`ADR;TYPE=WORK:;;${v.street.trim()};${v.city.trim()};;;${v.country.trim()}`);
      }
      if (v.note.trim()) lines.push(`NOTE:${v.note.trim().replace(/\n/g, '\\n')}`);
      lines.push('END:VCARD');
      return lines.join('\r\n');
    }

    case 'whatsapp': {
      const digits = content.whatsapp.phone.replace(/[^\d]/g, '');
      if (!digits) return '';
      const msg = content.whatsapp.message.trim();
      return msg
        ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/${digits}`;
    }

    case 'event': {
      const e = content.event;
      if (!e.title.trim()) return '';
      const dtStart = formatIcalDate(e.start, e.allDay);
      const dtEnd = formatIcalDate(e.end, e.allDay);
      const lines = ['BEGIN:VEVENT'];
      lines.push(`SUMMARY:${e.title.trim()}`);
      if (e.location.trim()) lines.push(`LOCATION:${e.location.trim()}`);
      if (dtStart) {
        lines.push(e.allDay ? `DTSTART;VALUE=DATE:${dtStart}` : `DTSTART:${dtStart}`);
      }
      if (dtEnd) {
        lines.push(e.allDay ? `DTEND;VALUE=DATE:${dtEnd}` : `DTEND:${dtEnd}`);
      }
      if (e.description.trim()) {
        lines.push(`DESCRIPTION:${e.description.trim().replace(/\n/g, '\\n')}`);
      }
      lines.push('END:VEVENT');
      return lines.join('\r\n');
    }

    case 'email': {
      const to = content.email.to.trim();
      if (!to) return '';
      const params: string[] = [];
      if (content.email.subject.trim()) {
        params.push(`subject=${encodeURIComponent(content.email.subject.trim())}`);
      }
      if (content.email.body.trim()) {
        params.push(`body=${encodeURIComponent(content.email.body.trim())}`);
      }
      return params.length ? `mailto:${to}?${params.join('&')}` : `mailto:${to}`;
    }

    case 'phone': {
      const cleaned = content.phone.phone.replace(/[^\d+]/g, '');
      return cleaned ? `tel:${cleaned}` : '';
    }

    case 'sms': {
      const cleaned = content.sms.phone.replace(/[^\d+]/g, '');
      if (!cleaned) return '';
      return `SMSTO:${cleaned}:${content.sms.message}`;
    }

    case 'location': {
      const lat = content.location.lat.trim();
      const lng = content.location.lng.trim();
      if (!lat || !lng) return '';
      if (content.location.format === 'geo') {
        const label = content.location.label.trim();
        return label
          ? `geo:${lat},${lng}?q=${lat},${lng}(${encodeURIComponent(label)})`
          : `geo:${lat},${lng}`;
      }
      return `https://maps.google.com/?q=${encodeURIComponent(`${lat},${lng}`)}`;
    }

    case 'social':
      return formatSocialPayload(
        content.social.platform,
        content.social.handle,
        content.social.amount,
      );
  }
}

export function getPayloadSummaryLabel(
  type: QrContentType,
  content: ContentState,
  linkTreeName: string,
): string {
  switch (type) {
    case 'url':
      return content.url.url.trim() || 'URL';
    case 'linktree':
      return linkTreeName.trim() ? `Link Tree · ${linkTreeName.trim()}` : 'Link Tree';
    case 'wifi':
      return content.wifi.ssid.trim() ? `Wi-Fi · ${content.wifi.ssid.trim()}` : 'Wi-Fi';
    case 'vcard': {
      const name = `${content.vcard.firstName} ${content.vcard.lastName}`.trim();
      return name || content.vcard.organization.trim() || 'Contact';
    }
    case 'whatsapp':
      return content.whatsapp.phone.trim() ? `WhatsApp · ${content.whatsapp.phone.trim()}` : 'WhatsApp';
    case 'event':
      return content.event.title.trim() || 'Calendar Event';
    case 'email':
      return content.email.to.trim() || 'Email';
    case 'phone':
      return content.phone.phone.trim() || 'Phone';
    case 'sms':
      return content.sms.phone.trim() ? `SMS · ${content.sms.phone.trim()}` : 'SMS';
    case 'location':
      return content.location.label.trim() || `${content.location.lat}, ${content.location.lng}`;
    case 'social':
      return content.social.handle.trim()
        ? `${content.social.platform} · ${content.social.handle.trim()}`
        : content.social.platform;
    case 'text':
      return content.text.text.slice(0, 32) || 'Text';
  }
}

export function detectPayloadType(raw: string): { label: string; isUrl: boolean } {
  const s = raw.trim();
  if (/^WIFI:/i.test(s)) return { label: 'Wi-Fi Network', isUrl: false };
  if (/^BEGIN:VCARD/i.test(s)) return { label: 'Contact (vCard)', isUrl: false };
  if (/^BEGIN:VEVENT/i.test(s)) return { label: 'Calendar Event', isUrl: false };
  if (/^mailto:/i.test(s)) return { label: 'Email', isUrl: true };
  if (/^tel:/i.test(s)) return { label: 'Phone Number', isUrl: true };
  if (/^SMSTO:/i.test(s) || /^sms:/i.test(s)) return { label: 'SMS Message', isUrl: false };
  if (/^geo:/i.test(s)) return { label: 'Geo Location', isUrl: false };
  if (/^https?:\/\/wa\.me\//i.test(s)) return { label: 'WhatsApp', isUrl: true };
  if (/\/t#[A-Za-z0-9_-]+/.test(s)) return { label: 'Qraft Link Tree', isUrl: true };
  if (/^(bitcoin|ethereum):/i.test(s)) return { label: 'Crypto Payment', isUrl: false };
  if (/^https?:\/\//i.test(s)) return { label: 'Website URL', isUrl: true };
  return { label: 'Plain Text', isUrl: false };
}

export const DEFAULT_CONTENT_STATE: ContentState = {
  url: { url: 'https://qraft.vercel.app' },
  text: { text: '' },
  wifi: { ssid: '', password: '', encryption: 'WPA', hidden: false },
  vcard: {
    firstName: '',
    lastName: '',
    organization: '',
    title: '',
    phone: '',
    mobile: '',
    email: '',
    website: '',
    street: '',
    city: '',
    country: '',
    note: '',
  },
  whatsapp: { phone: '', message: '' },
  event: {
    title: '',
    location: '',
    start: '',
    end: '',
    allDay: false,
    description: '',
  },
  email: { to: '', subject: '', body: '' },
  phone: { phone: '' },
  sms: { phone: '', message: '' },
  location: { lat: '', lng: '', label: '', format: 'maps' },
  social: { platform: 'instagram', handle: '', amount: '' },
};
