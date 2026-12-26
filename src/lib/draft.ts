import type { LinkTreeData } from '../types/qr';
import { normalizeLinkTree } from './link-tree';
import type { DeployedLinkTree } from './supabase-trees';

const STORAGE_KEY = 'qraft-link-draft-v1';

export interface LinkDraft {
  data: LinkTreeData;
  deployed: DeployedLinkTree | null;
  /** The page as last published, to tell whether there is something to update. */
  snapshot: string | null;
}

/** Returns false when the browser refused to store the draft. */
export function saveDraft(draft: LinkDraft): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function loadDraft(): LinkDraft | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as LinkDraft | null;
    const data = normalizeLinkTree(parsed?.data);
    if (!parsed || !data) return null;
    const d = parsed.deployed;
    return {
      data,
      deployed: d?.id && d.editToken ? d : null,
      snapshot: typeof parsed.snapshot === 'string' ? parsed.snapshot : null,
    };
  } catch {
    return null;
  }
}
