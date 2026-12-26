import { VECTOR_ICONS } from '../../lib/icon-registry';
import { ImagePicker } from '../../ui/ImagePicker';
import { VectorIcon } from '../../ui/VectorIcon';

interface IconPickerProps {
  value: string;
  customIcon?: string;
  onChange: (icon: string, customIcon?: string) => void;
}

export function IconPicker({ value, customIcon = '', onChange }: IconPickerProps) {
  return (
    <details className="group rounded-lg border border-zinc-300 dark:border-zinc-700">
      <summary className="flex h-11 cursor-pointer items-center gap-2.5 px-3 text-sm font-medium">
        {value === 'custom' && customIcon ? (
          <img src={customIcon} alt="" className="h-5 w-5 object-contain" />
        ) : (
          <VectorIcon id={value} />
        )}
        Icon
        <span className="ms-auto text-xs text-zinc-600 underline dark:text-zinc-400">
          <span className="group-open:hidden">Change</span>
          <span className="hidden group-open:inline">Close</span>
        </span>
      </summary>
      <div className="space-y-3 border-t border-zinc-200 p-3 dark:border-zinc-800">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-1">
          {VECTOR_ICONS.map((icon) => (
            <button
              key={icon.id}
              type="button"
              title={icon.label}
              aria-label={icon.label}
              aria-pressed={value === icon.id}
              onClick={() => onChange(icon.id)}
              className={`flex h-10 items-center justify-center rounded-lg ${
                value === icon.id
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
            >
              <VectorIcon id={icon.id} className="h-[18px] w-[18px]" />
            </button>
          ))}
        </div>
        <ImagePicker
          kind="icon"
          label="Use your own image"
          value={customIcon}
          onChange={(next) => onChange(next ? 'custom' : 'link', next)}
        />
      </div>
    </details>
  );
}
