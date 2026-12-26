import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import type {
  ImageTransform,
  LinkTreeAlign,
  LinkTreeAvatarBg,
  LinkTreeAvatarShape,
  LinkTreeAvatarSize,
  LinkTreeBgMode,
  LinkTreeButtonAnimation,
  LinkTreeButtonRadius,
  LinkTreeButtonSpacing,
  LinkTreeButtonStyle,
  LinkTreeCoverStyle,
  LinkTreeContact,
  LinkTreeData,
  LinkTreeFont,
  LinkTreeItem,
  LinkTreeItemKind,
  LinkTreeLayout,
  LinkTreePattern,
  LinkTreeStyle,
  LinkTreeTheme,
} from '../types/qr';

export const SITE_URL = 'https://qraft-zeta.vercel.app';

export const DEFAULT_IMAGE_TRANSFORM: ImageTransform = {
  zoom: 100,
  x: 0,
  y: 0,
  rotate: 0,
  fit: 'cover',
  flipX: false,
  flipY: false,
};

export const DEFAULT_LINK_TREE_STYLE: LinkTreeStyle = {
  bgMode: 'solid',
  bgColor: '#FAFAFA',
  bgColor2: '#E4E4E7',
  bgAngle: 145,
  bgImage: '',
  bgBlur: 0,
  bgOverlay: 35,
  pattern: 'none',
  textColor: '#09090B',
  subtextColor: '#71717A',
  btnStyle: 'fill',
  btnRadius: 'rounded',
  btnColor: '#FFFFFF',
  btnTextColor: '#09090B',
  btnBorderColor: '#E4E4E7',
  btnAnim: 'lift',
  btnEntrance: true,
  btnSpacing: 'normal',
  font: 'sans',
  align: 'center',
  layout: 'list',
  avatarShape: 'circle',
  avatarSize: 'md',
  avatarBg: 'transparent',
  avatarPadding: 0,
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
  {
    id: 'royal-blueprint',
    name: 'Royal Blueprint',
    theme: 'dark',
    accent: '#2563EB',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgMode: 'gradient',
      bgColor: '#1E40AF',
      bgColor2: '#1D4ED8',
      bgAngle: 145,
      pattern: 'grid',
      textColor: '#FFFFFF',
      subtextColor: '#BFDBFE',
      btnStyle: 'fill',
      btnRadius: 'rounded',
      btnColor: '#FFFFFF',
      btnTextColor: '#0F172A',
      btnBorderColor: '#DBEAFE',
      btnAnim: 'shimmer',
      font: 'display',
      avatarShape: 'rounded',
    },
  },
  {
    id: 'midnight-glass',
    name: 'Midnight Glass',
    theme: 'dark',
    accent: '#6366F1',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgMode: 'gradient',
      bgColor: '#09090B',
      bgColor2: '#1E1B4B',
      bgAngle: 145,
      pattern: 'dots',
      textColor: '#FAFAFA',
      subtextColor: '#A1A1AA',
      btnStyle: 'glass',
      btnRadius: 'pill',
      btnColor: '#FFFFFF',
      btnTextColor: '#FFFFFF',
      btnBorderColor: '#3F3F46',
      btnAnim: 'glow',
      font: 'sans',
    },
  },
  {
    id: 'nile-cairo',
    name: 'Nile (Arabic)',
    theme: 'light',
    accent: '#0F766E',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgMode: 'gradient',
      bgColor: '#F0FDFA',
      bgColor2: '#CFE9F1',
      bgAngle: 170,
      textColor: '#134E4A',
      subtextColor: '#3F6B69',
      btnRadius: 'pill',
      btnTextColor: '#134E4A',
      btnBorderColor: '#B7DDD9',
      font: 'cairo',
      coverStyle: 'accent',
    },
  },
  {
    id: 'khan-amiri',
    name: 'Khan (Arabic)',
    theme: 'dark',
    accent: '#D9A441',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgMode: 'gradient',
      bgColor: '#2A1215',
      bgColor2: '#4A1D24',
      bgAngle: 165,
      textColor: '#FBF3E4',
      subtextColor: '#DCC7A8',
      btnStyle: 'outline',
      btnRadius: 'sharp',
      btnColor: '#2A1215',
      btnTextColor: '#FBF3E4',
      btnBorderColor: '#D9A441',
      font: 'amiri',
    },
  },
  {
    id: 'market-tajawal',
    name: 'Souq (Arabic)',
    theme: 'light',
    accent: '#C2410C',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgColor: '#FFF4E6',
      bgColor2: '#FFE2C2',
      textColor: '#431407',
      subtextColor: '#7C4A2D',
      btnStyle: 'shadow',
      btnTextColor: '#431407',
      btnBorderColor: '#431407',
      font: 'tajawal',
      avatarShape: 'rounded',
    },
  },
  {
    id: 'shop-grid',
    name: 'Shop Grid',
    theme: 'light',
    accent: '#BE185D',
    style: {
      ...DEFAULT_LINK_TREE_STYLE,
      bgColor: '#FFF1F5',
      bgColor2: '#FBCFE0',
      textColor: '#500724',
      subtextColor: '#8A3B5B',
      btnTextColor: '#500724',
      btnBorderColor: '#F6C6D8',
      font: 'display',
      layout: 'grid',
      coverStyle: 'gradient',
    },
  },
];

type CompactTransformWire =
  | [number, number, number, number, 0 | 1]
  | [number, number, number, number, 0 | 1, number];

interface CompactStyleWire {
  bm?: LinkTreeBgMode;
  bg?: string;
  b2?: string;
  ba?: number;
  bi?: string;
  bl?: number;
  bo?: number;
  btf?: CompactTransformWire;
  pt?: LinkTreePattern;
  tc?: string;
  sc?: string;
  bs?: LinkTreeButtonStyle;
  br?: LinkTreeButtonRadius;
  bc?: string;
  bt?: string;
  bb?: string;
  an?: LinkTreeButtonAnimation;
  en?: 0 | 1;
  sp?: LinkTreeButtonSpacing;
  fn?: LinkTreeFont;
  al?: LinkTreeAlign;
  ly?: LinkTreeLayout;
  as?: LinkTreeAvatarShape;
  az?: LinkTreeAvatarSize;
  ab?: LinkTreeAvatarBg;
  ap?: number;
  at?: CompactTransformWire;
  cs?: LinkTreeCoverStyle;
  ci?: string;
  ct?: CompactTransformWire;
}

function clamp(num: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, num));
}

function isDefaultTransform(t?: ImageTransform): boolean {
  if (!t) return true;
  const d = DEFAULT_IMAGE_TRANSFORM;
  return (
    t.zoom === d.zoom &&
    t.x === d.x &&
    t.y === d.y &&
    t.rotate === d.rotate &&
    t.fit === d.fit &&
    Boolean(t.flipX) === Boolean(d.flipX) &&
    Boolean(t.flipY) === Boolean(d.flipY)
  );
}

function serializeTransform(t?: ImageTransform): CompactTransformWire | undefined {
  if (!t || isDefaultTransform(t)) return undefined;
  const flipMask = (t.flipX ? 1 : 0) | (t.flipY ? 2 : 0);
  const base: [number, number, number, number, 0 | 1] = [
    Math.round(clamp(t.zoom, 25, 500)),
    Math.round(clamp(t.x, -100, 100)),
    Math.round(clamp(t.y, -100, 100)),
    Math.round(clamp(t.rotate, -180, 180)),
    t.fit === 'contain' ? 1 : 0,
  ];
  return flipMask > 0 ? [...base, flipMask] : base;
}

function deserializeTransform(raw: unknown): ImageTransform | undefined {
  if (!Array.isArray(raw) || raw.length < 5) return undefined;
  const [zoom, x, y, rotate, fitCode, flipMask] = raw;
  if (
    typeof zoom !== 'number' ||
    typeof x !== 'number' ||
    typeof y !== 'number' ||
    typeof rotate !== 'number'
  ) {
    return undefined;
  }
  const mask = typeof flipMask === 'number' ? flipMask : 0;
  return {
    zoom: clamp(zoom, 25, 500),
    x: clamp(x, -100, 100),
    y: clamp(y, -100, 100),
    rotate: clamp(rotate, -180, 180),
    fit: fitCode === 1 ? 'contain' : 'cover',
    flipX: (mask & 1) === 1,
    flipY: (mask & 2) === 2,
  };
}

/** Everything added after the first release. Older decoders ignore it. */
interface CompactLinkExtras {
  h?: 1;
  x?: 1;
  k?: 'h' | 'e' | 'c';
  f?: string;
  u?: string;
  c?: [string, string, string, string];
}

type CompactLinkTuple =
  | [string, string, string]
  | [string, string, string, string]
  | [string, string, string, string, string]
  | [string, string, string, string, string, CompactLinkExtras];

const KIND_TO_WIRE = { heading: 'h', embed: 'e', contact: 'c' } as const;
const WIRE_TO_KIND: Record<string, LinkTreeItemKind> = {
  h: 'heading',
  e: 'embed',
  c: 'contact',
};

const FONTS: LinkTreeFont[] = ['sans', 'serif', 'display', 'mono', 'cairo', 'tajawal', 'amiri'];

function validDate(val: unknown): string | undefined {
  return typeof val === 'string' && !Number.isNaN(Date.parse(val)) ? val : undefined;
}

function encodeExtras(item: LinkTreeItem): CompactLinkExtras | null {
  const x: CompactLinkExtras = {};
  if (item.highlight) x.h = 1;
  if (item.hidden) x.x = 1;
  if (item.kind && item.kind !== 'link') x.k = KIND_TO_WIRE[item.kind];
  if (validDate(item.startAt)) x.f = item.startAt;
  if (validDate(item.endAt)) x.u = item.endAt;
  if (item.kind === 'contact' && item.contact) {
    const { name, phone, email, org } = item.contact;
    x.c = [name, phone, email, org];
  }
  return Object.keys(x).length > 0 ? x : null;
}

function decodeExtras(raw: unknown): Partial<LinkTreeItem> {
  if (!raw || typeof raw !== 'object') return {};
  const x = raw as CompactLinkExtras;
  const out: Partial<LinkTreeItem> = {};
  if (x.h === 1) out.highlight = true;
  if (x.x === 1) out.hidden = true;
  if (x.k && WIRE_TO_KIND[x.k]) out.kind = WIRE_TO_KIND[x.k];
  const startAt = validDate(x.f);
  const endAt = validDate(x.u);
  if (startAt) out.startAt = startAt;
  if (endAt) out.endAt = endAt;
  if (out.kind === 'contact') {
    const c = Array.isArray(x.c) ? x.c : [];
    out.contact = {
      name: String(c[0] ?? ''),
      phone: String(c[1] ?? ''),
      email: String(c[2] ?? ''),
      org: String(c[3] ?? ''),
    };
  }
  return out;
}

function hasContact(c?: LinkTreeContact): boolean {
  return Boolean(c && (c.name.trim() || c.phone.trim() || c.email.trim()));
}

/** True when the item has something to show a visitor. */
export function hasContent(item: LinkTreeItem): boolean {
  if (item.kind === 'heading') return Boolean(item.title.trim());
  if (item.kind === 'contact') return hasContact(item.contact);
  if (item.kind === 'embed') return Boolean(item.url.trim());
  return Boolean(item.title.trim() || item.url.trim());
}

interface CompactTreeWire {
  n: string;
  b?: string;
  m?: 'i' | 'c' | 'u';
  v?: string;
  t?: LinkTreeTheme;
  a?: string;
  s?: CompactStyleWire;
  l: CompactLinkTuple[];
  /** Social icons as [icon, url]. */
  o?: [string, string][];
  /** Text direction, when not automatic. */
  d?: 'ltr' | 'rtl';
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

function dataUrlToBinary(dataUrl: string): { mimeCode: 1 | 2; bytes: Uint8Array } | null {
  const match = dataUrl.match(/^data:image\/(webp|jpeg|jpg);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const mimeCode: 1 | 2 = match[1] === 'webp' ? 1 : 2;
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { mimeCode, bytes };
}

function binaryToDataUrl(mimeCode: number, bytes: Uint8Array): string {
  if (bytes.length === 0 || (mimeCode !== 1 && mimeCode !== 2)) return '';
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const mime = mimeCode === 1 ? 'image/webp' : 'image/jpeg';
  return `data:${mime};base64,${btoa(binary)}`;
}

export function estimateDataUrlBytes(val: string): number {
  const idx = val.indexOf(',');
  if (idx === -1 || !val.startsWith('data:image/')) return 0;
  const b64 = val.slice(idx + 1).replace(/=+$/, '');
  return Math.floor((b64.length * 3) / 4);
}

function wireToLinkTreeData(
  wire: Partial<CompactTreeWire>,
  embeddedAvatar?: string,
  embeddedCover?: string,
): LinkTreeData | null {
  if (!wire || typeof wire !== 'object' || !Array.isArray(wire.l)) return null;

  const reverseMode: Record<string, LinkTreeData['avatarMode']> = {
    i: 'initials',
    c: 'icon',
    u: 'image',
  };

  const theme: LinkTreeTheme =
    wire.t && VALID_THEMES.includes(wire.t) ? wire.t : 'light';

  const baseStyle = wire.s ? { ...DEFAULT_LINK_TREE_STYLE } : legacyThemeToStyle(theme);
  const s = wire.s;
  const style: LinkTreeStyle = {
    ...baseStyle,
    bgMode:
      s?.bm === 'gradient' || s?.bm === 'image' || s?.bm === 'solid'
        ? s.bm
        : baseStyle.bgMode,
    bgColor: isHex(s?.bg) ? s.bg : baseStyle.bgColor,
    bgColor2: isHex(s?.b2) ? s.b2 : baseStyle.bgColor2,
    bgAngle: typeof s?.ba === 'number' ? s.ba : baseStyle.bgAngle,
    bgImage: typeof s?.bi === 'string' ? s.bi : baseStyle.bgImage,
    bgBlur: typeof s?.bl === 'number' ? s.bl : baseStyle.bgBlur,
    bgOverlay: typeof s?.bo === 'number' ? s.bo : baseStyle.bgOverlay,
    pattern: s?.pt === 'dots' || s?.pt === 'grid' ? s.pt : baseStyle.pattern,
    textColor: isHex(s?.tc) ? s.tc : baseStyle.textColor,
    subtextColor: isHex(s?.sc) ? s.sc : baseStyle.subtextColor,
    btnStyle:
      s?.bs === 'outline' ||
      s?.bs === 'soft' ||
      s?.bs === 'shadow' ||
      s?.bs === 'glass' ||
      s?.bs === 'fill'
        ? s.bs
        : baseStyle.btnStyle,
    btnRadius:
      s?.br === 'sharp' || s?.br === 'pill' || s?.br === 'rounded'
        ? s.br
        : baseStyle.btnRadius,
    btnColor: isHex(s?.bc) ? s.bc : baseStyle.btnColor,
    btnTextColor: isHex(s?.bt) ? s.bt : baseStyle.btnTextColor,
    btnBorderColor: isHex(s?.bb) ? s.bb : baseStyle.btnBorderColor,
    btnAnim:
      s?.an === 'none' ||
      s?.an === 'lift' ||
      s?.an === 'pulse' ||
      s?.an === 'shimmer' ||
      s?.an === 'glow' ||
      s?.an === 'bounce' ||
      s?.an === 'wiggle'
        ? s.an
        : baseStyle.btnAnim,
    btnEntrance: typeof s?.en === 'number' ? s.en === 1 : baseStyle.btnEntrance,
    btnSpacing:
      s?.sp === 'compact' || s?.sp === 'normal' || s?.sp === 'relaxed'
        ? s.sp
        : baseStyle.btnSpacing,
    font:
      s?.fn && FONTS.includes(s.fn)
        ? s.fn
        : baseStyle.font,
    align: s?.al === 'left' || s?.al === 'center' ? s.al : baseStyle.align,
    layout: s?.ly === 'grid' || s?.ly === 'list' ? s.ly : baseStyle.layout,
    avatarShape:
      s?.as === 'rounded' || s?.as === 'circle' || s?.as === 'wide'
        ? s.as
        : baseStyle.avatarShape,
    avatarSize:
      s?.az === 'sm' || s?.az === 'md' || s?.az === 'lg' || s?.az === 'xl'
        ? s.az
        : baseStyle.avatarSize,
    avatarBg:
      s?.ab === 'transparent' || s?.ab === 'white' || s?.ab === 'dark' || s?.ab === 'accent'
        ? s.ab
        : baseStyle.avatarBg,
    avatarPadding:
      typeof s?.ap === 'number' ? clamp(s.ap, 0, 16) : baseStyle.avatarPadding,
    avatarTransform: deserializeTransform(s?.at),
    coverStyle:
      s?.cs === 'accent' || s?.cs === 'gradient' || s?.cs === 'image' || s?.cs === 'none'
        ? s.cs
        : baseStyle.coverStyle,
    coverImage: embeddedCover || (typeof s?.ci === 'string' ? s.ci : baseStyle.coverImage),
    coverTransform: deserializeTransform(s?.ct),
    bgTransform: deserializeTransform(s?.btf),
  };

  return {
    name: typeof wire.n === 'string' ? wire.n : '',
    bio: typeof wire.b === 'string' ? wire.b : '',
    avatarMode: (wire.m && reverseMode[wire.m]) || 'initials',
    avatarValue: embeddedAvatar || (typeof wire.v === 'string' ? wire.v : ''),
    theme,
    accent: isHex(wire.a) ? wire.a : '#18181B',
    style,
    links: wire.l
      .filter((row): row is CompactLinkTuple => Array.isArray(row) && row.length >= 2)
      .map((row, idx) => ({
        id: `link-${idx}-${Date.now()}`,
        title: String(row[0] ?? ''),
        url: String(row[1] ?? ''),
        icon: String(row[2] ?? 'link'),
        ...(typeof row[3] === 'string' && row[3] ? { customIcon: row[3] } : {}),
        ...(typeof row[4] === 'string' && row[4] ? { subtitle: row[4] } : {}),
        ...decodeExtras(row[5]),
      })),
    ...(Array.isArray(wire.o)
      ? {
          socials: wire.o
            .filter((row) => Array.isArray(row) && typeof row[1] === 'string')
            .map((row, idx) => ({ id: `social-${idx}`, icon: String(row[0]), url: row[1] })),
        }
      : {}),
    ...(wire.d === 'rtl' || wire.d === 'ltr' ? { dir: wire.d } : {}),
  };
}

/**
 * Packs a page into its own link. Hidden items are left out: anyone holding the
 * link could read them, and they would only make the QR code denser.
 */
export function encodeLinkTree(data: LinkTreeData): string {
  const modeMap = { initials: 'i', icon: 'c', image: 'u' } as const;
  const st = data.style ?? DEFAULT_LINK_TREE_STYLE;

  const rawAvatarBin =
    data.avatarMode === 'image' && data.avatarValue.startsWith('data:image/')
      ? dataUrlToBinary(data.avatarValue)
      : null;
  const avatarBin = rawAvatarBin && rawAvatarBin.bytes.length <= 65535 ? rawAvatarBin : null;

  const rawCoverBin =
    st.coverStyle === 'image' && st.coverImage.startsWith('data:image/')
      ? dataUrlToBinary(st.coverImage)
      : null;
  const coverBin = rawCoverBin && rawCoverBin.bytes.length <= 65535 ? rawCoverBin : null;

  const wire: CompactTreeWire = {
    n: data.name.trim(),
    l: data.links
      .filter((item) => !item.hidden && hasContent(item))
      .map((item): CompactLinkTuple => {
        const title = item.title.trim();
        const url = item.url.trim();
        const icon = item.icon || 'link';
        const customIcon = item.icon === 'custom' && item.customIcon?.trim() ? item.customIcon.trim() : '';
        const subtitle = item.subtitle?.trim() || '';
        const extras = encodeExtras(item);
        if (extras) return [title, url, icon, customIcon, subtitle, extras];
        if (subtitle) return [title, url, icon, customIcon, subtitle];
        if (customIcon) return [title, url, icon, customIcon];
        return [title, url, icon];
      }),
  };
  if (data.bio.trim()) wire.b = data.bio.trim();
  const socials = (data.socials ?? []).filter((item) => item.url.trim());
  if (socials.length > 0) wire.o = socials.map((item) => [item.icon, item.url.trim()]);
  if (data.dir === 'rtl' || data.dir === 'ltr') wire.d = data.dir;
  if (data.avatarMode !== 'initials') wire.m = modeMap[data.avatarMode];
  if (!avatarBin && data.avatarValue.trim()) wire.v = data.avatarValue.trim();
  if (data.theme !== 'light') wire.t = data.theme;
  if (data.accent && data.accent.toLowerCase() !== '#18181b') wire.a = data.accent;

  const d = DEFAULT_LINK_TREE_STYLE;
  const s: CompactStyleWire = {};
  if (st.bgMode !== d.bgMode) s.bm = st.bgMode;
  if (st.bgColor.toUpperCase() !== d.bgColor) s.bg = st.bgColor;
  if (st.bgMode === 'gradient' && st.bgColor2.toUpperCase() !== d.bgColor2) s.b2 = st.bgColor2;
  if (st.bgMode === 'gradient' && st.bgAngle !== d.bgAngle) s.ba = st.bgAngle;
  if (st.bgMode === 'image' && st.bgImage.trim()) s.bi = st.bgImage.trim();
  if (st.bgMode === 'image' && st.bgBlur !== d.bgBlur) s.bl = st.bgBlur;
  if (st.bgMode === 'image' && st.bgOverlay !== d.bgOverlay) s.bo = st.bgOverlay;
  const btf = serializeTransform(st.bgTransform);
  if (st.bgMode === 'image' && btf) s.btf = btf;
  if (st.pattern !== d.pattern) s.pt = st.pattern;
  if (st.textColor.toUpperCase() !== d.textColor) s.tc = st.textColor;
  if (st.subtextColor.toUpperCase() !== d.subtextColor) s.sc = st.subtextColor;
  if (st.btnStyle !== d.btnStyle) s.bs = st.btnStyle;
  if (st.btnRadius !== d.btnRadius) s.br = st.btnRadius;
  if (st.btnColor.toUpperCase() !== d.btnColor) s.bc = st.btnColor;
  if (st.btnTextColor.toUpperCase() !== d.btnTextColor) s.bt = st.btnTextColor;
  if (st.btnBorderColor.toUpperCase() !== d.btnBorderColor) s.bb = st.btnBorderColor;
  if (st.btnAnim && st.btnAnim !== d.btnAnim) s.an = st.btnAnim;
  if (typeof st.btnEntrance === 'boolean' && st.btnEntrance !== d.btnEntrance) {
    s.en = st.btnEntrance ? 1 : 0;
  }
  if (st.btnSpacing && st.btnSpacing !== d.btnSpacing) s.sp = st.btnSpacing;
  if (st.font !== d.font) s.fn = st.font;
  if (st.align !== d.align) s.al = st.align;
  if (st.layout !== d.layout) s.ly = st.layout;
  if (st.avatarShape !== d.avatarShape) s.as = st.avatarShape;
  if (st.avatarSize && st.avatarSize !== d.avatarSize) s.az = st.avatarSize;
  if (st.avatarBg && st.avatarBg !== d.avatarBg) s.ab = st.avatarBg;
  if (typeof st.avatarPadding === 'number' && st.avatarPadding !== d.avatarPadding) {
    s.ap = st.avatarPadding;
  }
  const at = serializeTransform(st.avatarTransform);
  if (data.avatarMode === 'image' && at) s.at = at;
  if (st.coverStyle !== d.coverStyle) s.cs = st.coverStyle;
  if (!coverBin && st.coverStyle === 'image' && st.coverImage.trim()) s.ci = st.coverImage.trim();
  const ct = serializeTransform(st.coverTransform);
  if (st.coverStyle === 'image' && ct) s.ct = ct;

  if (Object.keys(s).length > 0) {
    wire.s = s;
  }

  const deflatedJson = deflateSync(strToU8(JSON.stringify(wire)), { level: 9 });

  // No embedded binary images -> compact v1 format
  if (!avatarBin && !coverBin) {
    return toBase64Url(deflatedJson);
  }

  // Binary v2 envelope: single base64url pass (no double base64 bloat for WebP bytes!)
  const avBytes = avatarBin?.bytes ?? new Uint8Array(0);
  const cvBytes = coverBin?.bytes ?? new Uint8Array(0);
  const totalLen = 2 + deflatedJson.length + 3 + avBytes.length + 3 + cvBytes.length;
  const buf = new Uint8Array(totalLen);
  const view = new DataView(buf.buffer);

  let offset = 0;
  view.setUint16(offset, deflatedJson.length, false);
  offset += 2;
  buf.set(deflatedJson, offset);
  offset += deflatedJson.length;

  buf[offset] = avatarBin?.mimeCode ?? 0;
  offset += 1;
  view.setUint16(offset, avBytes.length, false);
  offset += 2;
  buf.set(avBytes, offset);
  offset += avBytes.length;

  buf[offset] = coverBin?.mimeCode ?? 0;
  offset += 1;
  view.setUint16(offset, cvBytes.length, false);
  offset += 2;
  buf.set(cvBytes, offset);

  return `v2.${toBase64Url(buf)}`;
}

export function decodeLinkTree(encoded: string): LinkTreeData | null {
  try {
    const clean = encoded.trim();
    if (!clean) return null;

    if (clean.startsWith('v2.')) {
      const buf = fromBase64Url(clean.slice(3));
      const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
      let offset = 0;

      const jsonLen = view.getUint16(offset, false);
      offset += 2;
      const deflatedJson = buf.subarray(offset, offset + jsonLen);
      offset += jsonLen;

      const avMime = buf[offset];
      offset += 1;
      const avLen = view.getUint16(offset, false);
      offset += 2;
      const avBytes = buf.subarray(offset, offset + avLen);
      offset += avLen;

      const cvMime = buf[offset];
      offset += 1;
      const cvLen = view.getUint16(offset, false);
      offset += 2;
      const cvBytes = buf.subarray(offset, offset + cvLen);

      const json = strFromU8(inflateSync(deflatedJson));
      const wire = JSON.parse(json) as Partial<CompactTreeWire>;
      const embeddedAvatar = avLen > 0 ? binaryToDataUrl(avMime, avBytes) : undefined;
      const embeddedCover = cvLen > 0 ? binaryToDataUrl(cvMime, cvBytes) : undefined;
      return wireToLinkTreeData(wire, embeddedAvatar, embeddedCover);
    }

    const bytes = fromBase64Url(clean);
    const json = strFromU8(inflateSync(bytes));
    const wire = JSON.parse(json) as Partial<CompactTreeWire>;
    return wireToLinkTreeData(wire);
  } catch {
    return null;
  }
}

export function buildLinkTreeUrl(data: LinkTreeData, origin?: string): string {
  const base =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : SITE_URL);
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

/**
 * Turns whatever the owner typed into a link that is safe to put in an href.
 * Unknown schemes such as javascript: end up as a harmless https address.
 */
export function normalizeExternalHref(raw: string): string {
  const t = raw.trim();
  if (!t) return '#';
  if (/^(https?|mailto|tel|sms|whatsapp|tg|geo):/i.test(t)) return t;
  if (/^[^\s@/:]+@[^\s@/:]+\.[a-z]{2,}$/i.test(t)) return `mailto:${t}`;
  if (/^\+?[\d\s().-]{7,}$/.test(t)) {
    const digits = t.replace(/[^\d+]/g, '');
    if (digits.replace('+', '').length >= 7 && !/^\d+(\.\d+){3}$/.test(t)) return `tel:${digits}`;
  }
  return `https://${t}`;
}

/**
 * Fills in anything missing from stored page data, so pages saved by older
 * versions, or damaged ones, still render.
 */
export function normalizeLinkTree(raw: unknown): LinkTreeData | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = raw as Partial<LinkTreeData>;
  const text = (val: unknown) => (typeof val === 'string' ? val : '');
  const links = Array.isArray(d.links) ? d.links : [];
  const socials = Array.isArray(d.socials) ? d.socials : [];
  const style = d.style && typeof d.style === 'object' ? d.style : {};
  return {
    name: text(d.name),
    bio: text(d.bio),
    avatarMode: d.avatarMode === 'icon' || d.avatarMode === 'image' ? d.avatarMode : 'initials',
    avatarValue: text(d.avatarValue),
    theme: d.theme && VALID_THEMES.includes(d.theme) ? d.theme : 'light',
    accent: isHex(d.accent) ? d.accent : '#18181B',
    style: { ...DEFAULT_LINK_TREE_STYLE, ...style },
    links: links
      .filter((item): item is LinkTreeItem => Boolean(item) && typeof item === 'object')
      .map((item, idx) => ({
        ...item,
        id: text(item.id) || `link-${idx}`,
        title: text(item.title),
        url: text(item.url),
        icon: text(item.icon) || 'link',
        ...(item.kind === 'contact'
          ? {
              contact: {
                name: text(item.contact?.name),
                phone: text(item.contact?.phone),
                email: text(item.contact?.email),
                org: text(item.contact?.org),
              },
            }
          : {}),
      })),
    socials: socials
      .filter((item) => Boolean(item) && typeof item === 'object')
      .map((item, idx) => ({
        id: text(item.id) || `social-${idx}`,
        icon: text(item.icon) || 'link',
        url: text(item.url),
      })),
    dir: d.dir === 'rtl' || d.dir === 'ltr' ? d.dir : 'auto',
  };
}

function sortKeys(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortKeys);
  if (!val || typeof val !== 'object') return val;
  return Object.fromEntries(
    Object.entries(val)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, v]) => [k, sortKeys(v)]),
  );
}

/**
 * A short id for a page's exact content. The database returns object keys in its
 * own order, so two copies can only be compared after sorting them.
 */
export function fingerprint(data: LinkTreeData): string {
  const text = JSON.stringify(sortKeys(normalizeLinkTree(data)));
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `${text.length}-${(b >>> 0).toString(36)}${(a >>> 0).toString(36)}`;
}

export const EMPTY_LINK_TREE: LinkTreeData = {
  name: '',
  bio: '',
  avatarMode: 'initials',
  avatarValue: '',
  theme: 'light',
  accent: '#18181B',
  style: { ...DEFAULT_LINK_TREE_STYLE },
  links: [],
  socials: [],
  dir: 'auto',
};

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
