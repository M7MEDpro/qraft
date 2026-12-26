import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadDraft, saveDraft } from './draft';
import { detectLink, parsePastedLinks, retargetLink } from './link-detect';
import { buildContactCard, parseEmbed, resolveDirection, visibleItems } from './link-page';
import { DEFAULT_LINK_TREE } from './link-tree';
import { startUndo, undoReducer } from './undo';

const page = (patch: object) => ({ ...DEFAULT_LINK_TREE, links: [], bio: '', ...patch });

it('follows the first letter for direction, unless told otherwise', () => {
  expect(resolveDirection(page({ name: '123 محمد Badawy' }))).toBe('rtl');
  expect(resolveDirection(page({ name: 'Mona منى' }))).toBe('ltr');
  expect(resolveDirection(page({ name: '', bio: 'مصمم' }))).toBe('rtl');
  expect(resolveDirection(page({ name: 'محمد', dir: 'ltr' }))).toBe('ltr');
  expect(resolveDirection(page({ name: '' }))).toBe('ltr');
});

it('shows scheduled items only inside their window', () => {
  const link = { id: 'a', title: 'Sale', url: 'a.com', icon: 'link' };
  const start = '2027-01-01T00:00:00Z';
  const end = '2027-01-02T00:00:00Z';
  const data = page({ links: [{ ...link, startAt: start, endAt: end }] });
  expect(visibleItems(data, Date.parse(start) - 1)).toHaveLength(0);
  expect(visibleItems(data, Date.parse(start))).toHaveLength(1);
  expect(visibleItems(data, Date.parse(end))).toHaveLength(0);
  expect(visibleItems(page({ links: [{ ...link, hidden: true }] }))).toHaveLength(0);
});

describe('pasted links', () => {
  it.each([
    ['https://www.instagram.com/mona', 'instagram', 'Instagram'],
    ['wa.me/201000000000', 'whatsapp', 'WhatsApp'],
    ['https://ipn.eg/S/mona/instapay', 'instapay', 'InstaPay'],
    ['mona@example.com', 'mail', 'Email'],
    ['https://www.google.com/maps/place/x', 'map-pin', 'Location'],
    ['https://netflix.com', 'globe', 'Netflix'],
    ['https://studio.example.com/menu.pdf', 'file', 'PDF'],
  ])('%s', (url, icon, title) => {
    expect(detectLink(url)).toEqual({ icon, title });
  });

  it('reads several at once but keeps a spaced phone number whole', () => {
    expect(parsePastedLinks('a.com b.com\nhttps://x.com/me').map((l) => l.url)).toEqual([
      'a.com',
      'b.com',
      'https://x.com/me',
    ]);
    expect(parsePastedLinks('+20 100 000 0000')).toHaveLength(1);
    expect(parsePastedLinks('  ')).toEqual([]);
  });

  it('never overwrites a name the owner typed', () => {
    const mine = { id: 'a', title: 'Follow me', url: 'instagram.com/a', icon: 'instagram' };
    expect(retargetLink(mine, 'tiktok.com/@a')).toEqual({ url: 'tiktok.com/@a', icon: 'tiktok' });
    const auto = { ...mine, title: 'Instagram' };
    expect(retargetLink(auto, 'tiktok.com/@a').title).toBe('TikTok');
    const [arabic] = parsePastedLinks('wa.me/201000000000', true);
    expect(arabic.title).toBe('واتساب');
    expect(retargetLink(arabic, 'instagram.com/a').title).toBe('إنستجرام');
  });
});

describe('embeds', () => {
  it.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3',
    'https://youtu.be/dQw4w9WgXcQ?si=1',
    'https://youtube.com/shorts/dQw4w9WgXcQ',
  ])('%s', (url) => {
    expect(parseEmbed(url)).toMatchObject({ provider: 'youtube', id: 'dQw4w9WgXcQ' });
  });

  it('reads Spotify, including localized addresses', () => {
    const id = '4cOdK2wGLETKBW3PvgPWqT';
    expect(parseEmbed(`https://open.spotify.com/intl-ar/track/${id}`)).toMatchObject({
      src: `https://open.spotify.com/embed/track/${id}`,
      height: 152,
    });
  });

  it.each([
    'https://evil.com/watch?v=dQw4w9WgXcQ',
    'https://youtube.com/watch?v="><script>',
    'https://youtube.com/@channel',
    '',
  ])('rejects %j', (url) => expect(parseEmbed(url)).toBeNull());
});

it('writes a contact card that cannot be broken by its text', () => {
  const card = buildContactCard({ name: 'Mona; Ali', phone: '+20 100-000', email: 'm@a.co', org: 'A, B' });
  expect(card).toContain('FN:Mona\\; Ali');
  expect(card).toContain('TEL;TYPE=CELL:+20100000');
  expect(card).toContain('ORG:A\\, B');
});

describe('undo', () => {
  it('groups fast typing into one step and supports redo', () => {
    let s = startUndo('');
    s = undoReducer(s, { type: 'change', next: 'a', at: 1000 });
    s = undoReducer(s, { type: 'change', next: 'ab', at: 1200 });
    s = undoReducer(s, { type: 'change', next: 'ab!', at: 5000 });
    s = undoReducer(s, { type: 'undo' });
    expect(s.present).toBe('ab');
    s = undoReducer(s, { type: 'undo' });
    expect(s.present).toBe('');
    s = undoReducer(s, { type: 'redo' });
    expect(s.present).toBe('ab');
  });

  it('never merges a deletion with what came just before or after it', () => {
    let s = startUndo('one two');
    s = undoReducer(s, { type: 'change', next: 'one two three', at: 1000 });
    s = undoReducer(s, { type: 'change', next: 'one', at: 1100, alone: true });
    s = undoReducer(s, { type: 'change', next: 'one!', at: 1200 });
    s = undoReducer(s, { type: 'undo' });
    expect(s.present).toBe('one');
    s = undoReducer(s, { type: 'undo' });
    expect(s.present).toBe('one two three');
  });
});

describe('draft', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
  });

  it('comes back after a refresh', () => {
    const deployed = { id: 'mona', editToken: 't', updatedAt: '' };
    expect(saveDraft({ data: DEFAULT_LINK_TREE, deployed, snapshot: 'x' })).toBe(true);
    expect(loadDraft()).toMatchObject({ data: { name: DEFAULT_LINK_TREE.name }, deployed, snapshot: 'x' });
  });

  it('reports full storage and ignores damaged drafts', () => {
    store.set('qraft-link-draft-v1', '{oops');
    expect(loadDraft()).toBeNull();
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    });
    expect(saveDraft({ data: DEFAULT_LINK_TREE, deployed: null, snapshot: null })).toBe(false);
  });
});
