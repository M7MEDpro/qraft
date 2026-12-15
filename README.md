# Qraft — Free QR Code & Link Tree Studio

A clean, fast, 100% client-side QR code generator and zero-backend Link Tree studio built for designers, event teams, shops, and everyday use.

## Features

- **All QR Content Types**: URL, Link Tree, Wi-Fi, Contact (vCard 3.0), WhatsApp, Calendar Event (iCal/VEVENT), Plain Text, Email, Phone, SMS, Location (Google Maps / `geo:`), and Social / Payment links (Instagram, X, LinkedIn, GitHub, InstaPay, PayPal).
- **Full Design & Brand Control**:
  - **True Transparent PNG & Vector SVG** export (ideal for posters, flyers, Figma, and Illustrator).
  - Solid, Linear Gradient, and Radial Gradient foregrounds with Hex pickers, quick swatches, FG/BG swap, and independent corner finder colors.
  - 6 data module patterns (`Square`, `Rounded`, `Dots`, `Classy`, `Smooth`, `Diamond`), 5 outer finder styles, 4 inner finder styles, and adjustable quiet zone.
  - Custom logo upload (PNG/SVG/JPG), 18 built-in crisp vector icons, or monogram badges with automatic safe-zone dot clearing.
  - 6 print-ready frames (`Bottom Bar`, `Top Bar`, `Outline`, `Pill Badge`, `Print Card`) baked natively into SVG, PNG, WebP, and PDF exports.
- **Zero-Backend QR Link Tree (`/t`)**: Build a multi-link bio page compressed directly into the URL fragment (`fflate` deflate + base64url) — permanent, private, free forever, with live mobile preview.
- **Real-Time Scan Verification**: Every styled QR is live-decoded via `jsQR` alongside WCAG contrast checking to guarantee scannability before export.
- **Batch ZIP Generator**: Paste lines or import CSV to generate and download styled PNG/SVG QR codes in a single `.zip`.
- **QR Scanner / Verifier**: Drop, upload, or paste (`Ctrl+V`) any QR image to decode and load into the studio.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
