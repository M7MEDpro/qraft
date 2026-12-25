import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  ImagePlus,
  Loader2,
  Paintbrush,
  Plus,
  Rocket,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import type { LinkTreeData } from '../types/qr';
import { VECTOR_ICONS } from '../lib/icon-registry';
import { compressImageForQr } from '../lib/image-compress';
import {
  buildDeployedEditUrl,
  buildDeployedLiveUrl,
  type DeployedLinkTree,
  type SavedDeployment,
} from '../lib/supabase-trees';

interface LinkTreeBuilderProps {
  data: LinkTreeData;
  onChange: (next: LinkTreeData) => void;
  generatedUrl: string;
  onOpenSiteEditor: () => void;
  deployed: DeployedLinkTree | null;
  deploying: boolean;
  deployError: string | null;
  dirtySinceDeploy: boolean;
  savedDeployments: SavedDeployment[];
  onLoadSavedDeployment: (dep: SavedDeployment) => void;
  onDeploy: (customSlug?: string) => Promise<void>;
  onUpdateDeployed: () => Promise<void>;
  onDetachDeployed: () => void;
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
  deployed,
  deploying,
  deployError,
  dirtySinceDeploy,
  savedDeployments,
  onLoadSavedDeployment,
  onDeploy,
  onUpdateDeployed,
  onDetachDeployed,
}: LinkTreeBuilderProps) {
  const [slug, setSlug] = useState('');
  const [copiedKey, setCopiedKey] = useState<'live' | 'edit' | null>(null);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);
  const [showSaved, setShowSaved] = useState(false);
  const fileRefs = useRef<Record<number, HTMLInputElement | null>>({});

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

  const handleLinkLogoUpload = async (idx: number, file: File | undefined) => {
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const res = await compressImageForQr(file, {
        maxWidth: 256,
        maxHeight: 256,
        preserveAspect: true,
        maxBytes: 24000,
      });
      updateLink(idx, { icon: 'custom', customIcon: res.dataUrl });
    } finally {
      setUploadingIdx(null);
    }
  };

  const copyText = async (text: string, key: 'live' | 'edit') => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const urlLen = generatedUrl.length;
  const st = data.style;
  const bgPreview =
    st.bgMode === 'gradient'
      ? `linear-gradient(${st.bgAngle}deg, ${st.bgColor}, ${st.bgColor2})`
      : st.bgColor;

  const liveUrl = deployed ? buildDeployedLiveUrl(deployed.id) : '';
  const editUrl = deployed ? buildDeployedEditUrl(deployed.id, deployed.editToken) : '';

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          Link Tree
        </span>
        {!deployed && urlLen > 900 && (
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
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Paintbrush className="h-3.5 w-3.5" />
          Design Site
        </button>
      </div>

      {/* Deploy / Live Link Card */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
        {!deployed ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Publish Link Tree
              </span>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Permanent link + private edit link
              </span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="flex flex-1 items-center overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                <span className="shrink-0 border-r border-zinc-200 bg-zinc-50 px-2.5 py-2 font-mono text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  /p/
                </span>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) =>
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))
                  }
                  placeholder="custom-name (optional)"
                  maxLength={48}
                  className="w-full bg-transparent px-2.5 py-2 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
                />
              </div>
              <button
                type="button"
                disabled={deploying}
                onClick={() => onDeploy(slug)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                {deploying ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Rocket className="h-3.5 w-3.5" />
                )}
                {deploying ? 'Deploying...' : 'Deploy Link Tree'}
              </button>
            </div>

            {deployError && (
              <p className="text-xs text-red-600 dark:text-red-400">{deployError}</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Deployed · /p/{deployed.id}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={deploying || !dirtySinceDeploy}
                  onClick={onUpdateDeployed}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-45 ${
                    dirtySinceDeploy
                      ? 'bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200'
                      : 'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  {deploying ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Upload className="h-3 w-3" />
                  )}
                  {dirtySinceDeploy ? 'Update Live' : 'Up to date'}
                </button>
                <button
                  type="button"
                  onClick={onDetachDeployed}
                  className="rounded-md px-2 py-1.5 text-[11px] font-medium text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  New
                </button>
              </div>
            </div>

            {/* Live Link */}
            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                Live Link (in QR)
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={liveUrl}
                  className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                />
                <button
                  type="button"
                  onClick={() => copyText(liveUrl, 'live')}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {copiedKey === 'live' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'live' ? 'Copied' : 'Copy'}
                </button>
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Open live page"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Edit Link */}
            <div className="space-y-1">
              <span className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                Edit Link (keep private to update anytime)
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={editUrl}
                  className="min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                />
                <button
                  type="button"
                  onClick={() => copyText(editUrl, 'edit')}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {copiedKey === 'edit' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'edit' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            {deployError && (
              <p className="text-xs text-red-600 dark:text-red-400">{deployError}</p>
            )}
          </div>
        )}
      </div>

      {/* Collapsible Saved Deployed Pages Switcher */}
      {savedDeployments.length > 0 && (
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setShowSaved((v) => !v)}
            className="flex w-full items-center justify-between px-3 py-2 text-xs text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <span className="font-medium">My deployed pages ({savedDeployments.length})</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${showSaved ? 'rotate-180' : ''}`}
            />
          </button>
          {showSaved && (
            <div className="space-y-1 border-t border-zinc-200 p-2 dark:border-zinc-800">
              {savedDeployments.map((dep) => (
                <button
                  key={dep.id}
                  type="button"
                  onClick={() => {
                    onLoadSavedDeployment(dep);
                    setShowSaved(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                    deployed?.id === dep.id
                      ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="truncate font-medium">{dep.name}</span>
                  <span className="shrink-0 font-mono text-[10px] opacity-70">/p/{dep.id}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Links List */}
      <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            Links ({data.links.length})
          </span>
          <button
            type="button"
            onClick={addLink}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Link
          </button>
        </div>

        <div className="space-y-2">
          {data.links.map((item, idx) => (
            <div
              key={item.id}
              className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/40"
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
                    <option value="custom">Custom Logo</option>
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
                      onClick={() => updateLink(idx, { highlight: !item.highlight })}
                      className={`rounded-md p-1.5 transition-colors ${
                        item.highlight
                          ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                          : 'text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                      }`}
                      title="Highlight as featured button"
                    >
                      <Star className="h-3.5 w-3.5" fill={item.highlight ? 'currentColor' : 'none'} />
                    </button>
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
              <input
                type="text"
                placeholder="Subtitle (optional)"
                value={item.subtitle || ''}
                onChange={(e) => updateLink(idx, { subtitle: e.target.value })}
                className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs text-zinc-600 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
              />

              {/* Inline Custom Logo Uploader */}
              {item.icon === 'custom' && (
                <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200/80 pt-2 dark:border-zinc-800">
                  <input
                    ref={(el) => {
                      fileRefs.current[idx] = el;
                    }}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handleLinkLogoUpload(idx, e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  {item.customIcon ? (
                    <img
                      src={item.customIcon}
                      alt=""
                      className="h-7 w-7 shrink-0 rounded-md border border-zinc-200 bg-white object-contain p-0.5 dark:border-zinc-700"
                    />
                  ) : null}
                  <button
                    type="button"
                    disabled={uploadingIdx === idx}
                    onClick={() => fileRefs.current[idx]?.click()}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    {uploadingIdx === idx
                      ? 'Uploading...'
                      : item.customIcon
                        ? 'Replace Logo'
                        : 'Upload Logo'}
                  </button>
                  <input
                    type="url"
                    placeholder="Or paste logo URL"
                    value={item.customIcon?.startsWith('data:image/') ? '' : item.customIcon || ''}
                    onChange={(e) => updateLink(idx, { customIcon: e.target.value })}
                    className="min-w-[140px] flex-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  />
                  {item.customIcon && (
                    <button
                      type="button"
                      onClick={() => updateLink(idx, { customIcon: '' })}
                      className="rounded-md p-1 text-zinc-400 hover:text-red-600 dark:hover:text-red-400"
                      title="Clear custom logo"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
