import { useId, type ReactNode } from 'react';

export const inputClass =
  'w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-300 dark:focus:ring-zinc-300';

export const primaryButton =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-300';

export const secondaryButton =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium whitespace-nowrap text-zinc-800 transition-colors hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800';

export const iconButton =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 disabled:opacity-35 disabled:hover:bg-transparent dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50';

export const cardClass =
  'rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]';

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      {children(id)}
      {hint && <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">{hint}</p>}
    </div>
  );
}

export interface Option<T extends string> {
  id: T;
  label: string;
}

/** One choice out of a few, all visible at once. */
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
  columns = options.length,
  renderLabel,
}: {
  label: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (id: T) => void;
  columns?: number;
  renderLabel?: (option: Option<T>) => ReactNode;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">{label}</legend>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
            className={`min-h-10 rounded-lg border px-2 py-1.5 text-[13px] font-medium transition-colors ${
              value === option.id
                ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                : 'border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            {renderLabel ? renderLabel(option) : option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <Field label={label}>
      {(id) => (
        <div className="flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-2 dark:border-zinc-700 dark:bg-zinc-950">
          <input
            type="color"
            aria-label={`${label}, pick`}
            value={valid ? value : '#09090B'}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="h-7 w-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
          />
          <input
            id={id}
            type="text"
            maxLength={7}
            spellCheck={false}
            aria-invalid={!valid}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`h-10 w-full min-w-0 bg-transparent font-mono text-[13px] uppercase focus:outline-none ${
              valid ? '' : 'text-red-600 dark:text-red-400'
            }`}
          />
        </div>
      )}
    </Field>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex justify-between text-xs">
        <label htmlFor={id} className="font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </label>
        <output htmlFor={id} className="text-zinc-600 tabular-nums dark:text-zinc-400">
          {value}
          {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-8 w-full"
      />
    </div>
  );
}

export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex h-10 w-11 shrink-0 items-center justify-center"
    >
      <span
        className={`flex h-5 w-9 items-center rounded-full px-0.5 transition-colors ${
          checked ? 'bg-emerald-600' : 'bg-zinc-300 dark:bg-zinc-700'
        }`}
      >
        <span className={`h-4 w-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : ''}`} />
      </span>
    </button>
  );
}
