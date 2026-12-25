import { describe, expect, it } from 'vitest';
import type { LinkTreeData } from '../types/qr';
import fixtures from './__fixtures__/links-v1.json';
import {
  DEFAULT_LINK_TREE,
  decodeLinkTree,
  encodeLinkTree,
  fingerprint,
  LINK_TREE_TEMPLATES,
  normalizeExternalHref,
  normalizeLinkTree,
} from './link-tree';

const withoutIds = (data: LinkTreeData | null) =>
  data && { ...data, links: data.links.map(({ id: _id, ...rest }) => rest) };

describe('links made before the rebuild', () => {
  it.each(Object.entries(fixtures))('%s opens exactly as before', (_name, fixture) => {
    const decoded = JSON.parse(JSON.stringify(withoutIds(decodeLinkTree(fixture.encoded))));
    expect(decoded).toEqual(fixture.decoded);
  });

  it('packs an old page into the same link, so printed codes match', () => {
    const decoded = decodeLinkTree(fixtures.arabic.encoded)!;
    expect(encodeLinkTree(decoded)).toBe(fixtures.arabic.encoded);
  });
});

describe('new fields in a link', () => {
  const page: LinkTreeData = {
    ...DEFAULT_LINK_TREE,
    dir: 'rtl',
    style: { ...DEFAULT_LINK_TREE.style, font: 'cairo' },
    socials: [{ id: 's', icon: 'instagram', url: 'https://instagram.com/a' }],
    links: [
      { id: '1', title: 'Work', url: '', icon: 'link', kind: 'heading' },
      { id: '2', title: 'Book', url: 'https://a.com', icon: 'globe', highlight: true },
      { id: '3', title: '', url: 'https://youtu.be/dQw4w9WgXcQ', icon: 'youtube', kind: 'embed' },
      {
        id: '4',
        title: 'Save',
        url: '',
        icon: 'phone',
        kind: 'contact',
        contact: { name: 'منى', phone: '+201000000000', email: '', org: '' },
      },
      {
        id: '5',
        title: 'Sale',
        url: 'https://b.com',
        icon: 'store',
        startAt: '2027-01-01T00:00:00.000Z',
        endAt: '2027-01-02T00:00:00.000Z',
      },
      { id: '6', title: 'Secret', url: 'https://hidden.example', icon: 'link', hidden: true },
    ],
  };
  const decoded = decodeLinkTree(encodeLinkTree(page))!;

  it('survive a round trip', () => {
    expect(decoded.dir).toBe('rtl');
    expect(decoded.style.font).toBe('cairo');
    expect(decoded.socials?.[0]).toMatchObject({ icon: 'instagram', url: 'https://instagram.com/a' });
    expect(decoded.links.map((l) => l.kind)).toEqual([
      'heading',
      undefined,
      'embed',
      'contact',
      undefined,
    ]);
    expect(decoded.links[1].highlight).toBe(true);
    expect(decoded.links[3].contact?.name).toBe('منى');
    expect(decoded.links[4]).toMatchObject({ startAt: page.links[4].startAt, endAt: page.links[4].endAt });
  });

  it('leave hidden items out', () => {
    expect(JSON.stringify(decoded)).not.toContain('hidden.example');
  });
});

describe('damaged input', () => {
  it.each(['', 'zzz', 'v2.AAAA', '%%%'])('%j gives no page instead of an error', (encoded) => {
    expect(decodeLinkTree(encoded)).toBeNull();
  });

  it('fills in whatever stored data is missing', () => {
    const page = normalizeLinkTree({ name: 5, links: [null, { title: 'A' }], socials: 'x' })!;
    expect(page.name).toBe('');
    expect(page.style.btnRadius).toBe('rounded');
    expect(page.links).toHaveLength(1);
    expect(page.links[0]).toMatchObject({ title: 'A', url: '', icon: 'link' });
    expect(normalizeLinkTree(null)).toBeNull();
  });
});

it('turns typed addresses into safe links', () => {
  expect(normalizeExternalHref('example.com')).toBe('https://example.com');
  expect(normalizeExternalHref('me@example.com')).toBe('mailto:me@example.com');
  expect(normalizeExternalHref('+20 100 000 0000')).toBe('tel:+201000000000');
  expect(normalizeExternalHref('192.168.100.200')).toBe('https://192.168.100.200');
  expect(normalizeExternalHref('javascript:alert(1)')).toMatch(/^https:/);
});

it('has unique template ids', () => {
  const ids = LINK_TREE_TEMPLATES.map((t) => t.id);
  expect(new Set(ids).size).toBe(ids.length);
});

it('compares pages by content, not by the order the database returns keys in', () => {
  const reversed = Object.fromEntries(Object.entries(DEFAULT_LINK_TREE).reverse()) as unknown as LinkTreeData;
  expect(fingerprint(reversed)).toBe(fingerprint(DEFAULT_LINK_TREE));
  expect(fingerprint({ ...DEFAULT_LINK_TREE, bio: 'x' })).not.toBe(fingerprint(DEFAULT_LINK_TREE));
});
