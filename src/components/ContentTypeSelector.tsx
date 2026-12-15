import { useEffect, useRef, useState } from 'react';
import {
  AtSign,
  Calendar,
  ChevronDown,
  Contact,
  FileText,
  Globe,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Wifi,
} from 'lucide-react';
import type { QrContentType } from '../types/qr';

interface ContentTypeSelectorProps {
  value: QrContentType;
  onChange: (type: QrContentType) => void;
}

const PRIMARY_TYPES: { id: QrContentType; label: string; icon: typeof Globe }[] = [
  { id: 'url', label: 'URL', icon: Globe },
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { id: 'vcard', label: 'Contact', icon: Contact },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'linktree', label: 'Link Tree', icon: Link2 },
];

const MORE_TYPES: { id: QrContentType; label: string; hint: string; icon: typeof Globe }[] = [
  { id: 'event', label: 'Event', hint: 'Calendar invite', icon: Calendar },
  { id: 'text', label: 'Text', hint: 'Plain text or note', icon: FileText },
  { id: 'email', label: 'Email', hint: 'Pre-filled mailto', icon: Mail },
  { id: 'phone', label: 'Phone', hint: 'Tap to call', icon: Phone },
  { id: 'sms', label: 'SMS', hint: 'Pre-filled message', icon: MessageSquare },
  { id: 'location', label: 'Location', hint: 'Maps coordinates', icon: MapPin },
  { id: 'social', label: 'Social / Pay', hint: 'Profiles & payments', icon: AtSign },
];

export function ContentTypeSelector({ value, onChange }: ContentTypeSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeMore = MORE_TYPES.find((t) => t.id === value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative flex flex-wrap items-center gap-1.5">
      {PRIMARY_TYPES.map((item) => {
        const Icon = item.icon;
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onChange(item.id);
              setOpen(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              active
                ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span>{item.label}</span>
          </button>
        );
      })}

      {/* More Popover Trigger */}
      <div className="relative">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            activeMore
              ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
              : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
          }`}
        >
          {activeMore ? (
            <>
              <activeMore.icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>{activeMore.label}</span>
            </>
          ) : (
            <span>More</span>
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 opacity-70 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {open && (
          <div className="absolute left-0 z-30 mt-1.5 w-56 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-800 dark:bg-[#141416]">
            {MORE_TYPES.map((item) => {
              const Icon = item.icon;
              const active = value === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChange(item.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    active
                      ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/80'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium">{item.label}</div>
                    <div className={`text-[10px] ${active ? 'opacity-75' : 'text-zinc-400'}`}>
                      {item.hint}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
