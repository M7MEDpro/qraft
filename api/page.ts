import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Serves /p/<id>. WhatsApp and other apps read a shared link without running
 * scripts, so the owner's name, bio and photo are written into the HTML here.
 * Self-contained on purpose: it runs on Vercel, outside the Vite build.
 */
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://fbexkbsxtockidtuursn.supabase.co';
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_7WNgaJlq5x47y8s_WpnB0Q_FiZJicCt';

interface PageData {
  name?: unknown;
  bio?: unknown;
  avatarMode?: unknown;
  avatarValue?: unknown;
}

export interface PageMeta {
  title: string;
  description: string;
  url: string;
  image: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function injectMeta(html: string, meta: PageMeta): string {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const url = escapeHtml(meta.url);
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    '<meta property="og:type" content="profile" />',
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    '<meta name="twitter:card" content="summary" />',
    ...(meta.image ? [`<meta property="og:image" content="${escapeHtml(meta.image)}" />`] : []),
  ].join('\n    ');
  // Replacements are functions, so "$&" in a name stays plain text.
  return html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, () => '')
    .replace(/<meta\s+name="description"[\s\S]*?\/?>\s*/i, () => '')
    .replace('</head>', () => `  ${tags}\n  </head>`);
}

async function loadPage(id: string): Promise<PageData | null> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/qraft_get_tree`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    },
    body: JSON.stringify({ p_id: id }),
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`Supabase answered ${res.status}`);
  const rows = (await res.json()) as { data?: PageData }[];
  return rows[0]?.data ?? null;
}

const text = (val: unknown) => (typeof val === 'string' ? val.trim() : '');

function photo(page: PageData | null): string {
  return page?.avatarMode === 'image' ? text(page.avatarValue) : '';
}

export async function GET(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const id = (params.get('id') ?? '').trim().toLowerCase();
  // Only addresses Vercel provides, never the Host header, which a caller controls.
  const host =
    (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
    process.env.VERCEL_URL ||
    'qraft-zeta.vercel.app';
  const origin = `https://${host}`;
  const link = `${origin}/p/${encodeURIComponent(id)}`;

  if (params.has('photo')) {
    const match = photo(await loadPage(id).catch(() => null)).match(
      /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/,
    );
    if (!match) return new Response('Not found', { status: 404 });
    return new Response(new Uint8Array(Buffer.from(match[2], 'base64')), {
      headers: { 'Content-Type': match[1], 'Cache-Control': 'public, max-age=300, s-maxage=3600' },
    });
  }

  try {
    const [page, html] = await Promise.all([
      loadPage(id).catch(() => null),
      // The built page, packed with this function by includeFiles in vercel.json.
      readFile(join(process.cwd(), 'dist', 'index.html'), 'utf8'),
    ]);
    if (!html.includes('id="root"')) throw new Error('Unexpected page shell');

    const picture = photo(page);
    const body = page
      ? injectMeta(html, {
          title: text(page.name) || 'Links',
          description: text(page.bio) || 'All my links in one place',
          url: link,
          image: picture.startsWith('data:')
            ? `${origin}/api/page?photo=1&id=${encodeURIComponent(id)}`
            : /^https:\/\//.test(picture)
              ? picture
              : null,
        })
      : html;
    return new Response(body, {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' },
    });
  } catch {
    // The same page through the static app: no shared preview, but it always opens.
    return new Response(null, { status: 302, headers: { Location: `/t?p=${encodeURIComponent(id)}` } });
  }
}
