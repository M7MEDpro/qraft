import { X } from 'lucide-react';
import type { LinkTreeSocial } from '../../types/qr';
import { getVectorIcon } from '../../lib/icon-registry';
import { createId, detectLink } from '../../lib/link-detect';
import { iconButton, inputClass } from '../../ui/controls';
import { VectorIcon } from '../../ui/VectorIcon';

/** Where a bare username leads for each network. */
const NETWORKS: [icon: string, prefix: string][] = [
  ['instagram', 'https://instagram.com/'],
  ['whatsapp', 'https://wa.me/'],
  ['facebook', 'https://facebook.com/'],
  ['tiktok', 'https://tiktok.com/@'],
  ['youtube', 'https://youtube.com/@'],
  ['x', 'https://x.com/'],
  ['linkedin', 'https://linkedin.com/in/'],
  ['telegram', 'https://t.me/'],
  ['snapchat', 'https://snapchat.com/add/'],
  ['threads', 'https://threads.net/@'],
  ['github', 'https://github.com/'],
  ['behance', 'https://behance.net/'],
  ['mail', ''],
  ['phone', ''],
];

function complete(icon: string, raw: string): string {
  const text = raw.trim();
  const prefix = NETWORKS.find(([id]) => id === icon)?.[1];
  if (!text || !prefix || /[/:]/.test(text)) return text;
  if (icon === 'whatsapp') return prefix + text.replace(/\D/g, '');
  // "name.com" is an address; "first.last" is a username.
  if (/\.(com|net|org|me|eg|io)$/i.test(text)) return text;
  return prefix + text.replace(/^@/, '');
}

interface SocialsEditorProps {
  socials: LinkTreeSocial[];
  onChange: (next: LinkTreeSocial[]) => void;
}

export function SocialsEditor({ socials, onChange }: SocialsEditorProps) {
  const unused = NETWORKS.filter(([icon]) => !socials.some((s) => s.icon === icon));
  const patch = (id: string, next: Partial<LinkTreeSocial>) =>
    onChange(socials.map((s) => (s.id === id ? { ...s, ...next } : s)));

  return (
    <div>
      <h3 className="mb-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">Social icons</h3>
      {socials.length > 0 && (
        <ul className="mb-2 space-y-1.5">
          {socials.map((social) => {
            const label = getVectorIcon(social.icon).label;
            return (
              <li key={social.id} className="flex items-center gap-2">
                <VectorIcon id={social.icon} className="h-5 w-5 shrink-0" />
                <input
                  aria-label={label}
                  dir="ltr"
                  autoFocus={!social.url}
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={social.icon === 'mail' ? 'you@example.com' : social.icon === 'phone' || social.icon === 'whatsapp' ? '+20 100 000 0000' : `${label} username or link`}
                  value={social.url}
                  onChange={(e) => patch(social.id, { url: e.target.value })}
                  onBlur={() => {
                    const url = complete(social.icon, social.url);
                    const found = /[/]/.test(url) ? detectLink(url).icon : social.icon;
                    patch(social.id, { url, icon: found === 'globe' || found === 'link' ? social.icon : found });
                  }}
                  className={inputClass}
                />
                <button
                  type="button"
                  aria-label={`Remove ${label}`}
                  onClick={() => onChange(socials.filter((s) => s.id !== social.id))}
                  className={iconButton}
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex flex-wrap gap-1">
        {unused.map(([icon]) => (
          <button
            key={icon}
            type="button"
            title={`Add ${getVectorIcon(icon).label}`}
            aria-label={`Add ${getVectorIcon(icon).label}`}
            onClick={() => onChange([...socials, { id: createId('s'), icon, url: '' }])}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-dashed border-zinc-300 text-zinc-600 transition-colors hover:border-zinc-950 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-300 dark:hover:text-zinc-50"
          >
            <VectorIcon id={icon} className="h-[18px] w-[18px]" />
          </button>
        ))}
      </div>
    </div>
  );
}
