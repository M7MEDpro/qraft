import { useRef } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { iconButton, inputClass, secondaryButton } from './controls';
import { useImageUpload, type IMAGE_LIMITS } from './useImageUpload';

interface ImagePickerProps {
  kind: keyof typeof IMAGE_LIMITS;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Upload a picture or paste its address. */
export function ImagePicker({ kind, label, value, onChange }: ImagePickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { busy, error, upload } = useImageUpload(kind, onChange);
  const uploaded = value.startsWith('data:image/');

  return (
    <div className="space-y-2">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void upload(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <div className="flex items-center gap-2">
        {value.trim() && (
          <img
            src={value}
            alt=""
            className="h-11 w-11 shrink-0 rounded-lg border border-zinc-300 bg-white object-contain dark:border-zinc-700"
          />
        )}
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className={`${secondaryButton} flex-1`}>
          <ImagePlus className="h-4 w-4" />
          {busy ? 'Preparing...' : value.trim() ? 'Replace' : label}
        </button>
        {value.trim() && (
          <button type="button" aria-label="Remove image" onClick={() => onChange('')} className={iconButton}>
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      {!uploaded && (
        <input
          type="url"
          aria-label="Image address"
          placeholder="Or paste an image address"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={inputClass}
        />
      )}
      {error && (
        <p role="alert" className="text-xs text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
