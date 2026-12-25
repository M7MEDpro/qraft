import type { CSSProperties } from 'react';
import type {
  ImageTransform,
  LinkTreeData,
  LinkTreeFont,
  LinkTreeStyle,
} from '../../../types/qr';
import { DEFAULT_IMAGE_TRANSFORM } from '../../../lib/link-tree';
import { relativeLuminance } from '../../../lib/qr-verify';

const SYSTEM = '-apple-system, BlinkMacSystemFont, sans-serif';

/** Every stack names an Arabic font, so mixed pages never fall back to a system face. */
export const FONT_STACKS: Record<LinkTreeFont, { body: string; heading: string }> = {
  sans: { body: `'Inter', 'Cairo', ${SYSTEM}`, heading: `'Inter', 'Cairo', ${SYSTEM}` },
  serif: {
    body: `'Inter', 'Cairo', ${SYSTEM}`,
    heading: "'Playfair Display', 'Amiri', Georgia, serif",
  },
  display: {
    body: `'Space Grotesk', 'Tajawal', ${SYSTEM}`,
    heading: `'Space Grotesk', 'Tajawal', ${SYSTEM}`,
  },
  mono: {
    body: "'JetBrains Mono', 'Cairo', ui-monospace, monospace",
    heading: "'JetBrains Mono', 'Cairo', ui-monospace, monospace",
  },
  cairo: { body: `'Cairo', ${SYSTEM}`, heading: `'Cairo', ${SYSTEM}` },
  tajawal: { body: `'Tajawal', ${SYSTEM}`, heading: `'Tajawal', ${SYSTEM}` },
  amiri: { body: `'Cairo', ${SYSTEM}`, heading: "'Amiri', Georgia, serif" },
};

export function imageStyle(t?: ImageTransform, extraScale = 1): CSSProperties {
  const v = { ...DEFAULT_IMAGE_TRANSFORM, ...t };
  const scale = (v.zoom / 100) * extraScale;
  return {
    objectFit: v.fit === 'contain' ? 'contain' : 'cover',
    transform: `translate(${v.x}%, ${v.y}%) scale(${scale}) scaleX(${v.flipX ? -1 : 1}) scaleY(${v.flipY ? -1 : 1}) rotate(${v.rotate}deg)`,
    transformOrigin: 'center center',
  };
}

export function hasPhotoBackground(st?: LinkTreeStyle): boolean {
  return st?.bgMode === 'image' && Boolean(st.bgImage?.trim());
}

export function isDarkPage(st: LinkTreeStyle): boolean {
  return hasPhotoBackground(st) || relativeLuminance(st.bgColor) < 0.35;
}

export function readableInk(background: string): string {
  return relativeLuminance(background) < 0.45 ? '#FFFFFF' : '#09090B';
}

export function backgroundStyle(st: LinkTreeStyle): CSSProperties {
  return {
    backgroundColor: st.bgColor,
    backgroundImage:
      st.bgMode === 'gradient'
        ? `linear-gradient(${st.bgAngle}deg, ${st.bgColor}, ${st.bgColor2})`
        : undefined,
  };
}

export function patternStyle(st: LinkTreeStyle): CSSProperties | undefined {
  const ink = isDarkPage(st) ? 'rgba(255,255,255,0.08)' : 'rgba(9,9,11,0.08)';
  if (st.pattern === 'dots') {
    return {
      backgroundImage: `radial-gradient(${ink} 1px, transparent 1px)`,
      backgroundSize: '18px 18px',
    };
  }
  if (st.pattern === 'grid') {
    return {
      backgroundImage: `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`,
      backgroundSize: '24px 24px',
    };
  }
  return undefined;
}

export const RADIUS_CLASS = { sharp: 'rounded-none', rounded: 'rounded-xl', pill: 'rounded-full' };

export function buttonStyle(data: LinkTreeData, highlighted?: boolean): CSSProperties {
  const st = data.style;
  const dark = isDarkPage(st);
  if (highlighted) {
    return {
      backgroundColor: data.accent,
      color: readableInk(data.accent),
      borderColor: data.accent,
      borderWidth: '1.5px',
    };
  }
  switch (st.btnStyle) {
    case 'outline':
      return {
        backgroundColor: 'transparent',
        color: st.btnTextColor,
        borderColor: st.btnBorderColor,
        borderWidth: '1.5px',
      };
    case 'soft':
      return {
        backgroundColor: dark ? 'rgba(255,255,255,0.12)' : `${data.accent}14`,
        color: st.btnTextColor,
        borderColor: 'transparent',
        borderWidth: '1px',
      };
    case 'glass':
      return {
        backgroundColor: dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.65)',
        color: dark ? '#FFFFFF' : st.btnTextColor,
        borderColor: dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.75)',
        borderWidth: '1px',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      };
    case 'shadow':
      return {
        backgroundColor: st.btnColor,
        color: st.btnTextColor,
        borderColor: st.btnBorderColor,
        borderWidth: '2px',
        boxShadow: `3px 3px 0 0 ${st.btnBorderColor}`,
      };
    default:
      return {
        backgroundColor: st.btnColor,
        color: st.btnTextColor,
        borderColor: st.btnBorderColor,
        borderWidth: '1px',
      };
  }
}
