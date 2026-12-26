import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { LinkTreeData, LinkTreeItem } from '../../types/qr';
import { createId } from '../../lib/link-detect';
import { resolveDirection } from '../../lib/link-page';
import { DEFAULT_LINK_TREE } from '../../lib/link-tree';
import { cardClass, Field, inputClass } from '../../ui/controls';
import { AddItems } from './AddItems';
import { LinkCard } from './LinkCard';
import { PageAvatar } from './page/PageAvatar';
import { SocialsEditor } from './SocialsEditor';

interface ContentTabProps {
  data: LinkTreeData;
  onChange: (next: LinkTreeData) => void;
  openItem: string | null;
  onOpenItem: (id: string | null) => void;
  onEditPhoto: () => void;
  onRemoved: (name: string) => void;
}

export function ContentTab({ data, onChange, openItem, onOpenItem, onEditPhoto, onRemoved }: ContentTabProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const setLinks = (links: LinkTreeItem[]) => onChange({ ...data, links });

  const add = (items: LinkTreeItem[], openFirst?: boolean) => {
    setLinks([...data.links, ...items]);
    onOpenItem(openFirst ? items[0].id : null);
  };

  const duplicate = (item: LinkTreeItem) => {
    const copy = { ...item, id: createId() };
    const at = data.links.indexOf(item) + 1;
    setLinks([...data.links.slice(0, at), copy, ...data.links.slice(at)]);
    onOpenItem(copy.id);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = data.links.findIndex((l) => l.id === active.id);
    const to = data.links.findIndex((l) => l.id === over.id);
    setLinks(arrayMove(data.links, from, to));
  };

  const blank = !data.name.trim() && data.links.length === 0;

  return (
    <div className="space-y-4">
      <section aria-label="About you" className={`${cardClass} space-y-4 p-4`}>
        <div className="flex items-start gap-4">
          <button
            type="button"
            onClick={onEditPhoto}
            aria-label="Change photo"
            className="group relative mt-5 shrink-0 rounded-xl"
          >
            <PageAvatar data={{ ...data, style: { ...data.style, avatarSize: 'sm', avatarShape: data.style.avatarShape === 'wide' ? 'rounded' : data.style.avatarShape } }} />
            <span className="mt-1 block text-center text-xs text-zinc-600 underline group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-zinc-50">
              Photo
            </span>
          </button>
          <div className="min-w-0 flex-1 space-y-3">
            <Field label="Name">
              {(id) => (
                <input
                  id={id}
                  dir="auto"
                  placeholder="You, your shop or your event"
                  value={data.name}
                  onChange={(e) => onChange({ ...data, name: e.target.value })}
                  className={inputClass}
                />
              )}
            </Field>
            <Field label="About">
              {(id) => (
                <textarea
                  id={id}
                  dir="auto"
                  rows={2}
                  placeholder="What you do, and where"
                  value={data.bio}
                  onChange={(e) => onChange({ ...data, bio: e.target.value })}
                  className={`${inputClass} resize-y`}
                />
              )}
            </Field>
          </div>
        </div>
        <SocialsEditor socials={data.socials ?? []} onChange={(socials) => onChange({ ...data, socials })} />
      </section>

      <section aria-label="Links" className="space-y-3">
        <AddItems arabic={resolveDirection(data) === 'rtl'} onAdd={add} />
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={data.links.map((l) => l.id)} strategy={verticalListSortingStrategy}>
            <ul className="space-y-2">
              {data.links.map((item) => (
                <LinkCard
                  key={item.id}
                  item={item}
                  open={openItem === item.id}
                  onToggle={() => onOpenItem(openItem === item.id ? null : item.id)}
                  onChange={(patch) => setLinks(data.links.map((l) => (l.id === item.id ? { ...l, ...patch } : l)))}
                  onDuplicate={() => duplicate(item)}
                  onRemove={() => {
                    setLinks(data.links.filter((l) => l.id !== item.id));
                    onRemoved(item.title.trim() || 'Item');
                  }}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
        {blank && (
          <p className="py-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
            Nothing here yet.{' '}
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_LINK_TREE, style: data.style, accent: data.accent, avatarValue: '' })}
              className="font-medium text-zinc-950 underline dark:text-zinc-50"
            >
              Fill in an example
            </button>
          </p>
        )}
      </section>
    </div>
  );
}
