# Qraft link page rebuild: design

Approved in conversation on 2026-12-25.

## Why

Building a link page is spread over three places (form, full-screen design editor,
hidden preview tab), unsaved work is lost on refresh, and pages have no Arabic
support. Competitors keep branding, history and styling behind paid plans, and some
QR services stop codes after a trial. Qraft stays free, needs no account, and codes
never stop.

## Goals

1. One screen for the link page: Links, Design and Publish tabs beside a live phone preview.
2. Fast adding: paste a link and get its icon and name; drag to reorder; hide, duplicate, undo.
3. Richer content: section headings, a row of social icons, YouTube and Spotify, save-contact
   button, links with start and end times.
4. Visitor page in Arabic: right-to-left layout, Arabic fonts, new templates. The tool stays in English.
5. Autosave on the device. Shared links show the page owner's name and bio.
6. Views and clicks with no personal tracking. The owner runs one SQL file in Supabase.
7. QR section: visual presets, preview always reachable on mobile, fewer choices up front.
8. Large files split up; tests for the sensitive parts.

## Constraints

- Every existing `/t#...`, `/p/<id>`, `/?edit=&key=` and `/?editTree=` link keeps working.
- Printed QR codes keep decoding to the same page.
- No push and no deploy without the owner's approval.
- The Supabase table layout is unknown. New SQL may only rely on the existing functions
  `qraft_get_tree` and `qraft_update_tree`.

## Non-goals

Accounts, custom domains, payments, email capture, a translated tool interface.

## Approaches

- **Extend the wire format in place (chosen).** New fields go in one optional object at the
  end of each link and in new optional top-level keys. Old links decode unchanged.
- New v3 format: cleaner, but two decoders to maintain for no visible gain.
- Accounts and a full backend: closest to Linktree, but loses the no-account advantage.

## Builder's calls

- Hidden links are left out of `/t#` links, so they are not readable there. On published pages
  the data does contain them, and the interface says hidden is not secret.
- The private edit key moves from the query string to the URL fragment, so it stays out of
  server logs. Old edit links still open.
- YouTube loads only after a tap. Counts are daily totals per page and link, nothing per visitor.
