import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import type { LinkTreeData, LinkTreeItem } from '../../../types/qr';
import { getVectorIcon } from '../../../lib/icon-registry';
import { resolveDirection, visibleItems } from '../../../lib/link-page';
import { DEFAULT_LINK_TREE_STYLE, normalizeExternalHref } from '../../../lib/link-tree';
import { VectorIcon } from '../../../ui/VectorIcon';
import { PageAvatar } from './PageAvatar';
import { PageItem } from './PageItem';
import {
  backgroundStyle,
  FONT_STACKS,
  hasPhotoBackground,
  imageStyle,
  patternStyle,
} from './page-style';

/** What the owner tapped in the preview: a design area, or one item by id. */
export type PageTarget = 'background' | 'header' | 'text' | { item: string };

interface LinkTreeViewProps {
  data: LinkTreeData;
  /** Inside the phone preview rather than filling the window. */
  compact?: boolean;
  /** Set in the editor: taps select instead of opening links. */
  onSelect?: (target: PageTarget) => void;
  onOpenItem?: (item: LinkTreeItem) => void;
  footer?: ReactNode;
}

const GAP = { compact: 'gap-2', normal: 'gap-2.5', relaxed: 'gap-4' };

export function LinkTreeView({ data: raw, compact, onSelect, onOpenItem, footer }: LinkTreeViewProps) {
  const st = { ...DEFAULT_LINK_TREE_STYLE, ...raw.style };
  const data = { ...raw, style: st, accent: raw.accent || '#18181B' };
  const dir = resolveDirection(data);
  const fonts = FONT_STACKS[st.font] ?? FONT_STACKS.sans;
  const photo = hasPhotoBackground(st);
  const pattern = patternStyle(st);
  const items = visibleItems(data);
  const socials = (data.socials ?? []).filter((s) => s.url.trim());
  const start = st.align === 'left';
  const grid = st.layout === 'grid';
  const hasCover = st.coverStyle !== 'none';
  const editing = Boolean(onSelect);

  const pick = (target: PageTarget) =>
    onSelect
      ? (e: MouseEvent) => {
          e.stopPropagation();
          onSelect(target);
        }
      : undefined;
  const editable = editing
    ? 'cursor-pointer rounded-xl outline-offset-4 hover:outline-2 hover:outline-dashed hover:outline-blue-500'
    : '';

  const coverStyle: CSSProperties =
    st.coverStyle === 'image'
      ? { backgroundColor: data.accent }
      : st.coverStyle === 'gradient'
        ? { backgroundImage: `linear-gradient(135deg, ${data.accent}, ${st.bgColor2})` }
        : { backgroundColor: data.accent };

  return (
    <div
      dir={dir}
      onClick={pick('background')}
      style={{ ...backgroundStyle(st), fontFamily: fonts.body, color: st.textColor }}
      className={`relative isolate flex w-full flex-col items-center overflow-hidden ${
        compact ? 'min-h-full' : 'min-h-dvh'
      } ${editing ? 'cursor-pointer select-none' : ''}`}
    >
      {photo && (
        <>
          <img
            src={st.bgImage.trim()}
            alt=""
            style={{
              ...imageStyle(st.bgTransform, st.bgBlur > 0 ? 1.06 : 1),
              filter: st.bgBlur > 0 ? `blur(${st.bgBlur}px)` : undefined,
            }}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
          <div
            style={{ backgroundColor: `rgba(0,0,0,${st.bgOverlay / 100})` }}
            className="pointer-events-none absolute inset-0"
          />
        </>
      )}
      {pattern && <div style={pattern} className="pointer-events-none absolute inset-0" />}

      {hasCover && (
        <div
          onClick={pick('header')}
          style={coverStyle}
          className={`relative w-full shrink-0 overflow-hidden ${compact ? 'h-28' : 'h-32 sm:h-44'}`}
        >
          {st.coverStyle === 'image' && st.coverImage.trim() && (
            <img src={st.coverImage.trim()} alt="" className="h-full w-full" style={imageStyle(st.coverTransform)} />
          )}
        </div>
      )}

      <div
        className={`relative flex w-full max-w-[480px] flex-1 flex-col px-5 ${compact ? 'pb-8' : 'pb-10'} ${
          hasCover ? '-mt-10' : compact ? 'pt-14' : 'pt-16'
        }`}
      >
        <header className={`flex flex-col ${start ? 'items-start text-start' : 'items-center text-center'}`}>
          <div onClick={pick('header')} className={editable}>
            <PageAvatar data={data} />
          </div>
          <div onClick={pick('text')} className={`mt-3 max-w-full ${editable}`}>
            <h1
              style={{ fontFamily: fonts.heading }}
              className={`text-2xl leading-tight font-bold break-words ${data.name.trim() || !editing ? '' : 'opacity-40'}`}
            >
              {data.name.trim() || (editing ? 'Your name' : '')}
            </h1>
            {(data.bio.trim() || editing) && (
              <p
                style={{ color: st.subtextColor }}
                className={`mt-1.5 max-w-sm text-sm leading-relaxed break-words whitespace-pre-line ${
                  data.bio.trim() ? '' : 'opacity-60'
                }`}
              >
                {data.bio.trim() || 'A line about you'}
              </p>
            )}
          </div>

          {socials.length > 0 && (
            <ul className={`mt-3 flex flex-wrap gap-1 ${start ? '-ms-2.5' : 'justify-center'}`}>
              {socials.map((social) => (
                <li key={social.id}>
                  <a
                    href={editing ? undefined : normalizeExternalHref(social.url)}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={getVectorIcon(social.icon).label}
                    onClick={() =>
                      !editing &&
                      onOpenItem?.({ id: social.id, title: '', url: social.url, icon: social.icon })
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-full transition-opacity hover:opacity-65"
                  >
                    <VectorIcon id={social.icon} className="h-[22px] w-[22px]" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </header>

        <div className={`mt-6 ${grid ? 'grid grid-cols-2' : 'flex flex-col'} ${GAP[st.btnSpacing ?? 'normal']}`}>
          {items.map((item, idx) => (
            <div
              key={item.id}
              data-item={item.id}
              onClick={editing ? (e) => e.stopPropagation() : undefined}
              style={{ '--lt-idx': idx } as CSSProperties}
              className={`min-w-0 ${st.btnEntrance !== false ? 'lt-entrance' : ''} ${
                grid && (item.kind === 'heading' || item.kind === 'embed') ? 'col-span-2' : ''
              }`}
            >
              <PageItem
                item={item}
                data={data}
                onSelect={onSelect ? () => onSelect({ item: item.id }) : undefined}
                onOpen={() => onOpenItem?.(item)}
              />
            </div>
          ))}
          {editing && items.length === 0 && (
            <p
              style={{ borderColor: st.subtextColor, color: st.subtextColor }}
              className="col-span-2 rounded-xl border border-dashed px-4 py-8 text-center text-sm"
            >
              Your links will show here
            </p>
          )}
        </div>

        {footer && (
          <footer
            style={{ color: photo ? '#FFFFFF' : st.subtextColor }}
            className="mt-auto flex items-center justify-center gap-4 pt-12 text-xs"
          >
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}
