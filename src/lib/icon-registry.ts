export interface VectorIconDef {
  id: string;
  label: string;
  /** Raw SVG inner elements in a 24x24 viewBox (stroke-based, currentColor) */
  svg: string;
}

export const VECTOR_ICONS: VectorIconDef[] = [
  {
    id: 'link',
    label: 'Link',
    svg: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  },
  {
    id: 'globe',
    label: 'Website',
    svg: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  },
  {
    id: 'wifi',
    label: 'Wi-Fi',
    svg: '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    svg: '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    svg: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    svg: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>',
  },
  {
    id: 'discord',
    label: 'Discord',
    svg: '<path d="M8.5 14.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"/><path d="M15.5 14.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"/><path d="M18.5 6.5A15 15 0 0 0 14.8 5l-.4.8a14 14 0 0 0-4.8 0L9.2 5A15 15 0 0 0 5.5 6.5C3.2 10 2.5 13.4 2.8 16.8A15 15 0 0 0 7.4 19l1-1.6a10 10 0 0 1-1.6-.8l.4-.3a11 11 0 0 0 9.6 0l.4.3a10 10 0 0 1-1.6.8l1 1.6a15 15 0 0 0 4.6-2.2c.4-3.9-.6-7.3-2.7-10.3Z"/>',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    svg: '<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>',
  },
  {
    id: 'x',
    label: 'X / Twitter',
    svg: '<path d="M4 4l11.733 16h4.267l-11.733 -16z"/><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"/>',
  },
  {
    id: 'threads',
    label: 'Threads',
    svg: '<path d="M19 12a7 7 0 1 0-2.5 5.4"/><path d="M16 12a4 4 0 1 1-4-4c1.8 0 3 1.2 3 3.2v1.3a2 2 0 0 0 4 0V12"/>',
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    svg: '<path d="M12 3c-3 0-5 2.2-5 5.2v2.1c-.4.2-1 .3-1.5.2-.4 0-.7.3-.6.7.2.7 1.1 1 1.9 1.2-.3 1.5-1.4 3.1-3.3 3.7-.4.1-.5.6-.2.9.6.6 1.8.8 2.8.9.3.6.7 1.2 1.4 1.3 1 .1 1.9-.6 4.5-.6s3.5.7 4.5.6c.7-.1 1.1-.7 1.4-1.3 1-.1 2.2-.3 2.8-.9.3-.3.2-.8-.2-.9-1.9-.6-3-2.2-3.3-3.7.8-.2 1.7-.5 1.9-1.2.1-.4-.2-.7-.6-.7-.5.1-1.1 0-1.5-.2V8.2C17 5.2 15 3 12 3Z"/>',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    svg: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  },
  {
    id: 'github',
    label: 'GitHub',
    svg: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    svg: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
  },
  {
    id: 'twitch',
    label: 'Twitch',
    svg: '<path d="M21 2H3v16h5v4l4-4h5l4-4V2Z"/><path d="M11 11V7"/><path d="M16 11V7"/>',
  },
  {
    id: 'spotify',
    label: 'Spotify',
    svg: '<circle cx="12" cy="12" r="10"/><path d="M7.5 9.5a9.5 9.5 0 0 1 9 1"/><path d="M8.5 12.7a7.5 7.5 0 0 1 7 .8"/><path d="M9.5 15.8a5.5 5.5 0 0 1 5 .6"/>',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    svg: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    svg: '<circle cx="12" cy="12" r="10"/><path d="M10 17c.5-2 1-4.5 1.5-6.5"/><path d="M9.5 12.5c-.5-1.2-.2-2.8 1-3.6 1.5-1 3.8-.3 4.2 1.5.4 1.8-.5 3.6-2 3.8-1 .1-1.8-.5-1.6-1.5"/>',
  },
  {
    id: 'behance',
    label: 'Behance',
    svg: '<path d="M3 7h4.5a2.5 2.5 0 0 1 0 5H3V7Z"/><path d="M3 12h5a2.5 2.5 0 0 1 0 5H3v-5Z"/><path d="M15 9h5"/><path d="M14 14.5a3 3 0 1 1 6 0H14Z"/><path d="M14 14.5a3 3 0 0 0 5.5 1.6"/>',
  },
  {
    id: 'dribbble',
    label: 'Dribbble',
    svg: '<circle cx="12" cy="12" r="10"/><path d="M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94"/><path d="M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32"/><path d="M8.56 2.75c4.37 6 6 9.42 8 17.72"/>',
  },
  {
    id: 'instapay',
    label: 'InstaPay',
    svg: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  },
  {
    id: 'paypal',
    label: 'PayPal',
    svg: '<path d="M7 20 9.5 4H16a4 4 0 0 1 0 8h-4.5L10.5 20H7Z"/><path d="M11.5 16h3.5a3.5 3.5 0 0 0 0-7"/>',
  },
  {
    id: 'mail',
    label: 'Email',
    svg: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  },
  {
    id: 'phone',
    label: 'Phone',
    svg: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  },
  {
    id: 'map-pin',
    label: 'Location',
    svg: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  },
  {
    id: 'calendar',
    label: 'Event',
    svg: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  },
  {
    id: 'form',
    label: 'Form',
    svg: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h5"/>',
  },
  {
    id: 'download',
    label: 'Download',
    svg: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  },
  {
    id: 'store',
    label: 'Shop',
    svg: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  },
  {
    id: 'utensils',
    label: 'Menu',
    svg: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  },
  {
    id: 'coffee',
    label: 'Cafe',
    svg: '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  },
  {
    id: 'file',
    label: 'Document',
    svg: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  },
];

export function getVectorIcon(id: string): VectorIconDef {
  return VECTOR_ICONS.find((i) => i.id === id) ?? VECTOR_ICONS[0];
}
