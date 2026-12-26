import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, Clock, Copy, EyeOff, GripVertical, Heading, Star, Trash2 } from 'lucide-react';
import type { LinkTreeContact, LinkTreeItem } from '../../types/qr';
import { detectLink, retargetLink } from '../../lib/link-detect';
import { isWithinSchedule, parseEmbed } from '../../lib/link-page';
import { hasContent } from '../../lib/link-tree';
import { Choice, Field, iconButton, inputClass, Switch } from '../../ui/controls';
import { VectorIcon } from '../../ui/VectorIcon';
import { IconPicker } from './IconPicker';

interface LinkCardProps {
  item: LinkTreeItem;
  open: boolean;
  onToggle: () => void;
  onChange: (patch: Partial<LinkTreeItem>) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

const EMPTY_CONTACT: LinkTreeContact = { name: '', phone: '', email: '', org: '' };

/** ISO time to the local value a datetime input expects, and back. */
function toLocalInput(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
const fromLocalInput = (val: string) => (val ? new Date(val).toISOString() : undefined);

function describe(item: LinkTreeItem): string {
  if (item.kind === 'heading') return 'Heading';
  if (item.kind === 'contact') return item.contact?.phone || item.contact?.email || 'Add a phone or email';
  return item.url.replace(/^https?:\/\/(www\.)?/, '') || 'Add an address';
}

function Schedule({ item, onChange }: Pick<LinkCardProps, 'item' | 'onChange'>) {
  const invalid = item.startAt && item.endAt && item.endAt <= item.startAt;
  return (
    <details className="rounded-lg border border-zinc-300 dark:border-zinc-700" open={Boolean(item.startAt || item.endAt)}>
      <summary className="flex h-11 cursor-pointer items-center gap-2.5 px-3 text-sm font-medium">
        <Clock className="h-4 w-4" />
        Show only at certain times
      </summary>
      <div className="grid gap-3 border-t border-zinc-200 p-3 sm:grid-cols-2 dark:border-zinc-800">
        <Field label="Show from">
          {(id) => (
            <input
              id={id}
              type="datetime-local"
              value={toLocalInput(item.startAt)}
              onChange={(e) => onChange({ startAt: fromLocalInput(e.target.value) })}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Hide after">
          {(id) => (
            <input
              id={id}
              type="datetime-local"
              value={toLocalInput(item.endAt)}
              onChange={(e) => onChange({ endAt: fromLocalInput(e.target.value) })}
              className={inputClass}
            />
          )}
        </Field>
        {invalid && (
          <p role="alert" className="text-xs text-red-700 sm:col-span-2 dark:text-red-400">
            The end is before the start, so this never shows.
          </p>
        )}
      </div>
    </details>
  );
}

export function LinkCard({ item, open, onToggle, onChange, onDuplicate, onRemove }: LinkCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });
  const kind = item.kind ?? 'link';
  const contact = item.contact ?? EMPTY_CONTACT;
  const name = item.title.trim() || contact.name || (kind === 'heading' ? 'Untitled heading' : detectLink(item.url).title || 'Untitled');
  const playable = kind !== 'heading' && kind !== 'contact' && parseEmbed(item.url) !== null;
  const status = item.hidden
    ? 'Hidden'
    : !hasContent(item)
      ? 'Empty'
      : !isWithinSchedule(item)
        ? 'Off schedule'
        : null;

  return (
    <li
      ref={setNodeRef}
      id={`edit-${item.id}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`scroll-mt-32 rounded-xl border bg-white dark:bg-zinc-900 ${
        isDragging
          ? 'relative z-10 border-zinc-950 shadow-lg dark:border-zinc-300'
          : open
            ? 'border-zinc-400 dark:border-zinc-600'
            : 'border-zinc-200 dark:border-zinc-800'
      }`}
    >
      <div className="flex items-center gap-1 p-1.5">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Move ${name}`}
          className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 active:cursor-grabbing dark:hover:bg-zinc-800"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-1 text-start"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
            {kind === 'heading' ? (
              <Heading className="h-4 w-4" />
            ) : item.icon === 'custom' && item.customIcon ? (
              <img src={item.customIcon} alt="" className="h-6 w-6 object-contain" />
            ) : (
              <VectorIcon id={item.icon} />
            )}
          </span>
          <span className={`min-w-0 flex-1 ${item.hidden ? 'opacity-55' : ''}`}>
            <span className="flex items-center gap-1.5 text-sm font-medium">
              <span className="truncate">{name}</span>
              {item.highlight && <Star aria-label="Highlighted" className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500" />}
            </span>
            <span className="block truncate text-xs text-zinc-600 dark:text-zinc-400">
              {status && <span className="font-medium text-amber-800 dark:text-amber-400">{status}, </span>}
              {describe(item)}
            </span>
          </span>
          <ChevronDown className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        <Switch label={`Show ${name}`} checked={!item.hidden} onChange={(show) => onChange({ hidden: !show })} />
      </div>

      {open && (
        <div className="space-y-3 border-t border-zinc-200 p-3 dark:border-zinc-800">
          {kind !== 'heading' && kind !== 'contact' && (
            <Field label="Address">
              {(id) => (
                <input
                  id={id}
                  dir="ltr"
                  inputMode="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="instagram.com/you, an email or a phone number"
                  value={item.url}
                  onChange={(e) => onChange(retargetLink(item, e.target.value))}
                  className={inputClass}
                />
              )}
            </Field>
          )}

          <Field label={kind === 'heading' ? 'Heading' : kind === 'embed' ? 'Caption (optional)' : 'Button text'}>
            {(id) => (
              <input
                id={id}
                dir="auto"
                value={item.title}
                onChange={(e) => onChange({ title: e.target.value })}
                className={inputClass}
              />
            )}
          </Field>

          {playable && (
            <Choice
              label="Show as"
              value={kind === 'embed' ? 'embed' : 'link'}
              options={[
                { id: 'embed', label: 'Player on the page' },
                { id: 'link', label: 'Button' },
              ]}
              onChange={(next) => onChange({ kind: next })}
            />
          )}

          {kind === 'contact' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ['name', 'Contact name', 'text'],
                  ['phone', 'Phone', 'tel'],
                  ['email', 'Email', 'email'],
                  ['org', 'Company (optional)', 'text'],
                ] as const
              ).map(([key, label, type]) => (
                <Field key={key} label={label}>
                  {(id) => (
                    <input
                      id={id}
                      type={type}
                      dir={type === 'text' ? 'auto' : 'ltr'}
                      value={contact[key]}
                      onChange={(e) => onChange({ contact: { ...contact, [key]: e.target.value } })}
                      className={inputClass}
                    />
                  )}
                </Field>
              ))}
            </div>
          )}

          {(kind === 'link' || kind === 'contact') && (
            <>
              <Field label="Small text under it (optional)">
                {(id) => (
                  <input
                    id={id}
                    dir="auto"
                    value={item.subtitle ?? ''}
                    onChange={(e) => onChange({ subtitle: e.target.value })}
                    className={inputClass}
                  />
                )}
              </Field>
              <IconPicker
                value={item.icon}
                customIcon={item.customIcon}
                onChange={(icon, customIcon) => onChange(customIcon === undefined ? { icon } : { icon, customIcon })}
              />
            </>
          )}

          <Schedule item={item} onChange={onChange} />

          {item.hidden && (
            <p className="flex gap-2 text-xs text-zinc-600 dark:text-zinc-400">
              <EyeOff className="h-4 w-4 shrink-0" />
              Visitors do not see this. Do not use it for secrets: a published page still carries it in its data.
            </p>
          )}

          <div className="flex items-center gap-1 border-t border-zinc-200 pt-2 dark:border-zinc-800">
            {(kind === 'link' || kind === 'contact') && (
              <button
                type="button"
                aria-pressed={Boolean(item.highlight)}
                onClick={() => onChange({ highlight: !item.highlight })}
                className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium ${
                  item.highlight
                    ? 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200'
                    : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
              >
                <Star className={`h-4 w-4 ${item.highlight ? 'fill-current' : ''}`} />
                Highlight
              </button>
            )}
            <button type="button" aria-label={`Duplicate ${name}`} title="Duplicate" onClick={onDuplicate} className={`${iconButton} ms-auto`}>
              <Copy className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${name}`}
              title="Delete"
              onClick={onRemove}
              className={`${iconButton} hover:text-red-700 dark:hover:text-red-400`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
