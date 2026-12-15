import { useRef, useState } from 'react';
import { ChevronDown, FileSpreadsheet, Layers, Plus, X } from 'lucide-react';
import type { BatchLinkItem, ContentState, QrContentType, SocialPlatform } from '../types/qr';

interface ContentFormProps {
  type: QrContentType;
  content: ContentState;
  onChange: <K extends keyof ContentState>(key: K, patch: Partial<ContentState[K]>) => void;
  batchEnabled: boolean;
  batchItems: BatchLinkItem[];
  activeBatchIndex: number;
  onToggleBatch: (enabled: boolean) => void;
  onChangeBatchItems: (items: BatchLinkItem[]) => void;
  onSelectBatchIndex: (idx: number) => void;
}

const inputCls =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400';

const labelCls = 'mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400';

const SOCIAL_PLATFORMS: { id: SocialPlatform; label: string; placeholder: string; hasAmount?: boolean }[] = [
  { id: 'instagram', label: 'Instagram', placeholder: 'username' },
  { id: 'x', label: 'X / Twitter', placeholder: 'handle' },
  { id: 'linkedin', label: 'LinkedIn', placeholder: 'username' },
  { id: 'youtube', label: 'YouTube', placeholder: 'channel' },
  { id: 'tiktok', label: 'TikTok', placeholder: 'username' },
  { id: 'github', label: 'GitHub', placeholder: 'username' },
  { id: 'telegram', label: 'Telegram', placeholder: 'username' },
  { id: 'facebook', label: 'Facebook', placeholder: 'page-or-username' },
  { id: 'instapay', label: 'InstaPay', placeholder: 'username@instapay or ipn.eg link' },
  { id: 'paypal', label: 'PayPal.me', placeholder: 'username', hasAmount: true },
];

export function ContentForm({
  type,
  content,
  onChange,
  batchEnabled,
  batchItems,
  activeBatchIndex,
  onToggleBatch,
  onChangeBatchItems,
  onSelectBatchIndex,
}: ContentFormProps) {
  const [showMoreVcard, setShowMoreVcard] = useState(false);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const handleCsvUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const parsed: BatchLinkItem[] = reader.result
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, idx) => {
          const commaIdx = line.indexOf(',');
          if (commaIdx > 0 && commaIdx < line.length - 1) {
            const left = line.slice(0, commaIdx).trim().replace(/^"|"$/g, '');
            const right = line.slice(commaIdx + 1).trim().replace(/^"|"$/g, '');
            if (idx === 0 && /^(label|name|title)$/i.test(left) && /^(url|content|data|link)$/i.test(right)) {
              return null;
            }
            return { id: `csv-${Date.now()}-${idx}`, label: left, url: right };
          }
          return { id: `csv-${Date.now()}-${idx}`, label: '', url: line };
        })
        .filter((item): item is BatchLinkItem => Boolean(item && item.url));

      if (parsed.length >= 2) {
        onChangeBatchItems(parsed);
        onSelectBatchIndex(0);
      } else if (parsed.length === 1) {
        onChangeBatchItems([
          parsed[0],
          { id: `b-${Date.now()}-2`, label: '', url: '' },
        ]);
        onSelectBatchIndex(0);
      }
    };
    reader.readAsText(file);
  };

  switch (type) {
    case 'url': {
      if (!batchEnabled) {
        return (
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400" htmlFor="qr-url">
                Link or Website
              </label>
              <button
                type="button"
                onClick={() => onToggleBatch(true)}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:bg-white hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <Layers className="h-3 w-3" />
                Batch
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="qr-url"
                type="url"
                className={inputCls}
                placeholder="https://yourwebsite.com"
                value={content.url.url}
                onChange={(e) => onChange('url', { url: e.target.value })}
              />
              <button
                type="button"
                onClick={() => onToggleBatch(true)}
                title="Add another link (Batch mode)"
                aria-label="Add another link (Batch mode)"
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      }

      const filledCount = batchItems.filter((i) => i.url.trim()).length;

      return (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              <Layers className="h-3.5 w-3.5 text-zinc-500" />
              Batch Links ({filledCount})
            </span>
            <div className="flex items-center gap-1.5">
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv,.txt"
                className="hidden"
                onChange={(e) => handleCsvUpload(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => csvInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100"
              >
                <FileSpreadsheet className="h-3 w-3" />
                CSV
              </button>
              <button
                type="button"
                onClick={() => onToggleBatch(false)}
                className="rounded-md px-2 py-0.5 text-[11px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                Single link
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {batchItems.map((item, idx) => {
              const isActive = idx === activeBatchIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectBatchIndex(idx)}
                  className={`flex items-center gap-1.5 rounded-lg border p-1.5 transition-colors ${
                    isActive
                      ? 'border-zinc-900 bg-zinc-50/90 dark:border-zinc-500 dark:bg-zinc-900/70'
                      : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectBatchIndex(idx)}
                    title={`Preview QR #${idx + 1}`}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-semibold transition-colors ${
                      isActive
                        ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}
                  >
                    {idx + 1}
                  </button>
                  <input
                    type="url"
                    placeholder={`https://example.com/link-${idx + 1}`}
                    value={item.url}
                    onFocus={() => onSelectBatchIndex(idx)}
                    onChange={(e) => {
                      const next = batchItems.map((b, i) =>
                        i === idx ? { ...b, url: e.target.value } : b,
                      );
                      onChangeBatchItems(next);
                    }}
                    className="min-w-0 flex-1 bg-transparent px-2 py-1 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
                  />
                  <input
                    type="text"
                    placeholder="filename"
                    value={item.label}
                    onFocus={() => onSelectBatchIndex(idx)}
                    onChange={(e) => {
                      const next = batchItems.map((b, i) =>
                        i === idx ? { ...b, label: e.target.value } : b,
                      );
                      onChangeBatchItems(next);
                    }}
                    className="hidden w-24 rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-[11px] text-zinc-700 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none sm:block dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                  />
                  {batchItems.length > 2 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const next = batchItems.filter((_, i) => i !== idx);
                        onChangeBatchItems(next);
                        if (activeBatchIndex >= next.length) {
                          onSelectBatchIndex(Math.max(0, next.length - 1));
                        }
                      }}
                      title="Remove link"
                      className="rounded p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-red-600 dark:hover:bg-zinc-800 dark:hover:text-red-400"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              const next = [
                ...batchItems,
                { id: `b-${Date.now()}-${batchItems.length + 1}`, url: '', label: '' },
              ];
              onChangeBatchItems(next);
              onSelectBatchIndex(next.length - 1);
            }}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 py-2 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-500 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:text-zinc-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add link
          </button>
        </div>
      );
    }

    case 'text':
      return (
        <div>
          <label className={labelCls} htmlFor="qr-text">
            Plain Text
          </label>
          <textarea
            id="qr-text"
            rows={3}
            className={inputCls}
            placeholder="Enter text, promo code, or note..."
            value={content.text.text}
            onChange={(e) => onChange('text', { text: e.target.value })}
          />
        </div>
      );

    case 'wifi':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="wifi-ssid">
                Network Name (SSID)
              </label>
              <input
                id="wifi-ssid"
                type="text"
                className={inputCls}
                placeholder="Cafe_Guest_5G"
                value={content.wifi.ssid}
                onChange={(e) => onChange('wifi', { ssid: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="wifi-enc">
                Security
              </label>
              <select
                id="wifi-enc"
                className={inputCls}
                value={content.wifi.encryption}
                onChange={(e) =>
                  onChange('wifi', { encryption: e.target.value as ContentState['wifi']['encryption'] })
                }
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None (Open)</option>
              </select>
            </div>
          </div>

          {content.wifi.encryption !== 'nopass' && (
            <div>
              <label className={labelCls} htmlFor="wifi-pass">
                Password
              </label>
              <input
                id="wifi-pass"
                type="text"
                className={inputCls}
                placeholder="Enter Wi-Fi password"
                value={content.wifi.password}
                onChange={(e) => onChange('wifi', { password: e.target.value })}
              />
            </div>
          )}

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <input
              type="checkbox"
              checked={content.wifi.hidden}
              onChange={(e) => onChange('wifi', { hidden: e.target.checked })}
              className="h-3.5 w-3.5 rounded border-zinc-300 accent-zinc-950 dark:accent-zinc-100"
            />
            Hidden network
          </label>
        </div>
      );

    case 'vcard':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="vc-fn">
                First Name
              </label>
              <input
                id="vc-fn"
                type="text"
                className={inputCls}
                placeholder="Alex"
                value={content.vcard.firstName}
                onChange={(e) => onChange('vcard', { firstName: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="vc-ln">
                Last Name
              </label>
              <input
                id="vc-ln"
                type="text"
                className={inputCls}
                placeholder="Morgan"
                value={content.vcard.lastName}
                onChange={(e) => onChange('vcard', { lastName: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="vc-mobile">
                Mobile Phone
              </label>
              <input
                id="vc-mobile"
                type="tel"
                className={inputCls}
                placeholder="+20 100 000 0000"
                value={content.vcard.mobile}
                onChange={(e) => onChange('vcard', { mobile: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="vc-email">
                Email
              </label>
              <input
                id="vc-email"
                type="email"
                className={inputCls}
                placeholder="alex@example.com"
                value={content.vcard.email}
                onChange={(e) => onChange('vcard', { email: e.target.value })}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowMoreVcard((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${showMoreVcard ? 'rotate-180' : ''}`}
            />
            {showMoreVcard ? 'Hide extra details' : 'More contact details (company, website, city)'}
          </button>

          {showMoreVcard && (
            <div className="space-y-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls} htmlFor="vc-org">
                    Organization / Company
                  </label>
                  <input
                    id="vc-org"
                    type="text"
                    className={inputCls}
                    placeholder="Studio Co."
                    value={content.vcard.organization}
                    onChange={(e) => onChange('vcard', { organization: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="vc-title">
                    Role / Title
                  </label>
                  <input
                    id="vc-title"
                    type="text"
                    className={inputCls}
                    placeholder="Design Lead"
                    value={content.vcard.title}
                    onChange={(e) => onChange('vcard', { title: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls} htmlFor="vc-web">
                    Website
                  </label>
                  <input
                    id="vc-web"
                    type="url"
                    className={inputCls}
                    placeholder="https://example.com"
                    value={content.vcard.website}
                    onChange={(e) => onChange('vcard', { website: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor="vc-city">
                    City & Country
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      id="vc-city"
                      type="text"
                      className={inputCls}
                      placeholder="Cairo"
                      value={content.vcard.city}
                      onChange={(e) => onChange('vcard', { city: e.target.value })}
                    />
                    <input
                      type="text"
                      className={inputCls}
                      placeholder="Egypt"
                      value={content.vcard.country}
                      onChange={(e) => onChange('vcard', { country: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );

    case 'whatsapp':
      return (
        <div className="space-y-3">
          <div>
            <label className={labelCls} htmlFor="wa-phone">
              Phone Number (with country code)
            </label>
            <input
              id="wa-phone"
              type="tel"
              className={inputCls}
              placeholder="+20 100 123 4567"
              value={content.whatsapp.phone}
              onChange={(e) => onChange('whatsapp', { phone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="wa-msg">
              Pre-filled Message (optional)
            </label>
            <input
              id="wa-msg"
              type="text"
              className={inputCls}
              placeholder="Hi! I scanned your QR code..."
              value={content.whatsapp.message}
              onChange={(e) => onChange('whatsapp', { message: e.target.value })}
            />
          </div>
        </div>
      );

    case 'event':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="ev-title">
                Event Title
              </label>
              <input
                id="ev-title"
                type="text"
                className={inputCls}
                placeholder="Annual Tech Summit"
                value={content.event.title}
                onChange={(e) => onChange('event', { title: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="ev-loc">
                Location / Venue
              </label>
              <input
                id="ev-loc"
                type="text"
                className={inputCls}
                placeholder="Main Auditorium"
                value={content.event.location}
                onChange={(e) => onChange('event', { location: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="ev-start">
                Starts
              </label>
              <input
                id="ev-start"
                type={content.event.allDay ? 'date' : 'datetime-local'}
                className={inputCls}
                value={content.event.start}
                onChange={(e) => onChange('event', { start: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="ev-end">
                Ends
              </label>
              <input
                id="ev-end"
                type={content.event.allDay ? 'date' : 'datetime-local'}
                className={inputCls}
                value={content.event.end}
                onChange={(e) => onChange('event', { end: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
              <input
                type="checkbox"
                checked={content.event.allDay}
                onChange={(e) => onChange('event', { allDay: e.target.checked })}
                className="h-3.5 w-3.5 rounded border-zinc-300 accent-zinc-950 dark:accent-zinc-100"
              />
              All-day event
            </label>
          </div>

          <div>
            <label className={labelCls} htmlFor="ev-desc">
              Description (optional)
            </label>
            <input
              id="ev-desc"
              type="text"
              className={inputCls}
              placeholder="Doors open at 9:30 AM"
              value={content.event.description}
              onChange={(e) => onChange('event', { description: e.target.value })}
            />
          </div>
        </div>
      );

    case 'email':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="em-to">
                Recipient Email
              </label>
              <input
                id="em-to"
                type="email"
                className={inputCls}
                placeholder="hello@company.com"
                value={content.email.to}
                onChange={(e) => onChange('email', { to: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="em-sub">
                Subject (optional)
              </label>
              <input
                id="em-sub"
                type="text"
                className={inputCls}
                placeholder="Inquiry"
                value={content.email.subject}
                onChange={(e) => onChange('email', { subject: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className={labelCls} htmlFor="em-body">
              Message (optional)
            </label>
            <textarea
              id="em-body"
              rows={2}
              className={inputCls}
              placeholder="Write a pre-filled email body..."
              value={content.email.body}
              onChange={(e) => onChange('email', { body: e.target.value })}
            />
          </div>
        </div>
      );

    case 'phone':
      return (
        <div>
          <label className={labelCls} htmlFor="ph-num">
            Phone Number
          </label>
          <input
            id="ph-num"
            type="tel"
            className={inputCls}
            placeholder="+1 555 010 9988"
            value={content.phone.phone}
            onChange={(e) => onChange('phone', { phone: e.target.value })}
          />
        </div>
      );

    case 'sms':
      return (
        <div className="space-y-3">
          <div>
            <label className={labelCls} htmlFor="sms-phone">
              Phone Number
            </label>
            <input
              id="sms-phone"
              type="tel"
              className={inputCls}
              placeholder="+1 555 010 9988"
              value={content.sms.phone}
              onChange={(e) => onChange('sms', { phone: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="sms-msg">
              Message
            </label>
            <input
              id="sms-msg"
              type="text"
              className={inputCls}
              placeholder="Pre-filled SMS text..."
              value={content.sms.message}
              onChange={(e) => onChange('sms', { message: e.target.value })}
            />
          </div>
        </div>
      );

    case 'location':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="loc-lat">
                Latitude
              </label>
              <input
                id="loc-lat"
                type="text"
                className={`${inputCls} font-mono`}
                placeholder="30.0444"
                value={content.location.lat}
                onChange={(e) => onChange('location', { lat: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="loc-lng">
                Longitude
              </label>
              <input
                id="loc-lng"
                type="text"
                className={`${inputCls} font-mono`}
                placeholder="31.2357"
                value={content.location.lng}
                onChange={(e) => onChange('location', { lng: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="loc-label">
                Place Label (optional)
              </label>
              <input
                id="loc-label"
                type="text"
                className={inputCls}
                placeholder="Downtown Storefront"
                value={content.location.label}
                onChange={(e) => onChange('location', { label: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="loc-fmt">
                Link Format
              </label>
              <select
                id="loc-fmt"
                className={inputCls}
                value={content.location.format}
                onChange={(e) =>
                  onChange('location', { format: e.target.value as 'maps' | 'geo' })
                }
              >
                <option value="maps">Google Maps URL</option>
                <option value="geo">Native geo: URI</option>
              </select>
            </div>
          </div>
        </div>
      );

    case 'social': {
      const current =
        SOCIAL_PLATFORMS.find((p) => p.id === content.social.platform) ?? SOCIAL_PLATFORMS[0];
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="soc-plat">
                Platform / Payment
              </label>
              <select
                id="soc-plat"
                className={inputCls}
                value={content.social.platform}
                onChange={(e) =>
                  onChange('social', { platform: e.target.value as SocialPlatform })
                }
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls} htmlFor="soc-handle">
                {current.id === 'instapay'
                  ? 'InstaPay Link or Handle'
                  : 'Username / Handle'}
              </label>
              <input
                id="soc-handle"
                type="text"
                className={inputCls}
                placeholder={current.placeholder}
                value={content.social.handle}
                onChange={(e) => onChange('social', { handle: e.target.value })}
              />
            </div>
          </div>

          {current.hasAmount && (
            <div>
              <label className={labelCls} htmlFor="soc-amount">
                Amount (optional)
              </label>
              <input
                id="soc-amount"
                type="text"
                className={`${inputCls} font-mono`}
                placeholder={current.id === 'paypal' ? '25USD' : '0.01'}
                value={content.social.amount}
                onChange={(e) => onChange('social', { amount: e.target.value })}
              />
            </div>
          )}
        </div>
      );
    }

    case 'linktree':
      return null;
  }
}
