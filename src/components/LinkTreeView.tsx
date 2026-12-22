import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { LinkTreeData, LinkTreeFont } from '../types/qr';
import { getVectorIcon } from '../lib/icon-registry';
import { DEFAULT_LINK_TREE_STYLE, normalizeExternalHref } from '../lib/link-tree';
import { relativeLuminance } from '../lib/qr-verify';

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
  const st = data.style ?? DEFAULT_LINK_TREE_STYLE;
  const fonts = FONT_STACKS[st.font] ?? FONT_STACKS.sans;
  const isDarkBg = relativeLuminance(st.bgColor) < 0.35;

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

  // Background CSS (Solid or Linear Gradient + optional Dots/Grid pattern)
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

  const avatarRadiusCls = st.avatarShape === 'rounded' ? 'rounded-2xl' : 'rounded-full';
  const isLeft = st.align === 'left';

  const getButtonInlineStyle = (): CSSProperties => {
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
        backgroundColor: isDarkBg ? 'rgba(255,255,255,0.1)' : `${data.accent || '#18181B'}14`,
        color: st.btnTextColor,
        borderColor: 'transparent',
        borderWidth: '1px',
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
  const coverStyleObj: CSSProperties =
    st.coverStyle === 'image' && st.coverImage.trim()
      ? {
          backgroundImage: `url("${st.coverImage.trim()}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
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
      onClick={
        editorMode
          ? () => onSelectZone?.('background')
          : undefined
      }
      className={`relative flex w-full flex-col items-center overflow-hidden ${
        compact ? 'min-h-[420px]' : 'min-h-screen'
      } ${editorMode ? 'cursor-pointer select-none' : ''}`}
    >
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
          className={`relative z-10 w-full ${compact ? 'h-24' : 'h-32 sm:h-40'}`}
        />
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
            <img
              src={data.avatarValue.trim()}
              alt={data.name || 'Profile avatar'}
              className={`h-16 w-16 border-2 object-cover shadow-xs ${avatarRadiusCls}`}
              style={{ borderColor: st.bgColor }}
            />
          ) : data.avatarMode === 'icon' ? (
            <div
              className={`flex h-16 w-16 items-center justify-center border-2 text-white shadow-xs ${avatarRadiusCls}`}
              style={{ backgroundColor: data.accent || '#18181B', borderColor: st.bgColor }}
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
              className={`flex h-16 w-16 items-center justify-center border-2 text-lg font-semibold tracking-tight text-white shadow-xs ${avatarRadiusCls}`}
              style={{ backgroundColor: data.accent || '#18181B', borderColor: st.bgColor }}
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

        {/* Links */}
        <div
          onClick={
            editorMode
              ? (e) => {
                  e.stopPropagation();
                  onSelectZone?.('buttons');
                }
              : undefined
          }
          className={`mt-6 space-y-2.5 ${zoneRingCls('buttons')} p-1`}
        >
          {editorMode && selectedZone === 'buttons' && (
            <span className="absolute -top-2.5 right-2 rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white uppercase">
              Buttons
            </span>
          )}
          {visibleLinks.length === 0 ? (
            <div
              style={{ color: st.subtextColor, borderColor: st.btnBorderColor }}
              className="rounded-xl border border-dashed px-4 py-8 text-center text-xs"
            >
              Add links to populate this page.
            </div>
          ) : (
            visibleLinks.map((item) => {
              const ic = getVectorIcon(item.icon);
              const href = normalizeExternalHref(item.url);
              const btnInline = getButtonInlineStyle();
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
                  style={btnInline}
                  className={`group flex items-center justify-between gap-3 px-4 py-3 transition-transform active:scale-[0.99] ${radiusCls}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.icon === 'custom' && item.customIcon?.trim() ? (
                      <img
                        src={item.customIcon.trim()}
                        alt=""
                        className="h-7 w-7 shrink-0 rounded-lg object-contain"
                      />
                    ) : (
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: `${st.btnTextColor}14`,
                          color: st.btnTextColor,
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
                    <span className="truncate text-sm font-medium">
                      {item.title.trim() || item.url.trim()}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 opacity-55 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.8}
                  />
                </a>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
