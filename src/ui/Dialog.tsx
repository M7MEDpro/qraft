import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel?: string;
  dir?: 'ltr' | 'rtl';
  /** 'sheet' fills the screen on phones. */
  variant?: 'card' | 'sheet';
  children: ReactNode;
}

/** The native dialog element brings focus trapping, Escape and focus return. */
export function Dialog({ open, onClose, title, closeLabel = 'Close', dir, variant = 'card', children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      dir={dir}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={`m-auto bg-white p-0 text-zinc-950 backdrop:bg-black/60 dark:bg-zinc-900 dark:text-zinc-50 ${
        variant === 'sheet'
          ? 'h-dvh max-h-none w-screen max-w-none sm:h-[min(860px,92dvh)] sm:w-[430px] sm:rounded-2xl'
          : 'w-[calc(100vw-2rem)] max-w-sm rounded-2xl'
      }`}
    >
      {open && (
        <div className="flex h-full flex-col p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="truncate text-base font-semibold">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="-me-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
