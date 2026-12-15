import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import type {
  LinkTreeAlign,
  LinkTreeAvatarShape,
  LinkTreeBgMode,
  LinkTreeButtonRadius,
  LinkTreeButtonStyle,
  LinkTreeCoverStyle,
  LinkTreeData,
  LinkTreeFont,
  LinkTreePattern,
  LinkTreeStyle,
  LinkTreeTheme,
} from '../types/qr';

export const DEFAULT_LINK_TREE_STYLE: LinkTreeStyle = {
  bgMode: 'solid',
  bgColor: '#FAFAFA',
  bgColor2: '#E4E4E7',
  bgAngle: 145,
  pattern: 'none',
  textColor: '#09090B',
  subtextColor: '#71717A',
  btnStyle: 'fill',
  btnRadius: 'rounded',
  btnColor: '#FFFFFF',
  btnTextColor: '#09090B',
  btnBorderColor: '#E4E4E7',
  font: 'sans',
  align: 'center',
  avatarShape: 'circle',
  coverStyle: 'none',
  coverImage: '',
};

export interface LinkTreeTemplate {
  id: string;
  name: string;
  theme: LinkTreeTheme;
  accent: string;
  style: LinkTreeStyle;
}

export const LINK_TREE_TEMPLATES: LinkTreeTemplate[] = [
  {
    id: 'minimal-light',
    name: 'Minimal Light',
    theme: 'light',
    accent: '#18181B',
    style: { ...DEFAULT_LINK_TREE_STYLE },
  },
  {
    id: 'obsidian-dark',
    name: 'Obsidian Dark',
    theme: 'dark',
    accent: '#27272A',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgColor: '#09090B',
      bgColor2: '#18181B',
      textColor: '#FAFAFA',
      subtextColor: '#A1A1AA',
      btnStyle: 'fill',
      btnRadius: 'rounded',
      btnColor: '#141417',
      btnTextColor: '#FAFAFA',
      btnBorderColor: '#27272A',
      font: 'sans',
    },
  },
  {
    id: 'warm-editorial',
    name: 'Warm Editorial',
    theme: 'stone',
    accent: '#44403C',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgColor: '#F4F1EA',
      bgColor2: '#E7E2D8',
      textColor: '#1C1917',
      subtextColor: '#57534E',
      btnStyle: 'outline',
      btnRadius: 'rounded',
      btnColor: '#FCFBF8',
      btnTextColor: '#1C1917',
      btnBorderColor: '#D6D0C4',
      font: 'serif',
    },
  },
  {
    id: 'brutalist-ink',
    name: 'Brutalist Ink',
    theme: 'contrast',
    accent: '#09090B',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgColor: '#FFFFFF',
      bgColor2: '#F4F4F5',
      pattern: 'grid',
      textColor: '#09090B',
      subtextColor: '#3F3F46',
      btnStyle: 'shadow',
      btnRadius: 'sharp',
      btnColor: '#FFFFFF',
      btnTextColor: '#09090B',
      btnBorderColor: '#09090B',
      font: 'mono',
      avatarShape: 'rounded',
    },
  },
  {
    id: 'midnight-gradient',
    name: 'Midnight Ocean',
    theme: 'dark',
    accent: '#2563EB',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgMode: 'gradient',
      bgColor: '#0F172A',
      bgColor2: '#1E3A8A',
      bgAngle: 155,
      pattern: 'dots',
      textColor: '#F8FAFC',
      subtextColor: '#CBD5E1',
      btnStyle: 'fill',
      btnRadius: 'pill',
      btnColor: '#FFFFFF',
      btnTextColor: '#0F172A',
      btnBorderColor: '#E2E8F0',
      font: 'display',
    },
  },
  {
    id: 'sage-studio',
    name: 'Sage Studio',
    theme: 'light',
    accent: '#065F46',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgMode: 'gradient',
      bgColor: '#ECFDF5',
      bgColor2: '#D1FAE5',
      bgAngle: 160,
      textColor: '#064E3B',
      subtextColor: '#047857',
      btnStyle: 'soft',
      btnRadius: 'rounded',
      btnColor: '#FFFFFF',
      btnTextColor: '#064E3B',
      btnBorderColor: '#A7F3D0',
      font: 'display',
      coverStyle: 'accent',
    },
  },
];

interface CompactStyleWire {
  bm?: LinkTreeBgMode;
  bg?: string;
  b2?: string;
  ba?: number;
  pt?: LinkTreePattern;
  tc?: string;
  sc?: string;
  bs?: LinkTreeButtonStyle;
  br?: LinkTreeButtonRadius;
  bc?: string;
  bt?: string;
  bb?: string;
  fn?: LinkTreeFont;
  al?: LinkTreeAlign;
  as?: LinkTreeAvatarShape;
  cs?: LinkTreeCoverStyle;
  ci?: string;
}

interface CompactTreeWire {
  n: string;
  b?: string;
  m?: 'i' | 'c' | 'u';
  v?: string;
  t?: LinkTreeTheme;
  a?: string;
  s?: CompactStyleWire;
  l: [string, string, string][];
}

const VALID_THEMES: LinkTreeTheme[] = ['light', 'dark', 'stone', 'contrast'];

function legacyThemeToStyle(theme: LinkTreeTheme): LinkTreeStyle {
  if (theme === 'dark') return { ...LINK_TREE_TEMPLATES[1].style };
  if (theme === 'stone') return { ...LINK_TREE_TEMPLATES[2].style };
  if (theme === 'contrast') return { ...LINK_TREE_TEMPLATES[3].style };
  return { ...DEFAULT_LINK_TREE_STYLE };
}

function isHex(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeLinkTree(data: LinkTreeData): string {
  const modeMap = { initials: 'i', icon: 'c', image: 'u' } as const;
  const wire: CompactTreeWire = {
    n: data.name.trim(),
    l: data.links
      .filter((item) => item.title.trim() || item.url.trim())
      .map((item) => [item.title.trim(), item.url.trim(), item.icon || 'link']),
  };
  if (data.bio.trim()) wire.b = data.bio.trim();
  if (data.avatarMode !== 'initials') wire.m = modeMap[data.avatarMode];
  if (data.avatarValue.trim()) wire.v = data.avatarValue.trim();
  if (data.theme !== 'light') wire.t = data.theme;
  if (data.accent && data.accent.toLowerCase() !== '#18181b') wire.a = data.accent;

  // Serialize only non-default style keys to keep URLs compact for crisp QR codes
  const st = data.style ?? DEFAULT_LINK_TREE_STYLE;
  const d = DEFAULT_LINK_TREE_STYLE;
  const s: CompactStyleWire = {};
  if (st.bgMode !== d.bgMode) s.bm = st.bgMode;
  if (st.bgColor.toUpperCase() !== d.bgColor) s.bg = st.bgColor;
  if (st.bgMode === 'gradient' && st.bgColor2.toUpperCase() !== d.bgColor2) s.b2 = st.bgColor2;
  if (st.bgMode === 'gradient' && st.bgAngle !== d.bgAngle) s.ba = st.bgAngle;
  if (st.pattern !== d.pattern) s.pt = st.pattern;
  if (st.textColor.toUpperCase() !== d.textColor) s.tc = st.textColor;
  if (st.subtextColor.toUpperCase() !== d.subtextColor) s.sc = st.subtextColor;
  if (st.btnStyle !== d.btnStyle) s.bs = st.btnStyle;
  if (st.btnRadius !== d.btnRadius) s.br = st.btnRadius;
  if (st.btnColor.toUpperCase() !== d.btnColor) s.bc = st.btnColor;
  if (st.btnTextColor.toUpperCase() !== d.btnTextColor) s.bt = st.btnTextColor;
  if (st.btnBorderColor.toUpperCase() !== d.btnBorderColor) s.bb = st.btnBorderColor;
  if (st.font !== d.font) s.fn = st.font;
  if (st.align !== d.align) s.al = st.align;
  if (st.avatarShape !== d.avatarShape) s.as = st.avatarShape;
  if (st.coverStyle !== d.coverStyle) s.cs = st.coverStyle;
  if (st.coverStyle === 'image' && st.coverImage.trim()) s.ci = st.coverImage.trim();

  if (Object.keys(s).length > 0) {
    wire.s = s;
  }

  const json = JSON.stringify(wire);
  const compressed = deflateSync(strToU8(json), { level: 9 });
  return toBase64Url(compressed);
}

export function decodeLinkTree(encoded: string): LinkTreeData | null {
  try {
    const clean = encoded.trim();
    if (!clean) return null;
    const bytes = fromBase64Url(clean);
    const json = strFromU8(inflateSync(bytes));
    const wire = JSON.parse(json) as Partial<CompactTreeWire>;
    if (!wire || typeof wire !== 'object' || !Array.isArray(wire.l)) return null;

    const reverseMode: Record<string, LinkTreeData['avatarMode']> = {
      i: 'initials',
      c: 'icon',
      u: 'image',
    };

    const theme: LinkTreeTheme =
      wire.t && VALID_THEMES.includes(wire.t) ? wire.t : 'light';

    // Backward compatible: if wire.s is absent, derive from legacy theme
    const baseStyle = wire.s ? { ...DEFAULT_LINK_TREE_STYLE } : legacyThemeToStyle(theme);
    const s = wire.s;
    const style: LinkTreeStyle = {
      ...baseStyle,
      bgMode: s?.bm === 'gradient' ? 'gradient' : baseStyle.bgMode,
      bgColor: isHex(s?.bg) ? s.bg : baseStyle.bgColor,
      bgColor2: isHex(s?.b2) ? s.b2 : baseStyle.bgColor2,
      bgAngle: typeof s?.ba === 'number' ? s.ba : baseStyle.bgAngle,
      pattern: s?.pt === 'dots' || s?.pt === 'grid' ? s.pt : baseStyle.pattern,
      textColor: isHex(s?.tc) ? s.tc : baseStyle.textColor,
      subtextColor: isHex(s?.sc) ? s.sc : baseStyle.subtextColor,
      btnStyle:
        s?.bs === 'outline' || s?.bs === 'soft' || s?.bs === 'shadow' || s?.bs === 'fill'
          ? s.bs
          : baseStyle.btnStyle,
      btnRadius:
        s?.br === 'sharp' || s?.br === 'pill' || s?.br === 'rounded'
          ? s.br
          : baseStyle.btnRadius,
      btnColor: isHex(s?.bc) ? s.bc : baseStyle.btnColor,
      btnTextColor: isHex(s?.bt) ? s.bt : baseStyle.btnTextColor,
      btnBorderColor: isHex(s?.bb) ? s.bb : baseStyle.btnBorderColor,
      font:
        s?.fn === 'serif' || s?.fn === 'display' || s?.fn === 'mono' || s?.fn === 'sans'
          ? s.fn
          : baseStyle.font,
      align: s?.al === 'left' || s?.al === 'center' ? s.al : baseStyle.align,
      avatarShape: s?.as === 'rounded' || s?.as === 'circle' ? s.as : baseStyle.avatarShape,
      coverStyle:
        s?.cs === 'accent' || s?.cs === 'gradient' || s?.cs === 'image' || s?.cs === 'none'
          ? s.cs
          : baseStyle.coverStyle,
      coverImage: typeof s?.ci === 'string' ? s.ci : baseStyle.coverImage,
    };

    return {
      name: typeof wire.n === 'string' ? wire.n : '',
      bio: typeof wire.b === 'string' ? wire.b : '',
      avatarMode: (wire.m && reverseMode[wire.m]) || 'initials',
      avatarValue: typeof wire.v === 'string' ? wire.v : '',
      theme,
      accent: isHex(wire.a) ? wire.a : '#18181B',
      style,
      links: wire.l
        .filter((row): row is [string, string, string] => Array.isArray(row) && row.length >= 2)
        .map((row, idx) => ({
          id: `link-${idx}-${Date.now()}`,
          title: String(row[0] ?? ''),
          url: String(row[1] ?? ''),
          icon: String(row[2] ?? 'link'),
        })),
    };
  } catch {
    return null;
  }
}

export function buildLinkTreeUrl(data: LinkTreeData, origin?: string): string {
  const base =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : 'https://qraft.vercel.app');
  const encoded = encodeLinkTree(data);
  return `${base}/t#${encoded}`;
}

export function parseLinkTreeFromLocation(): { data: LinkTreeData | null; rawEncoded: string } {
  if (typeof window === 'undefined') return { data: null, rawEncoded: '' };
  const hashVal = window.location.hash.replace(/^#/, '').trim();
  const queryVal = new URLSearchParams(window.location.search).get('d')?.trim() ?? '';
  const encoded = hashVal || queryVal;
  if (!encoded) return { data: null, rawEncoded: '' };
  return { data: decodeLinkTree(encoded), rawEncoded: encoded };
}

export function normalizeExternalHref(raw: string): string {
  const t = raw.trim();
  if (!t) return '#';
  if (/^(https?:|mailto:|tel:)/i.test(t)) return t;
  return `https://${t}`;
}

export const DEFAULT_LINK_TREE: LinkTreeData = {
  name: 'Alex Morgan',
  bio: 'Product designer & photographer · Cairo',
  avatarMode: 'initials',
  avatarValue: 'AM',
  theme: 'light',
  accent: '#18181B',
  style: { ...DEFAULT_LINK_TREE_STYLE },
  links: [
    { id: 'l1', title: 'Portfolio Website', url: 'https://example.com', icon: 'globe' },
    { id: 'l2', title: 'Instagram', url: 'https://instagram.com', icon: 'instagram' },
    { id: 'l3', title: 'LinkedIn', url: 'https://linkedin.com', icon: 'linkedin' },
    { id: 'l4', title: 'Contact via WhatsApp', url: 'https://wa.me/201000000000', icon: 'whatsapp' },
  ],
};
