import { useState, type CSSProperties, type MouseEvent } from 'react';
import { ArrowUpRight, Download, Play } from 'lucide-react';
import type { LinkTreeData, LinkTreeItem } from '../../../types/qr';
import { buildContactCard, parseEmbed, type Embed } from '../../../lib/link-page';
import { normalizeExternalHref } from '../../../lib/link-tree';
import { VectorIcon } from '../../../ui/VectorIcon';
import { buttonStyle, FONT_STACKS, RADIUS_CLASS } from './page-style';

interface PageItemProps {
  item: LinkTreeItem;
  data: LinkTreeData;
  /** Set in the editor: items select instead of opening. */
  onSelect?: () => void;
  onOpen?: () => void;
}

function saveContact(item: LinkTreeItem) {
  if (!item.contact) return;
  const pageUrl = window.location.pathname.startsWith('/p/') ? window.location.href : '';
  const blob = new Blob([buildContactCard(item.contact, pageUrl)], { type: 'text/vcard' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${item.contact.name.trim() || 'contact'}.vcf`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function EmbedFrame({ embed, title, live, onOpen }: { embed: Embed; title: string; live: boolean; onOpen?: () => void }) {
  const [playing, setPlaying] = useState(false);

  if (embed.provider === 'spotify') {
    return (
      <iframe
        src={embed.src}
        title={title || 'Spotify'}
        loading="lazy"
        allow="encrypted-media; clipboard-write"
        height={embed.height}
        className={`block w-full rounded-xl border-0 ${live ? '' : 'pointer-events-none'}`}
      />
    );
  }

  // YouTube loads only after a tap, which keeps the page light and private.
  return (
    <div className={`relative overflow-hidden rounded-xl bg-black ${embed.short ? 'mx-auto aspect-[9/16] max-w-[260px]' : 'aspect-video'}`}>
      {playing ? (
        <iframe
          src={embed.src}
          title={title || 'YouTube'}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          aria-label={title ? `Play ${title}` : 'Play video'}
          tabIndex={live ? 0 : -1}
          onClick={() => {
            if (!live) return;
            setPlaying(true);
            onOpen?.();
          }}
          className="absolute inset-0 h-full w-full"
        >
          <img src={embed.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
          <span className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white">
            <Play className="h-5 w-5 fill-current" />
          </span>
        </button>
      )}
    </div>
  );
}

export function PageItem({ item, data, onSelect, onOpen }: PageItemProps) {
  const st = data.style;
  const grid = st.layout === 'grid';

  if (item.kind === 'heading') {
    return (
      <h2
        onClick={onSelect}
        style={{ color: st.textColor, fontFamily: FONT_STACKS[st.font].heading }}
        className={`px-1 pt-3 text-sm font-semibold ${st.align === 'left' ? 'text-start' : 'text-center'}`}
      >
        {item.title}
      </h2>
    );
  }

  if (item.kind === 'embed') {
    const embed = parseEmbed(item.url);
    if (embed) {
      return (
        <div onClick={onSelect}>
          <EmbedFrame embed={embed} title={item.title} live={!onSelect} onOpen={onOpen} />
          {item.title.trim() && (
            <p style={{ color: st.subtextColor }} className="mt-1.5 px-1 text-center text-xs">
              {item.title}
            </p>
          )}
        </div>
      );
    }
    // An address without a player still works as a normal button.
  }

  const isContact = item.kind === 'contact';
  const look = buttonStyle(data, item.highlight);
  const anim = st.btnAnim ?? 'lift';
  const className = `group flex w-full ${RADIUS_CLASS[st.btnRadius]} ${anim === 'none' ? '' : `lt-anim-${anim}`} ${
    grid
      ? `h-full flex-col items-center justify-center gap-2 px-3 py-4 text-center ${st.btnRadius === 'pill' ? 'rounded-3xl!' : ''}`
      : 'min-h-14 items-center gap-3 px-4 py-2.5 text-start'
  }`;
  const style = { ...look, '--lt-glow-color': data.accent } as CSSProperties;

  const body = (
    <>
      {item.icon === 'custom' && item.customIcon?.trim() ? (
        <img src={item.customIcon.trim()} alt="" className="h-8 w-8 shrink-0 rounded-lg object-contain" />
      ) : (
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${look.color}18` }}
        >
          <VectorIcon id={item.icon} />
        </span>
      )}
      <span className="min-w-0 max-w-full flex-1">
        <span className={`line-clamp-2 leading-snug font-medium break-words ${grid ? 'text-[13px]' : 'text-[15px]'}`}>
          {item.title.trim() || item.contact?.name || item.url.trim()}
        </span>
        {item.subtitle?.trim() && (
          <span className="mt-0.5 line-clamp-2 text-xs opacity-75">{item.subtitle.trim()}</span>
        )}
      </span>
      {!grid &&
        (isContact ? (
          <Download className="h-4 w-4 shrink-0 opacity-60" strokeWidth={1.8} />
        ) : (
          <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60 rtl:-scale-x-100" strokeWidth={1.8} />
        ))}
    </>
  );

  if (onSelect || isContact) {
    return (
      <button
        type="button"
        tabIndex={onSelect ? -1 : 0}
        onClick={() => {
          if (onSelect) return onSelect();
          saveContact(item);
          onOpen?.();
        }}
        style={style}
        className={className}
      >
        {body}
      </button>
    );
  }

  const href = normalizeExternalHref(item.url);
  const external = /^https?:/i.test(href);
  const handleClick = (e: MouseEvent) => {
    if (href === '#') e.preventDefault();
    else onOpen?.();
  };
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onClick={handleClick}
      style={style}
      className={className}
    >
      {body}
    </a>
  );
}
