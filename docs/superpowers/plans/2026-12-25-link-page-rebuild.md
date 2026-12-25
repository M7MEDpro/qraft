# Link page rebuild: implementation plan

**Goal:** one-screen link page builder with Arabic pages, richer content, autosave and stats.
**Architecture:** pure logic in `src/lib` with tests; screens in `src/features/links` and
`src/features/qr`; shared controls in `src/ui`; one Vercel function in `api/`.
**Spec:** `docs/superpowers/specs/2026-12-25-link-page-rebuild-design.md`
**Execution:** natively in one session, a commit per task.

## Review focus

- Old encoded links with missing fields: must still render.
- Page data from the server with missing or wrong-typed fields: must not crash the page.
- Storage full or blocked: editing continues, and the interface says it is not saved.
- Mixed Arabic and English names: direction follows the first strong letter.
- Names containing HTML in shared previews: must be escaped.
- Stats functions not installed yet: visitor page unaffected, owner sees a setup message.

## Tasks

- [x] 1. Data model. `src/types/qr.ts`, `src/lib/link-tree.ts`, `src/lib/link-detect.ts`,
      `src/lib/link-page.ts`. Tests: old fixtures decode, round trip of new fields, detection,
      embeds, direction, schedule.
- [x] 2. Visitor page. `src/features/links/page/*`. Headings, socials, embeds, contact, RTL.
- [x] 3. Builder. `src/features/links/*` with Links, Design, Publish and phone preview;
      `src/lib/undo.ts`, `src/lib/draft.ts` with tests.
- [x] 4. Shared preview and stats. `api/page.ts`, `vercel.json`, `src/lib/stats.ts`,
      `supabase/qraft-stats.sql`, tested against PGlite.
- [x] 5. QR section. Visual presets, mobile bar, remove the duplicate Link Tree type.
- [x] 6. Check in the browser on desktop and mobile, tests, lint, build.
