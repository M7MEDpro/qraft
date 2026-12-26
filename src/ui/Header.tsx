import { Moon, ScanLine, Sun } from 'lucide-react';
import type { StudioMode } from '../types/qr';
import { iconButton } from './controls';

interface HeaderProps {
  mode: StudioMode;
  onModeChange: (mode: StudioMode) => void;
  dark: boolean;
  onToggleTheme: () => void;
  onOpenScanner: () => void;
}

const MODES: { id: StudioMode; label: string; href: string }[] = [
  { id: 'studio', label: 'QR code', href: '/' },
  { id: 'linktree', label: 'Link page', href: '/links' },
];

export function Header({ mode, onModeChange, dark, onToggleTheme, onOpenScanner }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#09090B]">
      <div className="mx-auto flex h-full max-w-[1080px] items-center gap-3 px-4 sm:px-6">
        <span className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span className="hidden text-base font-semibold tracking-tight sm:inline">Qraft</span>
        </span>

        <nav aria-label="Tools" className="flex rounded-lg bg-zinc-100 p-1 sm:mx-auto dark:bg-zinc-900">
          {MODES.map((m) => (
            <a
              key={m.id}
              href={m.href}
              aria-current={mode === m.id ? 'page' : undefined}
              onClick={(e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                onModeChange(m.id);
              }}
              className={`flex h-9 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors sm:px-4 ${
                mode === m.id
                  ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-700 dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {m.label}
            </a>
          ))}
        </nav>

        <div className="ms-auto flex items-center sm:ms-0">
          <button type="button" onClick={onOpenScanner} aria-label="Read a QR code" title="Read a QR code" className={iconButton}>
            <ScanLine className="h-[18px] w-[18px]" />
          </button>
          <button type="button" onClick={onToggleTheme} aria-label={dark ? 'Use light mode' : 'Use dark mode'} className={iconButton}>
            {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <a
            href="https://github.com/M7MEDpro/qraft"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Source on GitHub"
            className={`${iconButton} hidden sm:flex`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
              <path d="M9 18c-4.51 2-5-2-7-2" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
