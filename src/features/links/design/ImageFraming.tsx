import { FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from 'lucide-react';
import type { ImageTransform } from '../../../types/qr';
import { DEFAULT_IMAGE_TRANSFORM } from '../../../lib/link-tree';
import { Choice, iconButton, Slider } from '../../../ui/controls';

interface ImageFramingProps {
  value?: ImageTransform;
  onChange: (next: ImageTransform) => void;
}

export function ImageFraming({ value, onChange }: ImageFramingProps) {
  const t = { ...DEFAULT_IMAGE_TRANSFORM, ...value };
  const patch = (p: Partial<ImageTransform>) => onChange({ ...t, ...p });
  const turn = (by: number) => patch({ rotate: ((t.rotate + by + 540) % 360) - 180 });

  return (
    <details className="rounded-lg border border-zinc-300 dark:border-zinc-700">
      <summary className="flex h-11 cursor-pointer items-center px-3 text-sm font-medium">Crop and position</summary>
      <div className="space-y-3 border-t border-zinc-200 p-3 dark:border-zinc-800">
        <Choice
          label="Size"
          value={t.fit}
          options={[
            { id: 'cover', label: 'Fill the space' },
            { id: 'contain', label: 'Show all of it' },
          ]}
          onChange={(fit) => patch({ fit })}
        />
        <Slider label="Zoom" value={t.zoom} min={25} max={500} step={5} unit="%" onChange={(zoom) => patch({ zoom })} />
        <Slider label="Left and right" value={t.x} min={-100} max={100} unit="%" onChange={(x) => patch({ x })} />
        <Slider label="Up and down" value={t.y} min={-100} max={100} unit="%" onChange={(y) => patch({ y })} />
        <Slider label="Rotate" value={t.rotate} min={-180} max={180} unit="°" onChange={(rotate) => patch({ rotate })} />
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Turn left" onClick={() => turn(-90)} className={iconButton}>
            <RotateCcw className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Turn right" onClick={() => turn(90)} className={iconButton}>
            <RotateCw className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Flip sideways" aria-pressed={Boolean(t.flipX)} onClick={() => patch({ flipX: !t.flipX })} className={iconButton}>
            <FlipHorizontal2 className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Flip upside down" aria-pressed={Boolean(t.flipY)} onClick={() => patch({ flipY: !t.flipY })} className={iconButton}>
            <FlipVertical2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => onChange({ ...DEFAULT_IMAGE_TRANSFORM })} className="ms-auto h-10 px-2 text-sm underline">
            Reset
          </button>
        </div>
      </div>
    </details>
  );
}
