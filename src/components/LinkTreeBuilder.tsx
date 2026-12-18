import { ArrowDown, ArrowUp, Paintbrush, Plus, Trash2 } from 'lucide-react';
import type { LinkTreeData } from '../types/qr';
import { VECTOR_ICONS } from '../lib/icon-registry';

interface LinkTreeBuilderProps {
  data: LinkTreeData;
  onChange: (next: LinkTreeData) => void;
  generatedUrl: string;
  onOpenSiteEditor: () => void;
}

const inputCls =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400';

const labelCls = 'mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400';

const FONT_LABELS: Record<LinkTreeData['style']['font'], string> = {
  sans: 'Sans',
  serif: 'Editorial Serif',
  display: 'Modern Display',
  mono: 'Mono',
};

export function LinkTreeBuilder({
  data,
  onChange,
  generatedUrl,
  onOpenSiteEditor,
}: LinkTreeBuilderProps) {
  const updateField = <K extends keyof LinkTreeData>(key: K, val: LinkTreeData[K]) => {
    onChange({ ...data, [key]: val });
  };

  const addLink = () => {
    const next = {
      id: `l-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: '',
      url: '',
      icon: 'link',
    };
    onChange({ ...data, links: [...data.links, next] });
  };

  const updateLink = (idx: number, patch: Partial<LinkTreeData['links'][number]>) => {
    const links = data.links.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChange({ ...data, links });
  };

  const removeLink = (idx: number) => {
    onChange({ ...data, links: data.links.filter((_, i) => i !== idx) });
  };

  const moveLink = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= data.links.length) return;
    const links = [...data.links];
    [links[idx], links[target]] = [links[target], links[idx]];
    onChange({ ...data, links });
  };

  const urlLen = generatedUrl.length;
  const st = data.style;
  const bgPreview =
    st.bgMode === 'gradient'
      ? `linear-gradient(${st.bgAngle}deg, ${st.bgColor}, ${st.bgColor2})`
      : st.bgColor;

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          Link Tree
        </span>
        {urlLen > 900 && (
          <span className="font-mono text-[11px] font-medium text-amber-600 dark:text-amber-400">
            Long URL ({urlLen} chars)
          </span>
        )}
      </div>

      {/* Essential Profile Fields */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="lt-name">
            Display Name
          </label>
          <input
            id="lt-name"
            type="text"
            className={inputCls}
            placeholder="Your Name, Brand, or Event"
            value={data.name}
            onChange={(e) => updateField('name', e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="lt-bio">
            Short Bio
          </label>
          <input
            id="lt-bio"
            type="text"
            className={inputCls}
            placeholder="Role, location, or tagline"
            value={data.bio}
            onChange={(e) => updateField('bio', e.target.value)}
          />
        </div>
      </div>

      {/* Canva-Style Visual Site Editor Entry Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <div
            style={{ background: bgPreview }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/15 shadow-2xs dark:border-white/15"
          >
            <span
              className="h-3.5 w-3.5 rounded-full border border-white/50"
              style={{ backgroundColor: data.accent || '#18181B' }}
            />
          </div>
          <div>
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Site Design
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {FONT_LABELS[st.font]} · {st.btnStyle} buttons · {st.bgMode} background
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSiteEditor}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Paintbrush className="h-3.5 w-3.5" />
          Design Site
        </button>
      </div>

      {/* Links List */}
      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            Links ({data.links.length})
          </span>
          <button
            type="button"
            onClick={addLink}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Link
          </button>
        </div>

        <div className="space-y-2">
          {data.links.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <div className="sm:col-span-3">
                  <select
                    aria-label="Link icon"
                    value={item.icon}
                    onChange={(e) => updateLink(idx, { icon: e.target.value })}
                    className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    {VECTOR_ICONS.map((ic) => (
                      <option key={ic.id} value={ic.id}>
                        {ic.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    placeholder="Button label"
                    value={item.title}
                    onChange={(e) => updateLink(idx, { title: e.target.value })}
                    className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  />
                </div>
                <div className="flex items-center gap-1.5 sm:col-span-5">
                  <input
                    type="url"
                    placeholder="https://..."
                    value={item.url}
                    onChange={(e) => updateLink(idx, { url: e.target.value })}
                    className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  />
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveLink(idx, -1)}
                      className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-800"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === data.links.length - 1}
                      onClick={() => moveLink(idx, 1)}
                      className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-800"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLink(idx)}
                      className="rounded-md p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      title="Remove link"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
