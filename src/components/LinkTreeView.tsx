import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ImageTransform, LinkTreeData, LinkTreeFont } from '../types/qr';
import { getVectorIcon } from '../lib/icon-registry';
import {
  DEFAULT_IMAGE_TRANSFORM,
  DEFAULT_LINK_TREE_STYLE,
  normalizeExternalHref,
} from '../lib/link-tree';
import { relativeLuminance } from '../lib/qr-verify';

function buildImageTransformStyle(t?: ImageTransform, extraScale = 1): CSSProperties {
  const zoom = t?.zoom ?? DEFAULT_IMAGE_TRANSFORM.zoom;
  const x = t?.x ?? DEFAULT_IMAGE_TRANSFORM.x;
  const y = t?.y ?? DEFAULT_IMAGE_TRANSFORM.y;
  const rotate = t?.rotate ?? DEFAULT_IMAGE_TRANSFORM.rotate;
  const scale = (zoom / 100) * extraScale;
  const flipX = t?.flipX ? -1 : 1;
  const flipY = t?.flipY ? -1 : 1;
  return {
    objectFit: t?.fit === 'contain' ? 'contain' : 'cover',
    transform: `translate(${x}%, ${y}%) scale(${scale}) scaleX(${flipX}) scaleY(${flipY}) rotate(${rotate}deg)`,
    transformOrigin: 'center center',
  };
}

export type LinkTreeEditorZone = 'background' | 'header' | 'text' | 'buttons';

interface LinkTreeViewProps {
  data: LinkTreeData;
  compact?: boolean;
  editorMode?: boolean;
  selectedZone?: LinkTreeEditorZone | null;
  onSelectZone?: (zone: LinkTreeEditorZone) => void;
}

const FONT_STACKS: Record<LinkTreeFont, { body: string; heading: string }> = {
  sans: {
    body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    heading: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  serif: {
    body: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    heading: "'Playfair Display', Georgia, serif",
  },
  display: {
    body: "'Space Grotesk', 'Inter', sans-serif",
    heading: "'Space Grotesk', 'Inter', sans-serif",
  },
  mono: {
    body: "'JetBrains Mono', ui-monospace, monospace",
    heading: "'JetBrains Mono', ui-monospace, monospace",
  },
};

export function LinkTreeView({
  data,
  compact = false,
  editorMode = false,
  selectedZone = null,
  onSelectZone,
}: LinkTreeViewProps) {
  const st = { ...DEFAULT_LINK_TREE_STYLE, ...(data.style ?? {}) };
  const fonts = FONT_STACKS[st.font] ?? FONT_STACKS.sans;
  const hasBgImage = st.bgMode === 'image' && Boolean(st.bgImage?.trim());
  const isDarkBg = hasBgImage ? true : relativeLuminance(st.bgColor) < 0.35;

  const initials =
    data.avatarValue.trim().slice(0, 2).toUpperCase() ||
    data.name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() ||
    'QR';

  const iconDef = getVectorIcon(data.avatarValue || 'link');

  // Background CSS (Solid, Linear Gradient, or Photo)
  const bgStyle: CSSProperties = {
    fontFamily: fonts.body,
    color: st.textColor,
    backgroundColor: st.bgColor,
    backgroundImage:
      st.bgMode === 'gradient'
        ? `linear-gradient(${st.bgAngle}deg, ${st.bgColor}, ${st.bgColor2})`
        : undefined,
  };

  const patternColor = isDarkBg ? 'rgba(255,255,255,0.08)' : 'rgba(9,9,11,0.08)';
  const patternStyle: CSSProperties | undefined =
    st.pattern === 'dots'
      ? {
          backgroundImage: `radial-gradient(${patternColor} 1px, transparent 1px)`,
          backgroundSize: '18px 18px',
        }
      : st.pattern === 'grid'
        ? {
            backgroundImage: `linear-gradient(to right, ${patternColor} 1px, transparent 1px), linear-gradient(to bottom, ${patternColor} 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }
        : undefined;

  const radiusCls =
    st.btnRadius === 'sharp'
      ? 'rounded-none'
      : st.btnRadius === 'pill'
        ? 'rounded-full'
        : 'rounded-xl';

  const isWideAvatar = st.avatarShape === 'wide';
  const avatarRadiusCls = isWideAvatar
    ? 'rounded-2xl'
    : st.avatarShape === 'rounded'
      ? 'rounded-2xl'
      : 'rounded-full';
  const avatarSizeCls = isWideAvatar
    ? st.avatarSize === 'xl'
      ? 'h-24 w-60'
      : st.avatarSize === 'lg'
        ? 'h-20 w-52'
        : st.avatarSize === 'sm'
          ? 'h-14 w-36'
          : 'h-16 w-44'
    : st.avatarSize === 'xl'
      ? 'h-28 w-28'
      : st.avatarSize === 'lg'
        ? 'h-24 w-24'
        : st.avatarSize === 'sm'
          ? 'h-16 w-16'
          : 'h-20 w-20';
  const avatarBackdropColor =
    st.avatarBg === 'white'
      ? '#FFFFFF'
      : st.avatarBg === 'dark'
        ? '#09090B'
        : st.avatarBg === 'accent'
          ? data.accent || '#18181B'
          : st.avatarTransform?.fit === 'contain'
            ? 'rgba(255,255,255,0.12)'
            : undefined;
  const isLeft = st.align === 'left';
  const isGrid = st.layout === 'grid';
  const spacingCls = isGrid
    ? st.btnSpacing === 'compact'
      ? 'gap-2'
      : st.btnSpacing === 'relaxed'
        ? 'gap-3.5'
        : 'gap-2.5'
    : st.btnSpacing === 'compact'
      ? 'space-y-2'
      : st.btnSpacing === 'relaxed'
        ? 'space-y-3.5'
        : 'space-y-2.5';
  const btnAnim = st.btnAnim ?? 'lift';
  const animCls = btnAnim !== 'none' ? `lt-anim-${btnAnim}` : '';
  const entranceCls = st.btnEntrance !== false ? 'lt-entrance' : '';

  const getButtonInlineStyle = (highlighted?: boolean): CSSProperties => {
    if (highlighted) {
      const accentColor = data.accent || '#18181B';
      const ink = relativeLuminance(accentColor) < 0.45 ? '#FFFFFF' : '#09090B';
      return {
        backgroundColor: accentColor,
        color: ink,
        borderColor: accentColor,
        borderWidth: '1.5px',
      };
    }
    if (st.btnStyle === 'outline') {
      return {
        backgroundColor: 'transparent',
        color: st.btnTextColor,
        borderColor: st.btnBorderColor,
        borderWidth: '1.5px',
      };
    }
    if (st.btnStyle === 'soft') {
      return {
        backgroundColor: isDarkBg ? 'rgba(255,255,255,0.12)' : `${data.accent || '#18181B'}14`,
        color: st.btnTextColor,
        borderColor: 'transparent',
        borderWidth: '1px',
      };
    }
    if (st.btnStyle === 'glass') {
      return {
        backgroundColor: isDarkBg ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.65)',
        color: isDarkBg ? '#FFFFFF' : st.btnTextColor,
        borderColor: isDarkBg ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.75)',
        borderWidth: '1px',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      };
    }
    if (st.btnStyle === 'shadow') {
      return {
        backgroundColor: st.btnColor,
        color: st.btnTextColor,
        borderColor: st.btnBorderColor,
        borderWidth: '2px',
        boxShadow: `3px 3px 0 0 ${st.btnBorderColor}`,
      };
    }
    return {
      backgroundColor: st.btnColor,
      color: st.btnTextColor,
      borderColor: st.btnBorderColor,
      borderWidth: '1px',
    };
  };

  const zoneRingCls = (zone: LinkTreeEditorZone) => {
    if (!editorMode) return '';
    const active = selectedZone === zone;
    return `relative cursor-pointer rounded-xl transition-shadow ${
      active
        ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-transparent'
        : 'hover:ring-1 hover:ring-blue-400/70 hover:ring-offset-2 hover:ring-offset-transparent'
    }`;
  };

  const hasCover = st.coverStyle !== 'none';
  const hasCoverImage = st.coverStyle === 'image' && Boolean(st.coverImage.trim());
  const coverStyleObj: CSSProperties = hasCoverImage
    ? { backgroundColor: st.bgColor }
    : st.coverStyle === 'gradient'
      ? {
          backgroundImage: `linear-gradient(135deg, ${data.accent || '#18181B'}, ${st.bgColor2 || '#2563EB'})`,
        }
      : {
          backgroundColor: data.accent || '#18181B',
        };

  const visibleLinks = data.links.filter((l) => l.title.trim() || l.url.trim());

  return (
    <div
      style={bgStyle}
      onClick={editorMode ? () => onSelectZone?.('background') : undefined}
      className={`relative flex w-full flex-col items-center overflow-hidden ${
        compact ? 'min-h-[420px]' : 'min-h-screen'
      } ${editorMode ? 'cursor-pointer select-none' : ''}`}
    >
      {/* Full-Bleed Photo Background with Optional Blur & Readability Overlay */}
      {hasBgImage && (
        <>
          <img
            src={st.bgImage.trim()}
            alt=""
            aria-hidden="true"
            style={{
              ...buildImageTransformStyle(st.bgTransform, st.bgBlur > 0 ? 1.06 : 1),
              filter: st.bgBlur > 0 ? `blur(${st.bgBlur}px)` : undefined,
            }}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
          <div
            aria-hidden="true"
            style={{ backgroundColor: `rgba(0,0,0,${st.bgOverlay / 100})` }}
            className="pointer-events-none absolute inset-0"
          />
        </>
      )}

      {/* Subtle Pattern Overlay */}
      {patternStyle && (
        <div
          aria-hidden="true"
          style={patternStyle}
          className="pointer-events-none absolute inset-0"
        />
      )}

      {/* Optional Top Cover Banner */}
      {hasCover && (
        <div
          onClick={
            editorMode
              ? (e) => {
                  e.stopPropagation();
                  onSelectZone?.('header');
                }
              : undefined
          }
          style={coverStyleObj}
          className={`relative z-10 w-full overflow-hidden ${compact ? 'h-24' : 'h-32 sm:h-40'}`}
        >
          {hasCoverImage && (
            <img
              src={st.coverImage.trim()}
              alt=""
              className="h-full w-full"
              style={buildImageTransformStyle(st.coverTransform)}
            />
          )}
        </div>
      )}

      {/* Content Container */}
      <div
        className={`relative z-10 w-full max-w-[440px] ${
          compact ? 'px-5 pb-7' : 'px-4 pb-16 sm:pb-20'
        } ${hasCover ? '-mt-9' : compact ? 'pt-7' : 'pt-12 sm:pt-16'}`}
      >
        {/* Header / Avatar */}
        <div
          onClick={
            editorMode
              ? (e) => {
                  e.stopPropagation();
                  onSelectZone?.('header');
                }
              : undefined
          }
          className={`flex flex-col ${isLeft ? 'items-start' : 'items-center'} ${zoneRingCls('header')} p-1`}
        >
          {editorMode && selectedZone === 'header' && (
            <span className="absolute -top-2.5 right-2 rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white uppercase">
              Header
            </span>
          )}
          {data.avatarMode === 'image' && data.avatarValue.trim() ? (
            <div
              className={`${avatarSizeCls} overflow-hidden border-2 shadow-xs ${avatarRadiusCls}`}
              style={{
                borderColor: hasBgImage ? 'rgba(255,255,255,0.4)' : st.bgColor,
                backgroundColor: avatarBackdropColor,
                padding: st.avatarPadding ? `${st.avatarPadding}px` : undefined,
              }}
            >
              <img
                src={data.avatarValue.trim()}
                alt={data.name || 'Profile avatar'}
                className="h-full w-full"
                style={buildImageTransformStyle(st.avatarTransform)}
              />
            </div>
          ) : data.avatarMode === 'icon' ? (
            <div
              className={`flex ${avatarSizeCls} items-center justify-center border-2 text-white shadow-xs ${avatarRadiusCls}`}
              style={{
                backgroundColor: data.accent || '#18181B',
                borderColor: hasBgImage ? 'rgba(255,255,255,0.4)' : st.bgColor,
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-7 w-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                dangerouslySetInnerHTML={{ __html: iconDef.svg }}
              />
            </div>
          ) : (
            <div
              className={`flex ${avatarSizeCls} items-center justify-center border-2 text-lg font-semibold tracking-tight text-white shadow-xs ${avatarRadiusCls}`}
              style={{
                backgroundColor: data.accent || '#18181B',
                borderColor: hasBgImage ? 'rgba(255,255,255,0.4)' : st.bgColor,
              }}
            >
              {initials}
            </div>
          )}
        </div>

        {/* Title & Bio */}
        <div
          onClick={
            editorMode
              ? (e) => {
                  e.stopPropagation();
                  onSelectZone?.('text');
                }
              : undefined
          }
          className={`mt-3 ${isLeft ? 'text-left' : 'text-center'} ${zoneRingCls('text')} px-2 py-1`}
        >
          {editorMode && selectedZone === 'text' && (
            <span className="absolute -top-2.5 right-2 rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white uppercase">
              Text
            </span>
          )}
          <h1
            style={{ fontFamily: fonts.heading, color: st.textColor }}
            className="text-xl font-bold tracking-tight"
          >
            {data.name.trim() || 'Untitled Page'}
          </h1>

          {data.bio.trim() && (
            <p
              style={{ color: st.subtextColor }}
              className={`mt-1 text-xs leading-relaxed sm:text-sm ${isLeft ? '' : 'mx-auto max-w-xs'}`}
            >
              {data.bio.trim()}
            </p>
          )}
        </div>

        {/* Links (List or 2-Col Grid) */}
        <div
          onClick={
            editorMode
              ? (e) => {
                  e.stopPropagation();
                  onSelectZone?.('buttons');
                }
              : undefined
          }
          className={`mt-6 ${isGrid ? `grid grid-cols-2 ${spacingCls}` : spacingCls} ${zoneRingCls('buttons')} p-1`}
        >
          {editorMode && selectedZone === 'buttons' && (
            <span className="absolute -top-2.5 right-2 rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white uppercase">
              Buttons
            </span>
          )}
          {visibleLinks.length === 0 ? (
            <div
              style={{ color: st.subtextColor, borderColor: st.btnBorderColor }}
              className={`${isGrid ? 'col-span-2' : ''} rounded-xl border border-dashed px-4 py-8 text-center text-xs`}
            >
              Add links to populate this page.
            </div>
          ) : (
            visibleLinks.map((item, idx) => {
              const ic = getVectorIcon(item.icon);
              const href = normalizeExternalHref(item.url);
              const btnInline = getButtonInlineStyle(item.highlight);
              const iconColor = (btnInline.color as string) || st.btnTextColor;
              const styleWithVars = {
                ...btnInline,
                ['--lt-idx' as string]: idx,
                ['--lt-glow-color' as string]: data.accent || '#2563EB',
              } as CSSProperties;
              return (
                <a
                  key={item.id}
                  href={editorMode ? undefined : href}
                  target={editorMode ? undefined : '_blank'}
                  rel={editorMode ? undefined : 'noopener noreferrer'}
                  onClick={
                    editorMode
                      ? (e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onSelectZone?.('buttons');
                        }
                      : undefined
                  }
                  style={styleWithVars}
                  className={`group flex active:scale-[0.99] ${radiusCls} ${animCls} ${entranceCls} ${
                    isGrid
                      ? 'flex-col items-center justify-center gap-2 px-3 py-4 text-center'
                      : 'items-center justify-between gap-3 px-4 py-3'
                  }`}
                >
                  <div
                    className={`flex min-w-0 items-center ${
                      isGrid ? 'flex-col gap-2' : 'gap-3'
                    }`}
                  >
                    {item.icon === 'custom' && item.customIcon?.trim() ? (
                      <img
                        src={item.customIcon.trim()}
                        alt=""
                        className="h-8 w-8 shrink-0 rounded-lg object-contain"
                      />
                    ) : (
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${iconColor}18`,
                          color: iconColor,
                        }}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          dangerouslySetInnerHTML={{ __html: ic.svg }}
                        />
                      </span>
                    )}
                    <div className={`min-w-0 ${isGrid ? 'text-center' : 'text-left'}`}>
                      <span
                        className={`block truncate font-medium ${isGrid ? 'max-w-full text-xs' : 'text-sm'}`}
                      >
                        {item.title.trim() || item.url.trim()}
                      </span>
                      {item.subtitle?.trim() && (
                        <span className="mt-0.5 block truncate text-[11px] opacity-70">
                          {item.subtitle.trim()}
                        </span>
                      )}
                    </div>
                  </div>
                  {!isGrid && (
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 opacity-55 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      strokeWidth={1.8}
                    />
                  )}
                </a>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
