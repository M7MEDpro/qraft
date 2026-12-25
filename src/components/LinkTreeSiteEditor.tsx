import { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ExternalLink,
  FlipHorizontal2,
  FlipVertical2,
  Image as ImageIcon,
  ImagePlus,
  LayoutTemplate,
  Link2,
  Minus,
  Monitor,
  PaintBucket,
  Plus,
  RotateCcw,
  RotateCw,
  Smartphone,
  Square,
  Star,
  Trash2,
  Type,
} from 'lucide-react';
import type {
  ImageTransform,
  LinkTreeAvatarBg,
  LinkTreeAvatarSize,
  LinkTreeButtonAnimation,
  LinkTreeButtonRadius,
  LinkTreeButtonSpacing,
  LinkTreeButtonStyle,
  LinkTreeCoverStyle,
  LinkTreeData,
  LinkTreeFont,
  LinkTreePattern,
  LinkTreeStyle,
} from '../types/qr';
import {
  DEFAULT_IMAGE_TRANSFORM,
  DEFAULT_LINK_TREE_STYLE,
  estimateDataUrlBytes,
  LINK_TREE_TEMPLATES,
} from '../lib/link-tree';
import { compressImageForQr } from '../lib/image-compress';
import { VECTOR_ICONS } from '../lib/icon-registry';
import { LinkTreeView, type LinkTreeEditorZone } from './LinkTreeView';

interface LinkTreeSiteEditorProps {
  data: LinkTreeData;
  onChange: (next: LinkTreeData) => void;
  generatedUrl: string;
  onClose: () => void;
}

type EditorTool = 'templates' | 'background' | 'buttons' | 'text' | 'header' | 'links';

const BG_SWATCHES = [
  '#FAFAFA',
  '#F4F1EA',
  '#ECFDF5',
  '#EFF6FF',
  '#FEF2F2',
  '#09090B',
  '#0F172A',
  '#1C1917',
  '#064E3B',
  '#1E1B4B',
];

function SwatchColorInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-950">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#09090B'}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
          aria-label={label}
        />
        <input
          type="text"
          maxLength={7}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent font-mono text-xs text-zinc-900 uppercase focus:outline-none dark:text-zinc-100"
        />
      </div>
    </div>
  );
}

function ImageTransformControls({
  value,
  onChange,
}: {
  value?: ImageTransform;
  onChange: (next: ImageTransform) => void;
}) {
  const t: ImageTransform = { ...DEFAULT_IMAGE_TRANSFORM, ...(value ?? {}) };
  const patch = (p: Partial<ImageTransform>) => onChange({ ...t, ...p });
  const isDefault =
    t.zoom === DEFAULT_IMAGE_TRANSFORM.zoom &&
    t.x === DEFAULT_IMAGE_TRANSFORM.x &&
    t.y === DEFAULT_IMAGE_TRANSFORM.y &&
    t.rotate === DEFAULT_IMAGE_TRANSFORM.rotate &&
    t.fit === DEFAULT_IMAGE_TRANSFORM.fit &&
    !t.flipX &&
    !t.flipY;

  const rotateBy = (delta: number) => {
    let next = t.rotate + delta;
    if (next > 180) next -= 360;
    if (next < -180) next += 360;
    patch({ rotate: next });
  };

  const bumpZoom = (delta: number) => {
    patch({ zoom: Math.max(25, Math.min(500, t.zoom + delta)) });
  };

  return (
    <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
          Image Framing
        </span>
        <button
          type="button"
          disabled={isDefault}
          onClick={() => onChange({ ...DEFAULT_IMAGE_TRANSFORM })}
          className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 disabled:cursor-default disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <RotateCcw className="h-2.5 w-2.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {(
          [
            { id: 'cover', label: 'Fill (Cover)' },
            { id: 'contain', label: 'Fit (Contain)' },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => patch({ fit: f.id })}
            className={`cursor-pointer rounded-md border py-1.5 text-[11px] font-medium transition-colors ${
              t.fit === f.id
                ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-zinc-500 dark:text-zinc-400">Zoom</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => bumpZoom(-10)}
              title="Zoom out 10%"
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Minus className="h-2.5 w-2.5" />
            </button>
            <span className="w-9 text-center font-mono text-zinc-600 dark:text-zinc-300">
              {t.zoom}%
            </span>
            <button
              type="button"
              onClick={() => bumpZoom(10)}
              title="Zoom in 10%"
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Plus className="h-2.5 w-2.5" />
            </button>
          </div>
        </div>
        <input
          type="range"
          min={25}
          max={500}
          step={1}
          value={t.zoom}
          onChange={(e) => patch({ zoom: Number(e.target.value) })}
          className="w-full"
        />
        <div className="grid grid-cols-4 gap-1">
          {[100, 150, 200, 300].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => patch({ zoom: preset })}
              className={`cursor-pointer rounded border py-0.5 font-mono text-[10px] font-medium transition-colors ${
                t.zoom === preset
                  ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                  : 'border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
              }`}
            >
              {preset}%
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-medium text-zinc-500 dark:text-zinc-400">Position</span>
          {(t.x !== 0 || t.y !== 0) && (
            <button
              type="button"
              onClick={() => patch({ x: 0, y: 0 })}
              className="cursor-pointer font-medium text-zinc-500 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Center
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="font-medium text-zinc-500 dark:text-zinc-400">Pan X</span>
              <span className="font-mono text-zinc-500 dark:text-zinc-400">{t.x}%</span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={1}
              value={t.x}
              onChange={(e) => patch({ x: Number(e.target.value) })}
              className="w-full"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="font-medium text-zinc-500 dark:text-zinc-400">Pan Y</span>
              <span className="font-mono text-zinc-500 dark:text-zinc-400">{t.y}%</span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={1}
              value={t.y}
              onChange={(e) => patch({ y: Number(e.target.value) })}
              className="w-full"
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-medium text-zinc-500 dark:text-zinc-400">Rotate & Flip</span>
          <span className="font-mono text-zinc-500 dark:text-zinc-400">{t.rotate}°</span>
        </div>
        <input
          type="range"
          min={-180}
          max={180}
          step={1}
          value={t.rotate}
          onChange={(e) => patch({ rotate: Number(e.target.value) })}
          className="w-full"
        />
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => rotateBy(-90)}
            title="Rotate -90°"
            className="inline-flex cursor-pointer items-center justify-center gap-0.5 rounded border border-zinc-200 bg-white py-1 text-[10px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            -90°
          </button>
          <button
            type="button"
            onClick={() => rotateBy(90)}
            title="Rotate +90°"
            className="inline-flex cursor-pointer items-center justify-center gap-0.5 rounded border border-zinc-200 bg-white py-1 text-[10px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RotateCw className="h-2.5 w-2.5" />
            +90°
          </button>
          <button
            type="button"
            onClick={() => patch({ flipX: !t.flipX })}
            title="Flip horizontally"
            className={`inline-flex cursor-pointer items-center justify-center gap-0.5 rounded border py-1 text-[10px] font-medium transition-colors ${
              t.flipX
                ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            <FlipHorizontal2 className="h-2.5 w-2.5" />
            Flip H
          </button>
          <button
            type="button"
            onClick={() => patch({ flipY: !t.flipY })}
            title="Flip vertically"
            className={`inline-flex cursor-pointer items-center justify-center gap-0.5 rounded border py-1 text-[10px] font-medium transition-colors ${
              t.flipY
                ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            <FlipVertical2 className="h-2.5 w-2.5" />
            Flip V
          </button>
        </div>
      </div>
    </div>
  );
}

export function LinkTreeSiteEditor({
  data,
  onChange,
  generatedUrl,
  onClose,
}: LinkTreeSiteEditorProps) {
  const [tool, setTool] = useState<EditorTool>('templates');
  const [viewport, setViewport] = useState<'mobile' | 'desktop'>('mobile');
  const [selectedZone, setSelectedZone] = useState<LinkTreeEditorZone | null>(null);
  const [uploadingTarget, setUploadingTarget] = useState<'avatar' | 'cover' | 'bg' | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const avatarFileRef = useRef<HTMLInputElement>(null);
  const coverFileRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const linkFileRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const handleBgImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingTarget('bg');
    setUploadError(null);
    try {
      const res = await compressImageForQr(file, {
        maxWidth: 1080,
        maxHeight: 1920,
        preserveAspect: true,
        maxBytes: 120000,
      });
      patchStyle({ bgMode: 'image', bgImage: res.dataUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to process background');
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleCustomLinkLogo = async (idx: number, file: File | undefined) => {
    if (!file) return;
    try {
      const res = await compressImageForQr(file, {
        maxWidth: 256,
        maxHeight: 256,
        preserveAspect: true,
        maxBytes: 24000,
      });
      const links = data.links.map((l, i) =>
        i === idx ? { ...l, icon: 'custom', customIcon: res.dataUrl } : l,
      );
      onChange({ ...data, links });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to process logo');
    }
  };

  const handleDirectImageUpload = async (target: 'avatar' | 'cover', file: File | undefined) => {
    if (!file) return;
    setUploadingTarget(target);
    setUploadError(null);
    try {
      if (target === 'avatar') {
        const res = await compressImageForQr(file, {
          maxWidth: 512,
          maxHeight: 512,
          cropSquare: false,
          preserveAspect: true,
          maxBytes: 60000,
        });
        onChange({ ...data, avatarMode: 'image', avatarValue: res.dataUrl });
      } else {
        const res = await compressImageForQr(file, {
          maxWidth: 1280,
          maxHeight: 520,
          preserveAspect: true,
          maxBytes: 90000,
        });
        patchStyle({ coverStyle: 'image', coverImage: res.dataUrl });
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to process image');
    } finally {
      setUploadingTarget(null);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const patchStyle = (patch: Partial<LinkTreeStyle>) => {
    onChange({
      ...data,
      style: { ...data.style, ...patch },
    });
  };

  const handleSelectZone = (zone: LinkTreeEditorZone) => {
    setSelectedZone(zone);
    setTool(zone);
  };

  const tools: { id: EditorTool; label: string; icon: typeof LayoutTemplate }[] = [
    { id: 'templates', label: 'Templates', icon: LayoutTemplate },
    { id: 'background', label: 'Background', icon: PaintBucket },
    { id: 'buttons', label: 'Buttons', icon: Square },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'header', label: 'Header', icon: ImageIcon },
    { id: 'links', label: 'Links', icon: Link2 },
  ];

  const st = data.style;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#F4F4F5] text-zinc-950 dark:bg-[#09090B] dark:text-zinc-50">
      {/* Top Canva-style Editor Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-[#111113]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to QR
          </button>
          <span className="hidden text-xs font-semibold text-zinc-900 sm:inline dark:text-zinc-100">
            Site Editor
          </span>
        </div>

        {/* Center Viewport & Reset */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              aria-label="Mobile preview"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                viewport === 'mobile'
                  ? 'bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
            <button
              type="button"
              aria-label="Desktop preview"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                viewport === 'desktop'
                  ? 'bg-white text-zinc-950 shadow-2xs dark:bg-zinc-800 dark:text-zinc-50'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Desktop</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                theme: 'light',
                accent: '#18181B',
                style: { ...DEFAULT_LINK_TREE_STYLE },
              })
            }
            title="Reset site design to default"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Reset</span>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <a
            href={generatedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 sm:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Preview Live
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Check className="h-3.5 w-3.5" />
            Done
          </button>
        </div>
      </header>

      {/* Main 3-Pane Canva Workspace */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* Left Vertical Icon Rail */}
        <nav
          aria-label="Site design tools"
          className="flex shrink-0 flex-row gap-1 overflow-x-auto border-b border-zinc-200 bg-white p-2 [scrollbar-width:none] md:w-[84px] md:flex-col md:border-r md:border-b-0 [&::-webkit-scrollbar]:hidden dark:border-zinc-800 dark:bg-[#111113]"
        >
          {tools.map((t) => {
            const Icon = t.icon;
            const active = tool === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTool(t.id);
                  if (t.id === 'background' || t.id === 'header' || t.id === 'text' || t.id === 'buttons') {
                    setSelectedZone(t.id);
                  } else {
                    setSelectedZone(null);
                  }
                }}
                className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-lg px-2.5 py-2 text-[10px] font-medium transition-colors md:w-full md:px-1 md:py-2.5 ${
                  active
                    ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.8} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Contextual Left Inspector Drawer */}
        <aside className="max-h-[42vh] shrink-0 overflow-y-auto border-b border-zinc-200 bg-white p-4 md:max-h-none md:w-[292px] md:border-r md:border-b-0 dark:border-zinc-800 dark:bg-[#111113]">
          {tool === 'templates' && (
            <div className="space-y-3">
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Templates
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {LINK_TREE_TEMPLATES.map((tpl) => {
                  const bgCss =
                    tpl.style.bgMode === 'gradient'
                      ? `linear-gradient(${tpl.style.bgAngle}deg, ${tpl.style.bgColor}, ${tpl.style.bgColor2})`
                      : tpl.style.bgColor;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        onChange({
                          ...data,
                          theme: tpl.theme,
                          accent: tpl.accent,
                          style: { ...tpl.style },
                        })
                      }
                      className="group overflow-hidden rounded-xl border border-zinc-200 text-left transition-all hover:border-zinc-950 dark:border-zinc-800 dark:hover:border-zinc-300"
                    >
                      {/* Miniature Live Card Preview */}
                      <div
                        style={{ background: bgCss }}
                        className="flex h-24 flex-col items-center justify-center gap-1.5 p-2.5"
                      >
                        <div
                          className={`h-5 w-5 ${
                            tpl.style.avatarShape === 'rounded' ? 'rounded-md' : 'rounded-full'
                          }`}
                          style={{ backgroundColor: tpl.accent }}
                        />
                        <div
                          className="h-1.5 w-12 rounded-full opacity-80"
                          style={{ backgroundColor: tpl.style.textColor }}
                        />
                        <div className="mt-0.5 w-full space-y-1">
                          <div
                            className={`h-3 w-full ${
                              tpl.style.btnRadius === 'pill'
                                ? 'rounded-full'
                                : tpl.style.btnRadius === 'sharp'
                                  ? 'rounded-none'
                                  : 'rounded'
                            }`}
                            style={{
                              backgroundColor:
                                tpl.style.btnStyle === 'outline' ? 'transparent' : tpl.style.btnColor,
                              border: `1px solid ${tpl.style.btnBorderColor}`,
                              boxShadow:
                                tpl.style.btnStyle === 'shadow'
                                  ? `2px 2px 0 0 ${tpl.style.btnBorderColor}`
                                  : undefined,
                            }}
                          />
                          <div
                            className={`h-3 w-full ${
                              tpl.style.btnRadius === 'pill'
                                ? 'rounded-full'
                                : tpl.style.btnRadius === 'sharp'
                                  ? 'rounded-none'
                                  : 'rounded'
                            }`}
                            style={{
                              backgroundColor:
                                tpl.style.btnStyle === 'outline' ? 'transparent' : tpl.style.btnColor,
                              border: `1px solid ${tpl.style.btnBorderColor}`,
                              boxShadow:
                                tpl.style.btnStyle === 'shadow'
                                  ? `2px 2px 0 0 ${tpl.style.btnBorderColor}`
                                  : undefined,
                            }}
                          />
                        </div>
                      </div>
                      <div className="border-t border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                        {tpl.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tool === 'background' && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">Background</h2>

              <div className="grid grid-cols-3 gap-1.5">
                {(['solid', 'gradient', 'image'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => patchStyle({ bgMode: m })}
                    className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                      st.bgMode === m
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {m === 'solid' ? 'Solid' : m === 'gradient' ? 'Gradient' : 'Photo'}
                  </button>
                ))}
              </div>

              {st.bgMode === 'image' ? (
                <div className="space-y-3">
                  <input
                    ref={bgFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handleBgImageUpload(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />

                  {st.bgImage?.trim() ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-900">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={st.bgImage}
                          alt="Background preview"
                          className="h-12 w-9 shrink-0 rounded border border-zinc-200 object-cover dark:border-zinc-700"
                        />
                        <button
                          type="button"
                          onClick={() => bgFileRef.current?.click()}
                          className="text-xs font-medium text-zinc-700 underline hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-100"
                        >
                          Replace Photo
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => patchStyle({ bgImage: '' })}
                        title="Remove background photo"
                        className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-200/70 hover:text-red-600 dark:hover:bg-zinc-800 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={uploadingTarget === 'bg'}
                      onClick={() => bgFileRef.current?.click()}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 px-3 py-3 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-500 hover:bg-zinc-100/70 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      {uploadingTarget === 'bg' ? 'Compressing...' : 'Upload Background Photo'}
                    </button>
                  )}

                  <input
                    type="url"
                    placeholder="Or paste image URL (optional)"
                    value={st.bgImage?.startsWith('data:image/') ? '' : st.bgImage || ''}
                    onChange={(e) => patchStyle({ bgImage: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  />

                  {st.bgImage?.trim() && (
                    <ImageTransformControls
                      value={st.bgTransform}
                      onChange={(bgTransform) => patchStyle({ bgTransform })}
                    />
                  )}

                  <div>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="font-medium text-zinc-500">Blur</span>
                      <span className="font-mono text-zinc-500">{st.bgBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={16}
                      step={1}
                      value={st.bgBlur}
                      onChange={(e) => patchStyle({ bgBlur: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="font-medium text-zinc-500">Dark Overlay</span>
                      <span className="font-mono text-zinc-500">{st.bgOverlay}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={75}
                      step={5}
                      value={st.bgOverlay}
                      onChange={(e) => patchStyle({ bgOverlay: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-3">
                    <SwatchColorInput
                      label={st.bgMode === 'gradient' ? 'Start Color' : 'Background Color'}
                      value={st.bgColor}
                      onChange={(bgColor) => patchStyle({ bgColor })}
                    />
                    {st.bgMode === 'gradient' && (
                      <>
                        <SwatchColorInput
                          label="End Color"
                          value={st.bgColor2}
                          onChange={(bgColor2) => patchStyle({ bgColor2 })}
                        />
                        <div>
                          <div className="mb-1 flex justify-between text-[11px]">
                            <span className="font-medium text-zinc-500">Angle</span>
                            <span className="font-mono text-zinc-500">{st.bgAngle}°</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={360}
                            step={5}
                            value={st.bgAngle}
                            onChange={(e) => patchStyle({ bgAngle: Number(e.target.value) })}
                            className="w-full"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <div>
                    <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                      Quick Swatches
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {BG_SWATCHES.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => patchStyle({ bgColor: hex })}
                          title={hex}
                          className={`h-7 w-7 rounded-md border transition-transform hover:scale-110 ${
                            st.bgColor.toUpperCase() === hex
                              ? 'ring-2 ring-zinc-950 ring-offset-2 dark:ring-zinc-100 dark:ring-offset-[#111113]'
                              : 'border-zinc-300 dark:border-zinc-700'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Surface Pattern
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['none', 'dots', 'grid'] as LinkTreePattern[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => patchStyle({ pattern: p })}
                      className={`rounded-lg border py-1.5 text-xs font-medium capitalize transition-colors ${
                        st.pattern === p
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tool === 'buttons' && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Link Buttons
              </h2>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Style</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'fill', label: 'Filled' },
                      { id: 'outline', label: 'Outline' },
                      { id: 'soft', label: 'Soft Tint' },
                      { id: 'shadow', label: 'Hard Shadow' },
                      { id: 'glass', label: 'Glass' },
                    ] as { id: LinkTreeButtonStyle; label: string }[]
                  ).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => patchStyle({ btnStyle: b.id })}
                      className={`rounded-lg border py-2 text-xs font-medium transition-colors ${
                        st.btnStyle === b.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Layout
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'list', label: 'List' },
                      { id: 'grid', label: '2-Col Grid' },
                    ] as const
                  ).map((ly) => (
                    <button
                      key={ly.id}
                      type="button"
                      onClick={() => patchStyle({ layout: ly.id })}
                      className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                        st.layout === ly.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      {ly.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Corner Radius
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'sharp', label: 'Sharp' },
                      { id: 'rounded', label: 'Rounded' },
                      { id: 'pill', label: 'Pill' },
                    ] as { id: LinkTreeButtonRadius; label: string }[]
                  ).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => patchStyle({ btnRadius: r.id })}
                      className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                        st.btnRadius === r.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Button Animation
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'none', label: 'None' },
                      { id: 'lift', label: 'Lift' },
                      { id: 'pulse', label: 'Pulse' },
                      { id: 'shimmer', label: 'Shimmer' },
                      { id: 'glow', label: 'Glow' },
                      { id: 'bounce', label: 'Bounce' },
                      { id: 'wiggle', label: 'Wiggle' },
                    ] as { id: LinkTreeButtonAnimation; label: string }[]
                  ).map((anim) => (
                    <button
                      key={anim.id}
                      type="button"
                      onClick={() => patchStyle({ btnAnim: anim.id })}
                      className={`cursor-pointer rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                        (st.btnAnim ?? 'lift') === anim.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                      }`}
                    >
                      {anim.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50/70 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-900/50">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Staggered Fade-In
                </span>
                <input
                  type="checkbox"
                  checked={st.btnEntrance !== false}
                  onChange={(e) => patchStyle({ btnEntrance: e.target.checked })}
                  className="h-4 w-4 accent-zinc-950 dark:accent-zinc-100"
                />
              </label>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Button Spacing
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'compact', label: 'Compact' },
                      { id: 'normal', label: 'Normal' },
                      { id: 'relaxed', label: 'Relaxed' },
                    ] as { id: LinkTreeButtonSpacing; label: string }[]
                  ).map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => patchStyle({ btnSpacing: sp.id })}
                      className={`cursor-pointer rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                        (st.btnSpacing ?? 'normal') === sp.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                      }`}
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <SwatchColorInput
                  label="Button Fill"
                  value={st.btnColor}
                  onChange={(btnColor) => patchStyle({ btnColor })}
                />
                <SwatchColorInput
                  label="Button Text"
                  value={st.btnTextColor}
                  onChange={(btnTextColor) => patchStyle({ btnTextColor })}
                />
                <SwatchColorInput
                  label="Border / Shadow Color"
                  value={st.btnBorderColor}
                  onChange={(btnBorderColor) => patchStyle({ btnBorderColor })}
                />
              </div>
            </div>
          )}

          {tool === 'text' && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Typography & Colors
              </h2>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">Font</span>
                <div className="space-y-1.5">
                  {(
                    [
                      { id: 'sans', label: 'Clean Sans', family: "'Inter', sans-serif" },
                      { id: 'serif', label: 'Editorial Serif', family: "'Playfair Display', serif" },
                      { id: 'display', label: 'Modern Display', family: "'Space Grotesk', sans-serif" },
                      { id: 'mono', label: 'Technical Mono', family: "'JetBrains Mono', monospace" },
                    ] as { id: LinkTreeFont; label: string; family: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => patchStyle({ font: f.id })}
                      style={{ fontFamily: f.family }}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                        st.font === f.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                      }`}
                    >
                      <span>{f.label}</span>
                      <span className="text-xs opacity-60">Aa</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Header Alignment
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => patchStyle({ align: 'center' })}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-medium ${
                      st.align === 'center'
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    <AlignCenter className="h-3.5 w-3.5" />
                    Center
                  </button>
                  <button
                    type="button"
                    onClick={() => patchStyle({ align: 'left' })}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-medium ${
                      st.align === 'left'
                        ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                        : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    <AlignLeft className="h-3.5 w-3.5" />
                    Left
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <SwatchColorInput
                  label="Heading Color"
                  value={st.textColor}
                  onChange={(textColor) => patchStyle({ textColor })}
                />
                <SwatchColorInput
                  label="Bio / Subtitle Color"
                  value={st.subtextColor}
                  onChange={(subtextColor) => patchStyle({ subtextColor })}
                />
              </div>
            </div>
          )}

          {tool === 'header' && (
            <div className="space-y-4">
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Header & Avatar
              </h2>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Cover Banner
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'none', label: 'None' },
                      { id: 'accent', label: 'Solid Accent' },
                      { id: 'gradient', label: 'Gradient' },
                      { id: 'image', label: 'Photo' },
                    ] as { id: LinkTreeCoverStyle; label: string }[]
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => patchStyle({ coverStyle: c.id })}
                      className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                        st.coverStyle === c.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                {st.coverStyle === 'image' && (
                  <div className="mt-2.5 space-y-2">
                    <input
                      ref={coverFileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleDirectImageUpload('cover', e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />

                    {st.coverImage.trim() ? (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={st.coverImage}
                            alt="Cover preview"
                            className="h-9 w-14 shrink-0 rounded border border-zinc-200 object-cover dark:border-zinc-700"
                          />
                          <div className="min-w-0 text-[11px]">
                            <div className="font-medium text-zinc-900 dark:text-zinc-100">
                              {st.coverImage.startsWith('data:image/')
                                ? `${estimateDataUrlBytes(st.coverImage)} B · in QR`
                                : 'External URL'}
                            </div>
                            <button
                              type="button"
                              onClick={() => coverFileRef.current?.click()}
                              className="text-zinc-500 underline hover:text-zinc-900 dark:hover:text-zinc-200"
                            >
                              Replace photo
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => patchStyle({ coverImage: '' })}
                          title="Remove cover"
                          className="rounded p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-red-600 dark:hover:bg-zinc-800 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={uploadingTarget === 'cover'}
                        onClick={() => coverFileRef.current?.click()}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 px-3 py-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-500 hover:bg-zinc-100/70 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        {uploadingTarget === 'cover' ? 'Compressing...' : 'Upload Cover Photo'}
                      </button>
                    )}

                    <input
                      type="url"
                      placeholder="Or paste image URL (optional)"
                      value={st.coverImage.startsWith('data:image/') ? '' : st.coverImage}
                      onChange={(e) => patchStyle({ coverImage: e.target.value })}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    />

                    {st.coverImage.trim() && (
                      <ImageTransformControls
                        value={st.coverTransform}
                        onChange={(coverTransform) => patchStyle({ coverTransform })}
                      />
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Avatar Type
                </label>
                <select
                  value={data.avatarMode}
                  onChange={(e) => {
                    const nextMode = e.target.value as LinkTreeData['avatarMode'];
                    const val = data.avatarValue.trim();
                    const looksLikeImg = /^(https?:|data:image\/)/i.test(val);
                    const nextVal =
                      nextMode === 'image' && !looksLikeImg
                        ? ''
                        : nextMode !== 'image' && val.startsWith('data:image/')
                          ? ''
                          : data.avatarValue;
                    onChange({
                      ...data,
                      avatarMode: nextMode,
                      avatarValue: nextVal,
                    });
                  }}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <option value="initials">Initials</option>
                  <option value="icon">Vector Icon</option>
                  <option value="image">Photo</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  {data.avatarMode === 'initials'
                    ? 'Initials (1–2 chars)'
                    : data.avatarMode === 'icon'
                      ? 'Choose Icon'
                      : 'Avatar Photo'}
                </label>
                {data.avatarMode === 'icon' ? (
                  <select
                    value={data.avatarValue || 'link'}
                    onChange={(e) => onChange({ ...data, avatarValue: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    {VECTOR_ICONS.map((ic) => (
                      <option key={ic.id} value={ic.id}>
                        {ic.label}
                      </option>
                    ))}
                  </select>
                ) : data.avatarMode === 'image' ? (
                  <div className="space-y-2">
                    <input
                      ref={avatarFileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleDirectImageUpload('avatar', e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />

                    {data.avatarValue.trim() ? (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={data.avatarValue}
                            alt="Avatar preview"
                            className="h-9 w-9 shrink-0 rounded-full border border-zinc-200 object-cover dark:border-zinc-700"
                          />
                          <div className="min-w-0 text-[11px]">
                            <div className="font-medium text-zinc-900 dark:text-zinc-100">
                              {data.avatarValue.startsWith('data:image/')
                                ? `${estimateDataUrlBytes(data.avatarValue)} B · in QR`
                                : 'External URL'}
                            </div>
                            <button
                              type="button"
                              onClick={() => avatarFileRef.current?.click()}
                              className="text-zinc-500 underline hover:text-zinc-900 dark:hover:text-zinc-200"
                            >
                              Replace photo
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onChange({ ...data, avatarValue: '' })}
                          title="Remove avatar"
                          className="rounded p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-red-600 dark:hover:bg-zinc-800 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={uploadingTarget === 'avatar'}
                        onClick={() => avatarFileRef.current?.click()}
                        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 px-3 py-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-500 hover:bg-zinc-100/70 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        {uploadingTarget === 'avatar' ? 'Compressing...' : 'Upload Photo'}
                      </button>
                    )}

                    <input
                      type="url"
                      placeholder="Or paste image URL (optional)"
                      value={data.avatarValue.startsWith('data:image/') ? '' : data.avatarValue}
                      onChange={(e) => onChange({ ...data, avatarValue: e.target.value })}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    />

                    {data.avatarValue.trim() && (
                      <>
                        <ImageTransformControls
                          value={st.avatarTransform}
                          onChange={(avatarTransform) => patchStyle({ avatarTransform })}
                        />
                        <div>
                          <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                            Frame Backdrop
                          </span>
                          <div className="grid grid-cols-4 gap-1.5">
                            {(
                              [
                                { id: 'transparent', label: 'None' },
                                { id: 'white', label: 'White' },
                                { id: 'dark', label: 'Dark' },
                                { id: 'accent', label: 'Accent' },
                              ] as { id: LinkTreeAvatarBg; label: string }[]
                            ).map((bg) => (
                              <button
                                key={bg.id}
                                type="button"
                                onClick={() => patchStyle({ avatarBg: bg.id })}
                                className={`cursor-pointer rounded-lg border py-1 text-[11px] font-medium transition-colors ${
                                  (st.avatarBg ?? 'transparent') === bg.id
                                    ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                                    : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                                }`}
                              >
                                {bg.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-[11px]">
                            <span className="font-medium text-zinc-500">Inner Padding</span>
                            <span className="font-mono text-zinc-500">
                              {st.avatarPadding ?? 0}px
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={16}
                            step={1}
                            value={st.avatarPadding ?? 0}
                            onChange={(e) =>
                              patchStyle({ avatarPadding: Number(e.target.value) })
                            }
                            className="w-full"
                          />
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <input
                    type="text"
                    maxLength={2}
                    placeholder="AM"
                    value={data.avatarValue}
                    onChange={(e) => onChange({ ...data, avatarValue: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                  />
                )}

                {uploadError && (
                  <p className="mt-1.5 text-[11px] text-red-600 dark:text-red-400">{uploadError}</p>
                )}
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Avatar Size
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'sm', label: 'S' },
                      { id: 'md', label: 'M' },
                      { id: 'lg', label: 'L' },
                      { id: 'xl', label: 'XL' },
                    ] as { id: LinkTreeAvatarSize; label: string }[]
                  ).map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => patchStyle({ avatarSize: sz.id })}
                      className={`cursor-pointer rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                        (st.avatarSize ?? 'md') === sz.id
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] font-medium text-zinc-500">
                  Avatar Shape
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['circle', 'rounded', 'wide'] as const).map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => patchStyle({ avatarShape: shape })}
                      className={`cursor-pointer rounded-lg border py-1.5 text-[11px] font-medium transition-colors ${
                        st.avatarShape === shape
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                      }`}
                    >
                      {shape === 'circle' ? 'Circle' : shape === 'rounded' ? 'Rounded' : 'Wide Logo'}
                    </button>
                  ))}
                </div>
              </div>

              <SwatchColorInput
                label="Accent Color"
                value={data.accent}
                onChange={(accent) => onChange({ ...data, accent })}
              />
            </div>
          )}

          {tool === 'links' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Content & Links
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...data,
                      links: [
                        ...data.links,
                        { id: `l-${Date.now()}`, title: '', url: '', icon: 'link' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-3 w-3" />
                  Add
                </button>
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Display Name"
                  value={data.name}
                  onChange={(e) => onChange({ ...data, name: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
                <input
                  type="text"
                  placeholder="Short Bio"
                  value={data.bio}
                  onChange={(e) => onChange({ ...data, bio: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <div className="space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                {data.links.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-1.5 rounded-lg border border-zinc-200 bg-zinc-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-900/50"
                  >
                    <div className="flex items-center gap-1.5">
                      <select
                        value={item.icon}
                        onChange={(e) => {
                          const links = data.links.map((l, i) =>
                            i === idx ? { ...l, icon: e.target.value } : l,
                          );
                          onChange({ ...data, links });
                        }}
                        className="w-24 rounded border border-zinc-200 bg-white px-1.5 py-1 text-[11px] dark:border-zinc-800 dark:bg-zinc-950"
                      >
                        {VECTOR_ICONS.map((ic) => (
                          <option key={ic.id} value={ic.id}>
                            {ic.label}
                          </option>
                        ))}
                        <option value="custom">Custom Logo</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Label"
                        value={item.title}
                        onChange={(e) => {
                          const links = data.links.map((l, i) =>
                            i === idx ? { ...l, title: e.target.value } : l,
                          );
                          onChange({ ...data, links });
                        }}
                        className="min-w-0 flex-1 rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] dark:border-zinc-800 dark:bg-zinc-950"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Subtitle (optional)"
                      value={item.subtitle || ''}
                      onChange={(e) => {
                        const links = data.links.map((l, i) =>
                          i === idx ? { ...l, subtitle: e.target.value } : l,
                        );
                        onChange({ ...data, links });
                      }}
                      className="w-full rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] text-zinc-600 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="url"
                        placeholder="https://..."
                        value={item.url}
                        onChange={(e) => {
                          const links = data.links.map((l, i) =>
                            i === idx ? { ...l, url: e.target.value } : l,
                          );
                          onChange({ ...data, links });
                        }}
                        className="min-w-0 flex-1 rounded border border-zinc-200 bg-white px-2 py-1 text-[11px] dark:border-zinc-800 dark:bg-zinc-950"
                      />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const links = [...data.links];
                          [links[idx - 1], links[idx]] = [links[idx], links[idx - 1]];
                          onChange({ ...data, links });
                        }}
                        className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-800"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === data.links.length - 1}
                        onClick={() => {
                          const links = [...data.links];
                          [links[idx + 1], links[idx]] = [links[idx], links[idx + 1]];
                          onChange({ ...data, links });
                        }}
                        className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-200 disabled:opacity-30 dark:hover:bg-zinc-800"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        title="Highlight as featured button"
                        onClick={() => {
                          const links = data.links.map((l, i) =>
                            i === idx ? { ...l, highlight: !l.highlight } : l,
                          );
                          onChange({ ...data, links });
                        }}
                        className={`rounded-md p-1.5 transition-colors ${
                          item.highlight
                            ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                            : 'text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <Star className="h-3 w-3" fill={item.highlight ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChange({ ...data, links: data.links.filter((_, i) => i !== idx) })
                        }
                        className="rounded-md p-1.5 text-zinc-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    {item.icon === 'custom' && (
                      <div className="flex items-center gap-1.5 border-t border-zinc-200/80 pt-1.5 dark:border-zinc-800">
                        <input
                          ref={(el) => {
                            linkFileRefs.current[idx] = el;
                          }}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            handleCustomLinkLogo(idx, e.target.files?.[0]);
                            e.target.value = '';
                          }}
                        />
                        {item.customIcon && (
                          <img
                            src={item.customIcon}
                            alt=""
                            className="h-6 w-6 shrink-0 rounded border border-zinc-200 bg-white object-contain dark:border-zinc-700"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => linkFileRefs.current[idx]?.click()}
                          className="inline-flex shrink-0 items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-1 text-[10px] font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                          <ImagePlus className="h-3 w-3" />
                          {item.customIcon ? 'Replace' : 'Upload'}
                        </button>
                        <input
                          type="url"
                          placeholder="Or URL"
                          value={item.customIcon?.startsWith('data:image/') ? '' : item.customIcon || ''}
                          onChange={(e) => {
                            const links = data.links.map((l, i) =>
                              i === idx ? { ...l, customIcon: e.target.value } : l,
                            );
                            onChange({ ...data, links });
                          }}
                          className="min-w-0 flex-1 rounded border border-zinc-200 bg-white px-2 py-1 text-[10px] dark:border-zinc-800 dark:bg-zinc-950"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Center Interactive Artboard Canvas */}
        <main
          className="relative flex flex-1 flex-col items-center justify-start overflow-y-auto bg-[#ECECEF] p-5 sm:p-8 dark:bg-[#050507]"
          style={{
            backgroundImage: 'radial-gradient(rgba(113,113,122,0.22) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          <div
            className={`w-full overflow-hidden border border-zinc-300 shadow-xl transition-all dark:border-zinc-700 ${
              viewport === 'mobile'
                ? 'max-w-[375px] rounded-[28px]'
                : 'max-w-[680px] rounded-xl'
            }`}
          >
            <LinkTreeView
              data={data}
              compact
              editorMode
              selectedZone={selectedZone}
              onSelectZone={handleSelectZone}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
