# Qraft

Free QR codes and link pages, with no account. Live at https://qraft-zeta.vercel.app

## Link page (`/links`)

- One screen with Links, Design and Publish, and a live phone preview next to it. Tap anything in the preview to edit it.
- Paste one link or a whole list: the icon and name are filled in. Drag to reorder, hide, duplicate, undo.
- Headings, social icons, YouTube and Spotify players, a save-contact button, and links that show only between two dates.
- Arabic pages run right to left with Arabic fonts and templates.
- Saves on the device after every change.
- Publish to `/p/<name>`, or share a `/t#...` link that holds the whole page and needs no server.
- Views and clicks as daily totals. Nothing about visitors is stored.

## QR code (`/`)

- Links, Wi-Fi, contacts, WhatsApp, events, text, email, phone, SMS, location and social or payment links.
- Colors, gradients, shapes, logos, frames, transparent background. PNG, SVG, WebP and PDF.
- Each code is read back before you download it, to check that it scans.
- Many codes at once from a list or CSV, and a reader for existing codes.

## Development

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```

`npm run dev` uses the live Supabase project unless `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are set, so publishing from it creates a real page.

## Code

| Path | What is there |
|---|---|
| `src/features/links` | The link page editor; `page/` is what visitors see, `design/` the Design tab |
| `src/features/qr` | The QR code section |
| `src/lib` | Logic without UI: link format, scheduling, drafts, undo, stats, QR rendering |
| `src/ui` | Shared controls |
| `api/page.ts` | Serves `/p/<name>` with the owner's name, bio and photo for WhatsApp and other previews |
| `supabase/qraft-stats.sql` | Run once in the Supabase SQL editor to switch on view and click counts |

Links and codes already shared must keep opening. `src/lib/link-tree.test.ts` checks this against links made by the first version; do not regenerate those fixtures.
