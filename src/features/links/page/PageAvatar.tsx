import type { LinkTreeData } from '../../../types/qr';
import { VectorIcon } from '../../../ui/VectorIcon';
import { hasPhotoBackground, imageStyle, readableInk } from './page-style';

const SQUARE = { sm: 'h-16 w-16', md: 'h-20 w-20', lg: 'h-24 w-24', xl: 'h-28 w-28' };
const WIDE = { sm: 'h-14 w-36', md: 'h-16 w-44', lg: 'h-20 w-52', xl: 'h-24 w-60' };

function initialsOf(data: LinkTreeData): string {
  const typed = data.avatarValue.trim();
  if (typed && data.avatarMode === 'initials') return typed.slice(0, 2).toUpperCase();
  const words = data.name.trim().split(/\s+/).filter(Boolean);
  // Two Arabic letters side by side join into something that reads like a word.
  const count = /[\u0600-\u06FF]/.test(data.name) ? 1 : 2;
  return words
    .slice(0, count)
    .map((word) => [...word][0])
    .join('')
    .toUpperCase();
}

export function PageAvatar({ data }: { data: LinkTreeData }) {
  const st = data.style;
  const size = (st.avatarShape === 'wide' ? WIDE : SQUARE)[st.avatarSize ?? 'md'];
  const shape = `${size} shrink-0 overflow-hidden border-2 ${
    st.avatarShape === 'circle' ? 'rounded-full' : 'rounded-2xl'
  }`;
  const borderColor = hasPhotoBackground(st) ? 'rgba(255,255,255,0.4)' : st.bgColor;

  if (data.avatarMode === 'image' && data.avatarValue.trim()) {
    const backdrop = {
      transparent: st.avatarTransform?.fit === 'contain' ? 'rgba(255,255,255,0.12)' : undefined,
      white: '#FFFFFF',
      dark: '#09090B',
      accent: data.accent,
    }[st.avatarBg ?? 'transparent'];
    return (
      <div className={shape} style={{ borderColor, backgroundColor: backdrop, padding: st.avatarPadding || undefined }}>
        <img
          src={data.avatarValue.trim()}
          alt={data.name}
          className="h-full w-full"
          style={imageStyle(st.avatarTransform)}
        />
      </div>
    );
  }

  const initials = initialsOf(data);
  return (
    <div
      aria-hidden="true"
      className={`${shape} flex items-center justify-center text-xl font-semibold`}
      style={{ borderColor, backgroundColor: data.accent, color: readableInk(data.accent) }}
    >
      {data.avatarMode === 'icon' || !initials ? (
        <VectorIcon id={data.avatarMode === 'icon' ? data.avatarValue || 'link' : 'link'} className="h-7 w-7" />
      ) : (
        initials
      )}
    </div>
  );
}
