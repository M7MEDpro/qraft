import { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  ChevronRight,
  Copy,
  Frame,
  ImagePlus,
  Palette,
  RotateCcw,
  Shapes,
  SlidersHorizontal,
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
import { extractLogoAlphaMask } from '../lib/image-compress';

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

type AccordionSection = 'colors' | 'shape' | 'logo' | 'advanced';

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
  // All sections start collapsed so first-time users see a calm, zero-overwhelm studio
  const [openSection, setOpenSection] = useState<AccordionSection | null>(null);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleSection = (id: AccordionSection) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

  const isModified =
    style.fgColor !== DEFAULT_QR_STYLE.fgColor ||
    style.fgMode !== DEFAULT_QR_STYLE.fgMode ||
    style.bgColor !== DEFAULT_QR_STYLE.bgColor ||
    style.bgTransparent !== DEFAULT_QR_STYLE.bgTransparent ||
    style.customEyeColors !== DEFAULT_QR_STYLE.customEyeColors ||
    style.dotStyle !== DEFAULT_QR_STYLE.dotStyle ||
    style.eyeOuterStyle !== DEFAULT_QR_STYLE.eyeOuterStyle ||
    style.eyeInnerStyle !== DEFAULT_QR_STYLE.eyeInnerStyle ||
    style.margin !== DEFAULT_QR_STYLE.margin ||
    style.logoType !== DEFAULT_QR_STYLE.logoType ||
    style.frameStyle !== DEFAULT_QR_STYLE.frameStyle ||
    style.ecc !== DEFAULT_QR_STYLE.ecc ||
    style.minVersion !== DEFAULT_QR_STYLE.minVersion ||
    style.maskPattern !== DEFAULT_QR_STYLE.maskPattern ||
    style.exportSize !== DEFAULT_QR_STYLE.exportSize;

  const handleLogoUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        const mask = await extractLogoAlphaMask(dataUrl, 64);
        onChange({
          logoType: 'upload',
          logoImage: dataUrl,
          logoAlphaMask: mask,
          logoShape: mask.hasTransparency ? 'silhouette' : style.logoShape,
          ecc: style.ecc === 'L' || style.ecc === 'M' ? 'H' : style.ecc,
        });
      }
    };
    reader.readAsDataURL(file);
  };

const dotStyles: { id: DotStyle; label: string; preview: string }[] = [
    {
      id: 'square',
      label: 'Square',
      preview:
        '<rect x="2" y="2" width="6" height="6"/><rect x="10" y="2" width="6" height="6"/><rect x="2" y="10" width="6" height="6"/><rect x="10" y="10" width="6" height="6"/>',
    },
    {
      id: 'rounded',
      label: 'Rounded',
      preview:
        '<rect x="2" y="2" width="6" height="6" rx="2"/><rect x="10" y="2" width="6" height="6" rx="2"/><rect x="2" y="10" width="6" height="6" rx="2"/><rect x="10" y="10" width="6" height="6" rx="2"/>',
    },
    {
      id: 'dots',
      label: 'Dots',
      preview:
        '<circle cx="5" cy="5" r="3"/><circle cx="13" cy="5" r="3"/><circle cx="5" cy="13" r="3"/><circle cx="13" cy="13" r="3"/>',
    },
    {
      id: 'classy',
      label: 'Classy',
      preview:
        '<path d="M4.5,2 H16 V8 H2 V4.5 A2.5,2.5 0 0 1 4.5,2 Z"/><path d="M2,10 H8 V16 H4.5 A2.5,2.5 0 0 1 2,13.5 Z"/><rect x="10" y="10" width="6" height="6" rx="2.5"/>',
    },
    {
      id: 'classy-rounded',
      label: 'Smooth',
      preview:
        '<rect x="2" y="2" width="14" height="6" rx="3"/><rect x="2" y="10" width="6" height="6" rx="3"/><rect x="10" y="10" width="6" height="6" rx="3"/>',
    },
    {
      id: 'diamond',
      label: 'Diamond',
      preview:
        '<polygon points="5,1.8 8.2,5 5,8.2 1.8,5"/><polygon points="13,1.8 16.2,5 13,8.2 9.8,5"/><polygon points="5,9.8 8.2,13 5,16.2 1.8,13"/><polygon points="13,9.8 16.2,13 13,16.2 9.8,13"/>',
    },
  ];

  const eyeOuterStyles: { id: EyeOuterStyle; label: string; preview: string }[] = [
    {
      id: 'square',
      label: 'Square',
      preview: '<rect x="2.5" y="2.5" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    },
    {
      id: 'rounded',
      label: 'Rounded',
      preview: '<rect x="2.5" y="2.5" width="13" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    },
    {
      id: 'extra-rounded',
      label: 'Pill',
      preview: '<rect x="2.5" y="2.5" width="13" height="13" rx="5" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    },
    {
      id: 'circle',
      label: 'Circle',
      preview: '<circle cx="9" cy="9" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    },
    {
      id: 'leaf',
      label: 'Leaf',
      preview:
        '<path d="M7.5,2.5 H15.5 V10.5 A5,5 0 0 1 10.5,15.5 H2.5 V7.5 A5,5 0 0 1 7.5,2.5 Z" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    },
  ];

  const eyeInnerStyles: { id: EyeInnerStyle; label: string; preview: string }[] = [
    { id: 'square', label: 'Square', preview: '<rect x="4" y="4" width="10" height="10"/>' },
    { id: 'rounded', label: 'Rounded', preview: '<rect x="4" y="4" width="10" height="10" rx="3"/>' },
    { id: 'circle', label: 'Circle', preview: '<circle cx="9" cy="9" r="5"/>' },
    { id: 'diamond', label: 'Diamond', preview: '<polygon points="9,3.5 14.5,9 9,14.5 3.5,9"/>' },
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
    { id: 'L', label: 'L', pct: '7%', hint: 'Smallest' },
    { id: 'M', label: 'M', pct: '15%', hint: 'Balanced' },
    { id: 'Q', label: 'Q', pct: '25%', hint: 'Print' },
    { id: 'H', label: 'H', pct: '30%', hint: 'Logos' },
  ];

  const resolutions: ExportResolution[] = [512, 1024, 2048, 4096];

  // Concise summaries for each collapsed row
  const colorSummary = style.bgTransparent
    ? `${style.fgMode === 'solid' ? style.fgColor : 'Gradient'} · Transparent`
    : `${style.fgMode === 'solid' ? style.fgColor : 'Gradient'} · ${style.bgColor}`;

  const dotName = dotStyles.find((d) => d.id === style.dotStyle)?.label ?? 'Square';
  const shapeSummary = `${dotName} · Margin ${style.margin}`;

  const logoPart =
    style.logoType === 'none'
      ? null
      : style.logoType === 'upload'
        ? 'Custom logo'
        : style.logoType === 'icon'
          ? 'Icon'
          : style.logoText.trim().toUpperCase() || 'Monogram';
  const framePart =
    style.frameStyle === 'none'
      ? null
      : frameStyles.find((f) => f.id === style.frameStyle)?.label ?? 'Frame';
  const logoFrameSummary =
    [logoPart, framePart].filter(Boolean).join(' · ') || 'None';

  const advancedSummary = `ECC ${style.ecc} · ${style.exportSize}px`;

  const quickPresets = QR_PRESETS.slice(0, 4);

  return (
    <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]">
      {/* Compact Quick Bar: 4 Presets + Direct Transparent BG Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {quickPresets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange(p.patch)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50/80 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-white hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              {p.transparent ? (
                <span className="checkerboard-bg h-2.5 w-2.5 rounded-full border border-zinc-400 dark:border-zinc-500" />
              ) : (
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15 dark:border-white/35"
                  style={{ backgroundColor: p.swatch }}
                />
              )}
              <span>{p.name}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* 1-Click Transparent PNG Toggle */}
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <span>Transparent BG</span>
            <button
              type="button"
              role="switch"
              aria-checked={style.bgTransparent}
              onClick={() => onChange({ bgTransparent: !style.bgTransparent })}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                style.bgTransparent
                  ? 'bg-zinc-950 dark:bg-zinc-100'
                  : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform dark:bg-zinc-950 ${
                  style.bgTransparent ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </label>

          {isModified && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              title="Reset style to default"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* 4 Progressive Accordion Rows */}
      <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {/* 1. Colors */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'colors'}
            onClick={() => toggleSection('colors')}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-zinc-900 dark:text-zinc-100">
              <Palette className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.8} />
              Colors
            </span>
            <span className="flex items-center gap-2 text-xs text-zinc-500">
              <span
                className="h-3 w-3 rounded-full border border-black/15 dark:border-white/20"
                style={{ backgroundColor: style.fgColor }}
              />
              <span className="font-mono text-[11px]">{colorSummary}</span>
              <ChevronRight
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                  openSection === 'colors' ? 'rotate-90' : ''
                }`}
              />
            </span>
          </button>

          {openSection === 'colors' && (
            <div className="space-y-4 border-t border-zinc-100 bg-zinc-50/40 px-4 py-4 dark:border-zinc-800/70 dark:bg-zinc-950/30">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Foreground Fill
                  </span>
                  <button
                    type="button"
                    disabled={style.bgTransparent}
                    onClick={() => onChange({ fgColor: style.bgColor, bgColor: style.fgColor })}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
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
                      className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                        style.fgMode === m
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      {m === 'solid' ? 'Solid' : m === 'linear' ? 'Linear' : 'Radial'}
                    </button>
                  ))}
                </div>
              </div>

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

              <div>
                <span className="mb-2 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Quick Swatches
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onChange({ fgColor: hex })}
                      title={hex}
                      className={`h-7 w-7 rounded-md border transition-transform hover:scale-110 ${
                        style.fgColor.toUpperCase() === hex
                          ? 'ring-2 ring-zinc-950 ring-offset-2 dark:ring-zinc-100 dark:ring-offset-[#111113]'
                          : 'border-zinc-300 dark:border-zinc-700'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="border-t border-zinc-200/80 pt-3 dark:border-zinc-800">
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
        </div>

        {/* 2. Shape & Margin */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'shape'}
            onClick={() => toggleSection('shape')}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-zinc-900 dark:text-zinc-100">
              <Shapes className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.8} />
              Shape & Margin
            </span>
            <span className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="text-[11px]">{shapeSummary}</span>
              <ChevronRight
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                  openSection === 'shape' ? 'rotate-90' : ''
                }`}
              />
            </span>
          </button>

          {openSection === 'shape' && (
            <div className="space-y-4 border-t border-zinc-100 bg-zinc-50/40 px-4 py-4 dark:border-zinc-800/70 dark:bg-zinc-950/30">
              <div>
                <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Data Pattern
                </span>
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {dotStyles.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onChange({ dotStyle: d.id })}
                      className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-medium transition-colors ${
                        style.dotStyle === d.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      <svg
                        viewBox="0 0 18 18"
                        className="h-4.5 w-4.5"
                        fill="currentColor"
                        dangerouslySetInnerHTML={{ __html: d.preview }}
                      />
                      <span>{d.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Corner Outer Frame
                </span>
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                  {eyeOuterStyles.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => onChange({ eyeOuterStyle: e.id })}
                      className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-medium transition-colors ${
                        style.eyeOuterStyle === e.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      <svg
                        viewBox="0 0 18 18"
                        className="h-4.5 w-4.5"
                        dangerouslySetInnerHTML={{ __html: e.preview }}
                      />
                      <span>{e.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Corner Inner Dot
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {eyeInnerStyles.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => onChange({ eyeInnerStyle: e.id })}
                      className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-medium transition-colors ${
                        style.eyeInnerStyle === e.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      <svg
                        viewBox="0 0 18 18"
                        className="h-4.5 w-4.5"
                        fill="currentColor"
                        dangerouslySetInnerHTML={{ __html: e.preview }}
                      />
                      <span>{e.label}</span>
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
              </div>
            </div>
          )}
        </div>

        {/* 3. Logo & Frame */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'logo'}
            onClick={() => toggleSection('logo')}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-zinc-900 dark:text-zinc-100">
              <Frame className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.8} />
              Logo & Frame
            </span>
            <span className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="text-[11px]">{logoFrameSummary}</span>
              <ChevronRight
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                  openSection === 'logo' ? 'rotate-90' : ''
                }`}
              />
            </span>
          </button>

          {openSection === 'logo' && (
            <div className="space-y-4 border-t border-zinc-100 bg-zinc-50/40 px-4 py-4 dark:border-zinc-800/70 dark:bg-zinc-950/30">
              {/* Center Logo */}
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
                    <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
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
                        onClick={() =>
                          onChange({ logoImage: '', logoAlphaMask: null, logoType: 'none' })
                        }
                        className="rounded-md p-2 text-zinc-500 hover:bg-zinc-200/70 hover:text-red-600 dark:hover:bg-zinc-800"
                        title="Remove logo"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-white px-4 py-5 text-xs text-zinc-600 transition-colors hover:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-400"
                    >
                      <ImagePlus className="h-5 w-5 text-zinc-400" strokeWidth={1.6} />
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        Upload PNG, SVG, or JPG logo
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
                <div className="space-y-3 rounded-lg border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <div className="mb-1 flex justify-between text-[11px]">
                        <span className="font-medium text-zinc-600 dark:text-zinc-400">Size</span>
                        <span className="font-mono text-zinc-500">
                          {Math.round(style.logoSize * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.14}
                        max={0.32}
                        step={0.01}
                        value={style.logoSize}
                        onChange={(e) => onChange({ logoSize: Number(e.target.value) })}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-[11px]">
                        <span className="font-medium text-zinc-600 dark:text-zinc-400">
                          Padding
                        </span>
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
                  </div>

                  <div>
                    <span className="mb-1.5 block text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                      Cutout & Backing
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                      {(
                        [
                          { id: 'silhouette', label: 'Logo Shape' },
                          { id: 'rounded', label: 'Rounded' },
                          { id: 'circle', label: 'Circle' },
                          { id: 'clear', label: 'Clear Box' },
                          { id: 'none', label: 'None' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChange({ logoShape: opt.id })}
                          className={`rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
                            style.logoShape === opt.id
                              ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                              : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    {style.logoShape === 'silhouette' &&
                      (style.logoType !== 'upload' || !style.logoAlphaMask?.hasTransparency) && (
                        <p className="mt-1.5 text-[11px] text-zinc-500">
                          Upload a transparent PNG or SVG logo to carve QR dots around its exact edges.
                        </p>
                      )}
                  </div>
                </div>
              )}

              {/* Print Frame */}
              <div className="border-t border-zinc-200/80 pt-4 dark:border-zinc-800">
                <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Print Frame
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
                        Label Text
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
                            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100"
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
        </div>

        {/* 4. Advanced */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'advanced'}
            onClick={() => toggleSection('advanced')}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-zinc-900 dark:text-zinc-100">
              <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.8} />
              Advanced
            </span>
            <span className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="font-mono text-[11px]">{advancedSummary}</span>
              <ChevronRight
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform ${
                  openSection === 'advanced' ? 'rotate-90' : ''
                }`}
              />
            </span>
          </button>

          {openSection === 'advanced' && (
            <div className="space-y-4 border-t border-zinc-100 bg-zinc-50/40 px-4 py-4 dark:border-zinc-800/70 dark:bg-zinc-950/30">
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
                      className={`rounded-lg border p-2 text-left transition-colors ${
                        style.ecc === lvl.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                      }`}
                    >
                      <div className="flex items-baseline justify-between">
                        <span className="font-mono text-xs font-semibold">{lvl.label}</span>
                        <span className="font-mono text-[10px] opacity-75">{lvl.pct}</span>
                      </div>
                      <div className="mt-0.5 text-[10px] opacity-75">{lvl.hint}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Export Resolution (PNG / WebP)
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {resolutions.map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => onChange({ exportSize: res })}
                      className={`rounded-lg border py-1.5 font-mono text-xs font-medium transition-colors ${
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
                      Auto-fitted to v{version} for payload size.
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
                    <option value={-1}>Auto (Optimal)</option>
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((m) => (
                      <option key={m} value={m}>
                        Mask {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-zinc-500">
                    v{version} · {moduleCount}×{moduleCount} · {byteLength} bytes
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
                <pre className="max-h-20 overflow-auto break-all whitespace-pre-wrap font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
                  {rawPayload || 'https://qraft.vercel.app'}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
