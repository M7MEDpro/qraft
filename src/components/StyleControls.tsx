import { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  ImagePlus,
  Palette,
  RotateCcw,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  DotStyle,
  ErrorCorrectionLevel,
  ExportResolution,
  EyeInnerStyle,
  EyeOuterStyle,
  FrameStyle,
  QrStyleConfig,
} from '../types/qr';
import { COLOR_SWATCHES, DEFAULT_QR_STYLE, QR_PRESETS } from '../lib/presets';
import { VECTOR_ICONS } from '../lib/icon-registry';

interface StyleControlsProps {
  style: QrStyleConfig;
  onChange: (patch: Partial<QrStyleConfig>) => void;
  onReset: () => void;
  rawPayload: string;
  version: number;
  moduleCount: number;
  byteLength: number;
  versionAutoUpgraded: boolean;
}

type StyleTab = 'colors' | 'shape' | 'logo' | 'technical';

const CTA_CHIPS = ['SCAN ME', 'JOIN WI-FI', 'VIEW MENU', 'REGISTER', 'MY LINKS', 'FOLLOW US'];

function ColorInput({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (hex: string) => void;
}) {
  return (
    <div className={disabled ? 'pointer-events-none opacity-45' : ''}>
      <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-950">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#09090B'}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
          aria-label={label}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={7}
          className="w-full bg-transparent font-mono text-xs text-zinc-900 uppercase focus:outline-none dark:text-zinc-100"
        />
      </div>
    </div>
  );
}

export function StyleControls({
  style,
  onChange,
  onReset,
  rawPayload,
  version,
  moduleCount,
  byteLength,
  versionAutoUpgraded,
}: StyleControlsProps) {
  const [tab, setTab] = useState<StyleTab>('colors');
  const [copiedPayload, setCopiedPayload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({
          logoType: 'upload',
          logoImage: reader.result,
          ecc: style.ecc === 'L' || style.ecc === 'M' ? 'H' : style.ecc,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const tabs: { id: StyleTab; label: string; icon: typeof Palette }[] = [
    { id: 'colors', label: 'Colors', icon: Palette },
    { id: 'shape', label: 'Shape', icon: Shapes },
    { id: 'logo', label: 'Logo & Frame', icon: Sparkles },
    { id: 'technical', label: 'Technical', icon: SlidersHorizontal },
  ];

  const dotStyles: { id: DotStyle; label: string }[] = [
    { id: 'square', label: 'Square' },
    { id: 'rounded', label: 'Rounded' },
    { id: 'dots', label: 'Dots' },
    { id: 'classy', label: 'Classy' },
    { id: 'classy-rounded', label: 'Smooth' },
    { id: 'diamond', label: 'Diamond' },
  ];

  const eyeOuterStyles: { id: EyeOuterStyle; label: string }[] = [
    { id: 'square', label: 'Square' },
    { id: 'rounded', label: 'Rounded' },
    { id: 'extra-rounded', label: 'Pill' },
    { id: 'circle', label: 'Circle' },
    { id: 'leaf', label: 'Leaf' },
  ];

  const eyeInnerStyles: { id: EyeInnerStyle; label: string }[] = [
    { id: 'square', label: 'Square' },
    { id: 'rounded', label: 'Rounded' },
    { id: 'circle', label: 'Circle' },
    { id: 'diamond', label: 'Diamond' },
  ];

  const frameStyles: { id: FrameStyle; label: string }[] = [
    { id: 'none', label: 'None' },
    { id: 'bottom-bar', label: 'Bottom Bar' },
    { id: 'top-bar', label: 'Top Bar' },
    { id: 'outline', label: 'Outline' },
    { id: 'pill', label: 'Pill Badge' },
    { id: 'card', label: 'Print Card' },
  ];

  const eccLevels: { id: ErrorCorrectionLevel; label: string; pct: string; hint: string }[] = [
    { id: 'L', label: 'L', pct: '7%', hint: 'Smallest & cleanest' },
    { id: 'M', label: 'M', pct: '15%', hint: 'Balanced default' },
    { id: 'Q', label: 'Q', pct: '25%', hint: 'Print & posters' },
    { id: 'H', label: 'H', pct: '30%', hint: 'Best for logos' },
  ];

  const resolutions: ExportResolution[] = [512, 1024, 2048, 4096];

  return (
    <section className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]">
      {/* Presets Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium tracking-wide text-zinc-400 uppercase">
            Presets
          </span>
          {QR_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange(p.patch)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-white hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-zinc-50"
            >
              {p.transparent ? (
                <span className="checkerboard-bg h-2.5 w-2.5 rounded-full border border-zinc-300 dark:border-zinc-600" />
              ) : (
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: p.swatch }}
                />
              )}
              <span>{p.name}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          title="Reset all style options"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Section Tabs */}
      <div className="grid grid-cols-4 border-b border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-900/40">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-zinc-950 bg-white text-zinc-950 dark:border-zinc-100 dark:bg-[#111113] dark:text-zinc-50'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="p-4 sm:p-5">
        {tab === 'colors' && (
          <div className="space-y-5">
            {/* Transparent Background Highlight Control */}
            <div className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 bg-zinc-50/80 px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div>
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Transparent Background
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Export alpha-transparent PNG & SVG ready to drop onto posters, banners, or Figma.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={style.bgTransparent}
                onClick={() => onChange({ bgTransparent: !style.bgTransparent })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  style.bgTransparent
                    ? 'bg-zinc-950 dark:bg-zinc-100'
                    : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform dark:bg-zinc-950 ${
                    style.bgTransparent ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Foreground Fill Mode */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Foreground Fill
                </span>
                <button
                  type="button"
                  disabled={style.bgTransparent}
                  onClick={() =>
                    onChange({ fgColor: style.bgColor, bgColor: style.fgColor })
                  }
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  Swap FG / BG
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['solid', 'linear', 'radial'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChange({ fgMode: m })}
                    className={`rounded-lg border py-1.5 text-xs font-medium capitalize transition-colors ${
                      style.fgMode === m
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {m === 'solid' ? 'Solid' : m === 'linear' ? 'Linear Gradient' : 'Radial Gradient'}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Pickers */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ColorInput
                label={style.fgMode === 'solid' ? 'Foreground Color' : 'Gradient Start'}
                value={style.fgColor}
                onChange={(fgColor) => onChange({ fgColor })}
              />
              {style.fgMode !== 'solid' ? (
                <ColorInput
                  label="Gradient End"
                  value={style.fgGradientColor2}
                  onChange={(fgGradientColor2) => onChange({ fgGradientColor2 })}
                />
              ) : (
                <ColorInput
                  label="Background Color"
                  value={style.bgColor}
                  disabled={style.bgTransparent}
                  onChange={(bgColor) => onChange({ bgColor })}
                />
              )}
            </div>

            {style.fgMode !== 'solid' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {style.fgMode === 'linear' && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-600 dark:text-zinc-400">
                        Gradient Angle
                      </span>
                      <span className="font-mono text-zinc-500">{style.fgGradientAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={5}
                      value={style.fgGradientAngle}
                      onChange={(e) => onChange({ fgGradientAngle: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                )}
                <ColorInput
                  label="Background Color"
                  value={style.bgColor}
                  disabled={style.bgTransparent}
                  onChange={(bgColor) => onChange({ bgColor })}
                />
              </div>
            )}

            {/* Quick Brand Swatches */}
            <div>
              <span className="mb-2 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Quick Foreground Swatches
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ fgColor: hex })}
                    title={hex}
                    className={`h-6 w-6 rounded-md border transition-transform hover:scale-110 ${
                      style.fgColor.toUpperCase() === hex
                        ? 'ring-2 ring-zinc-950 ring-offset-2 dark:ring-zinc-100 dark:ring-offset-[#111113]'
                        : 'border-zinc-300 dark:border-zinc-700'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            {/* Independent Corner Eye Colors */}
            <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={style.customEyeColors}
                  onChange={(e) =>
                    onChange({
                      customEyeColors: e.target.checked,
                      eyeOuterColor: style.eyeOuterColor || style.fgColor,
                      eyeInnerColor: style.eyeInnerColor || style.fgColor,
                    })
                  }
                  className="h-3.5 w-3.5 rounded accent-zinc-950 dark:accent-zinc-100"
                />
                Custom corner finder colors
              </label>

              {style.customEyeColors && (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <ColorInput
                    label="Outer Eye Frame"
                    value={style.eyeOuterColor}
                    onChange={(eyeOuterColor) => onChange({ eyeOuterColor })}
                  />
                  <ColorInput
                    label="Inner Eye Dot"
                    value={style.eyeInnerColor}
                    onChange={(eyeInnerColor) => onChange({ eyeInnerColor })}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'shape' && (
          <div className="space-y-5">
            <div>
              <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Data Module Pattern
              </span>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {dotStyles.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onChange({ dotStyle: d.id })}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                      style.dotStyle === d.id
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Corner Frame (Outer Eye)
              </span>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                {eyeOuterStyles.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => onChange({ eyeOuterStyle: e.id })}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                      style.eyeOuterStyle === e.id
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Corner Center (Inner Eye)
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {eyeInnerStyles.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => onChange({ eyeInnerStyle: e.id })}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
                      style.eyeInnerStyle === e.id
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-600 dark:text-zinc-400">
                  Quiet Zone (Margin)
                </span>
                <span className="font-mono text-zinc-500">{style.margin} modules</span>
              </div>
              <input
                type="range"
                min={0}
                max={8}
                step={1}
                value={style.margin}
                onChange={(e) => onChange({ margin: Number(e.target.value) })}
                className="w-full"
              />
              <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                ISO recommends 4 modules of quiet zone for reliable camera detection. Use 0–1 only when placing on a clean uniform background.
              </p>
            </div>
          </div>
        )}

        {tab === 'logo' && (
          <div className="space-y-5">
            {/* Logo Type */}
            <div>
              <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Center Logo
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: 'none', label: 'None' },
                    { id: 'upload', label: 'Upload' },
                    { id: 'icon', label: 'Icon' },
                    { id: 'text', label: 'Monogram' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        logoType: opt.id,
                        ecc:
                          opt.id !== 'none' && (style.ecc === 'L' || style.ecc === 'M')
                            ? 'H'
                            : style.ecc,
                      })
                    }
                    className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                      style.logoType === opt.id
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {style.logoType === 'upload' && (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="hidden"
                  onChange={(e) => handleLogoUpload(e.target.files?.[0])}
                />
                {style.logoImage ? (
                  <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex items-center gap-3">
                      <img
                        src={style.logoImage}
                        alt="Uploaded logo"
                        className="h-10 w-10 rounded-md border border-zinc-200 bg-white object-contain p-1 dark:border-zinc-700"
                      />
                      <div className="text-xs">
                        <div className="font-medium text-zinc-900 dark:text-zinc-100">
                          Custom Logo Active
                        </div>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-zinc-500 underline hover:text-zinc-900 dark:hover:text-zinc-200"
                        >
                          Replace file
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChange({ logoImage: '', logoType: 'none' })}
                      className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-200/70 hover:text-red-600 dark:hover:bg-zinc-800"
                      title="Remove logo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-6 text-xs text-zinc-600 transition-colors hover:border-zinc-500 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-400"
                  >
                    <ImagePlus className="h-5 w-5 text-zinc-400" strokeWidth={1.6} />
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      Click to upload PNG, SVG, or JPG logo
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      Error correction automatically upgrades to High (30%)
                    </span>
                  </button>
                )}
              </div>
            )}

            {style.logoType === 'icon' && (
              <div className="space-y-3">
                <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-9">
                  {VECTOR_ICONS.map((ic) => (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => onChange({ logoIcon: ic.id })}
                      title={ic.label}
                      className={`flex h-9 items-center justify-center rounded-lg border transition-colors ${
                        style.logoIcon === ic.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                      }`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        dangerouslySetInnerHTML={{ __html: ic.svg }}
                      />
                    </button>
                  ))}
                </div>
                <ColorInput
                  label="Icon Color"
                  value={style.logoColor || style.fgColor}
                  onChange={(logoColor) => onChange({ logoColor })}
                />
              </div>
            )}

            {style.logoType === 'text' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Monogram (1–3 chars)
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    placeholder="QR"
                    value={style.logoText}
                    onChange={(e) => onChange({ logoText: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-semibold uppercase focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                </div>
                <ColorInput
                  label="Monogram Color"
                  value={style.logoColor || style.fgColor}
                  onChange={(logoColor) => onChange({ logoColor })}
                />
              </div>
            )}

            {style.logoType !== 'none' && (
              <div className="grid grid-cols-1 gap-4 rounded-lg border border-zinc-200 bg-zinc-50/60 p-3.5 sm:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400">Logo Size</span>
                    <span className="font-mono text-zinc-500">
                      {Math.round(style.logoSize * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.14}
                    max={0.3}
                    step={0.01}
                    value={style.logoSize}
                    onChange={(e) => onChange({ logoSize: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400">Padding</span>
                    <span className="font-mono text-zinc-500">{style.logoPadding}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    step={1}
                    value={style.logoPadding}
                    onChange={(e) => onChange({ logoPadding: Number(e.target.value) })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                    Badge Backing
                  </label>
                  <select
                    value={style.logoShape}
                    onChange={(e) =>
                      onChange({ logoShape: e.target.value as QrStyleConfig['logoShape'] })
                    }
                    className="w-full rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    <option value="rounded">Rounded Box</option>
                    <option value="circle">Circle Badge</option>
                    <option value="clear">Clear Dots Only</option>
                    <option value="none">Overlay Direct</option>
                  </select>
                </div>
              </div>
            )}

            {/* Print Frame & CTA */}
            <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
              <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Print Frame & Label
              </span>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {frameStyles.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onChange({ frameStyle: f.id })}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      style.frameStyle === f.id
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {style.frameStyle !== 'none' && (
                <div className="mt-3 space-y-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Call-to-Action Text
                    </label>
                    <input
                      type="text"
                      maxLength={32}
                      value={style.frameLabel}
                      onChange={(e) => onChange({ frameLabel: e.target.value })}
                      placeholder="SCAN ME"
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {CTA_CHIPS.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => onChange({ frameLabel: chip })}
                          className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <ColorInput
                      label="Frame Color"
                      value={style.frameColor}
                      onChange={(frameColor) => onChange({ frameColor })}
                    />
                    <ColorInput
                      label="Label Color"
                      value={style.frameTextColor}
                      onChange={(frameTextColor) => onChange({ frameTextColor })}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'technical' && (
          <div className="space-y-5">
            {/* Error Correction */}
            <div>
              <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Error Correction Level
              </span>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {eccLevels.map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => onChange({ ecc: lvl.id })}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      style.ecc === lvl.id
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                    }`}
                  >
                    <div className="flex items-baseline justify-between">
                      <span className="font-mono text-sm font-semibold">{lvl.label}</span>
                      <span className="font-mono text-[11px] opacity-75">{lvl.pct}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] opacity-75">{lvl.hint}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Export Resolution */}
            <div>
              <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Raster Export Resolution (PNG / WebP)
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {resolutions.map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => onChange({ exportSize: res })}
                    className={`rounded-lg border py-2 font-mono text-xs font-medium transition-colors ${
                      style.exportSize === res
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {res}px
                  </button>
                ))}
              </div>
            </div>

            {/* Version & Mask Pattern */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Minimum QR Version
                </label>
                <select
                  value={style.minVersion}
                  onChange={(e) => onChange({ minVersion: Number(e.target.value) })}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <option value={0}>Auto (Smallest fit)</option>
                  {Array.from({ length: 40 }, (_, i) => i + 1).map((v) => (
                    <option key={v} value={v}>
                      Version {v} ({17 + v * 4}×{17 + v * 4})
                    </option>
                  ))}
                </select>
                {versionAutoUpgraded && (
                  <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
                    Payload exceeded selected version — auto-fitted to v{version}.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Mask Pattern
                </label>
                <select
                  value={style.maskPattern}
                  onChange={(e) => onChange({ maskPattern: Number(e.target.value) })}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <option value={-1}>Auto (Optimal penalty)</option>
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((m) => (
                    <option key={m} value={m}>
                      Mask {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Raw Payload Inspector */}
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-medium text-zinc-500">
                  Encoded Payload · {byteLength} bytes · v{version} ({moduleCount}×{moduleCount})
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(rawPayload);
                    setCopiedPayload(true);
                    setTimeout(() => setCopiedPayload(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  {copiedPayload ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedPayload ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="max-h-24 overflow-auto break-all whitespace-pre-wrap font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                {rawPayload || 'https://qraft.vercel.app'}
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export { DEFAULT_QR_STYLE };
