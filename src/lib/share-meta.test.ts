// @vitest-environment node
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { GET, injectMeta } from '../../api/page';

const readFile = vi.hoisted(() => vi.fn());
vi.mock('node:fs/promises', () => ({ readFile, default: { readFile } }));

const shell = readFileSync('index.html', 'utf8');
const page = { name: 'منى "$&" <script>', bio: 'مصممة', avatarMode: 'image', avatarValue: 'data:image/png;base64,AAAA' };
const mock = (data: unknown, shellOk = true) => {
  vi.stubGlobal('fetch', async () => Response.json(data ? [{ data }] : []));
  if (shellOk) readFile.mockResolvedValue(shell);
  else readFile.mockRejectedValue(new Error('missing'));
};
const get = (query: string) => GET(new Request(`https://x.test/api/page?${query}`));

afterEach(() => vi.unstubAllGlobals());

it('replaces the title once and escapes what the owner typed', () => {
  const html = injectMeta(shell, { title: page.name, description: 'd', url: 'https://a.b/p/m', image: null });
  expect(html.match(/<title>/g)).toHaveLength(1);
  expect(html).toContain('<title>منى &quot;$&amp;&quot; &lt;script&gt;</title>');
  expect(html.match(/name="description"/g)).toHaveLength(1);
  expect(html).toContain('id="root"');
});

it('serves the owner name, bio and photo', async () => {
  mock(page);
  const html = await (await get('id=mona')).text();
  expect(html).toContain('og:description" content="مصممة"');
  expect(html).toContain('/api/page?photo=1&amp;id=mona');
  const image = await get('id=mona&photo=1');
  expect(image.headers.get('content-type')).toBe('image/png');
});

it('still opens the page when something is down', async () => {
  mock(null);
  expect((await get('id=none')).status).toBe(200);
  mock(page, false);
  const res = await get('id=mona');
  expect(res.status).toBe(302);
  expect(res.headers.get('location')).toBe('/t?p=mona');
});
