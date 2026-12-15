import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react';
import type { LinkTreeData, LinkTreeTheme } from '../types/qr';
import { VECTOR_ICONS } from '../lib/icon-registry';

interface LinkTreeBuilderProps {
  data: LinkTreeData;
  onChange: (next: LinkTreeData) => void;
  generatedUrl: string;
}

const inputCls =
  'w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-zinc-400';

const labelCls = 'mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400';

const THEMES: { id: LinkTreeTheme; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'stone', label: 'Warm Stone' },
  { id: 'contrast', label: 'High Contrast' },
];

export function LinkTreeBuilder({ data, onChange, generatedUrl }: LinkTreeBuilderProps) {
  const [showAppearance, setShowAppearance] = useState(false);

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
  const densityLabel =
    urlLen < 320
      ? { text: 'Fast scan', cls: 'text-emerald-600 dark:text-emerald-400' }
      : urlLen < 650
        ? { text: 'Good scan', cls: 'text-zinc-500 dark:text-zinc-400' }
        : { text: 'Dense QR', cls: 'text-amber-600 dark:text-amber-400' };

  const themeName = THEMES.find((t) => t.id === data.theme)?.label ?? 'Light';
  const avatarSummary =
    data.avatarMode === 'initials'
      ? 'Initials'
      : data.avatarMode === 'icon'
        ? 'Icon'
        : 'Image';

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          Link Tree
        </span>
        <span className={`font-mono text-[11px] font-medium ${densityLabel.cls}`}>
          {urlLen} chars · {densityLabel.text}
        </span>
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

      {/* Collapsible Page Appearance */}
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setShowAppearance((v) => !v)}
          className="flex w-full items-center justify-between px-3 py-2.5 text-left text-xs transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
        >
          <span className="font-medium text-zinc-800 dark:text-zinc-200">Page appearance</span>
          <span className="flex items-center gap-2 text-zinc-500">
            <span className="flex items-center gap-1.5 text-[11px]">
              <span
                className="h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: data.accent || '#18181B' }}
              />
              {themeName} · {avatarSummary}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${showAppearance ? 'rotate-180' : ''}`}
            />
          </span>
        </button>

        {showAppearance && (
          <div className="space-y-3 border-t border-zinc-200 p-3 dark:border-zinc-800">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className={labelCls}>Avatar Style</label>
                <select
                  className={inputCls}
                  value={data.avatarMode}
                  onChange={(e) =>
                    updateField('avatarMode', e.target.value as LinkTreeData['avatarMode'])
                  }
                >
                  <option value="initials">Initials</option>
                  <option value="icon">Icon</option>
                  <option value="image">Image URL</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>
                  {data.avatarMode === 'initials'
                    ? 'Initials (1–2 chars)'
                    : data.avatarMode === 'icon'
                      ? 'Avatar Icon'
                      : 'Avatar Image URL'}
                </label>
                {data.avatarMode === 'icon' ? (
                  <select
                    className={inputCls}
                    value={data.avatarValue || 'link'}
                    onChange={(e) => updateField('avatarValue', e.target.value)}
                  >
                    {VECTOR_ICONS.map((ic) => (
                      <option key={ic.id} value={ic.id}>
                        {ic.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={data.avatarMode === 'image' ? 'url' : 'text'}
                    maxLength={data.avatarMode === 'initials' ? 2 : 240}
                    className={inputCls}
                    placeholder={data.avatarMode === 'initials' ? 'AM' : 'https://.../avatar.png'}
                    value={data.avatarValue}
                    onChange={(e) => updateField('avatarValue', e.target.value)}
                  />
                )}
              </div>

              <div>
                <label className={labelCls}>Accent Color</label>
                <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-950">
                  <input
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(data.accent) ? data.accent : '#18181B'}
                    onChange={(e) => updateField('accent', e.target.value.toUpperCase())}
                    className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    maxLength={7}
                    value={data.accent}
                    onChange={(e) => updateField('accent', e.target.value)}
                    className="w-full bg-transparent font-mono text-xs uppercase focus:outline-none dark:text-zinc-100"
                  />
                </div>
              </div>
            </div>

            <div>
              <span className={labelCls}>Page Theme</span>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateField('theme', t.id)}
                    className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                      data.theme === t.id
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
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
                      className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-800"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === data.links.length - 1}
                      onClick={() => moveLink(idx, 1)}
                      className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-800"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLink(idx)}
                      className="rounded p-1 text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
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
