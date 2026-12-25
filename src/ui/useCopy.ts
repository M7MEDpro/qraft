import { useState } from 'react';

/** Copies text and reports which key was copied last, for a short while. */
export function useCopy(): [copied: string | null, copy: (text: string, key?: string) => Promise<void>] {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string, key = 'default') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      window.prompt('Copy this link:', text);
    }
  };
  return [copied, copy];
}
