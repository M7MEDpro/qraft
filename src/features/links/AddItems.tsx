import { useState, type ClipboardEvent, type FormEvent } from 'react';
import { Contact, Heading, Plus } from 'lucide-react';
import type { LinkTreeItem } from '../../types/qr';
import { createId, parsePastedLinks } from '../../lib/link-detect';
import { parseEmbed } from '../../lib/link-page';
import { inputClass, primaryButton, secondaryButton } from '../../ui/controls';

/** Videos and songs start as players. Everything else starts as a button. */
function readItems(text: string, arabic: boolean): LinkTreeItem[] {
  return parsePastedLinks(text, arabic).map((item) =>
    parseEmbed(item.url) ? { ...item, kind: 'embed', title: '' } : item,
  );
}

interface AddItemsProps {
  /** New buttons get Arabic names on an Arabic page. */
  arabic: boolean;
  onAdd: (items: LinkTreeItem[], openFirst?: boolean) => void;
}

export function AddItems({ arabic, onAdd }: AddItemsProps) {
  const [text, setText] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const items = readItems(text, arabic);
    if (items.length === 0) return;
    onAdd(items);
    setText('');
  };

  const paste = (e: ClipboardEvent<HTMLInputElement>) => {
    if (text) return;
    const items = readItems(e.clipboardData.getData('text'), arabic);
    if (items.length === 0) return;
    e.preventDefault();
    onAdd(items);
  };

  return (
    <div className="space-y-2">
      <form onSubmit={submit} className="flex gap-2">
        <input
          aria-label="Add a link"
          dir="ltr"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Link, email or phone"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={paste}
          className={`${inputClass} h-11`}
        />
        <button type="submit" disabled={!text.trim()} className={primaryButton}>
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className={secondaryButton}
          onClick={() => onAdd([{ id: createId(), kind: 'heading', title: '', url: '', icon: 'link' }], true)}
        >
          <Heading className="h-4 w-4" />
          Heading
        </button>
        <button
          type="button"
          className={secondaryButton}
          onClick={() =>
            onAdd(
              [
                {
                  id: createId(),
                  kind: 'contact',
                  title: arabic ? 'احفظ رقمي' : 'Save my contact',
                  url: '',
                  icon: 'phone',
                  contact: { name: '', phone: '', email: '', org: '' },
                },
              ],
              true,
            )
          }
        >
          <Contact className="h-4 w-4" />
          Save contact
        </button>
      </div>
    </div>
  );
}
