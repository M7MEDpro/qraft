import type { LinkTreeData } from '../types/qr';
import { normalizeLinkTree, SITE_URL } from './link-tree';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://fbexkbsxtockidtuursn.supabase.co';
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_7WNgaJlq5x47y8s_WpnB0Q_FiZJicCt';

const STORAGE_KEY = 'qraft-deployments-v1';

export interface DeployedLinkTree {
  id: string;
  editToken: string;
  updatedAt: string;
}

export interface SavedDeployment extends DeployedLinkTree {
  name: string;
}

function rpcHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
  };
}

export async function callRpc<T>(
  fnName: string,
  body: Record<string, unknown>,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fnName}`, {
    method: 'POST',
    headers: rpcHeaders(),
    body: JSON.stringify(body),
    ...init,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = (await res.json()) as { message?: string; error?: string };
      if (err.message) message = err.message;
      else if (err.error) message = err.error;
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }

  // Functions that return nothing answer 204 with an empty body.
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

export async function deployLinkTree(
  data: LinkTreeData,
  customSlug?: string,
): Promise<DeployedLinkTree> {
  const rows = await callRpc<
    { id: string; edit_token: string; created_at: string }[]
  >('qraft_create_tree', {
    p_data: data,
    p_slug: customSlug?.trim() || null,
  });

  const row = rows?.[0];
  if (!row?.id || !row?.edit_token) {
    throw new Error('Could not deploy Link Tree');
  }

  return {
    id: row.id,
    editToken: row.edit_token,
    updatedAt: row.created_at,
  };
}

export async function fetchDeployedLinkTree(id: string): Promise<LinkTreeData | null> {
  const cleanId = id.trim().toLowerCase();
  if (!cleanId) return null;

  const rows = await callRpc<{ id: string; data: LinkTreeData; updated_at: string }[]>(
    'qraft_get_tree',
    { p_id: cleanId },
  );

  const row = rows?.[0];
  return row ? normalizeLinkTree(row.data) : null;
}

export async function updateDeployedLinkTree(
  id: string,
  editToken: string,
  data: LinkTreeData,
): Promise<{ id: string; updatedAt: string }> {
  const rows = await callRpc<{ id: string; updated_at: string }[]>('qraft_update_tree', {
    p_id: id,
    p_edit_token: editToken,
    p_data: data,
  });

  const row = rows?.[0];
  if (!row?.id) {
    throw new Error('Could not update Link Tree');
  }

  return {
    id: row.id,
    updatedAt: row.updated_at,
  };
}

export function buildDeployedLiveUrl(id: string, origin?: string): string {
  const base =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : SITE_URL);
  return `${base}/p/${encodeURIComponent(id)}`;
}

/** The key sits after the #, which browsers never send to a server. */
export function buildDeployedEditUrl(id: string, editToken: string, origin?: string): string {
  const base =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : SITE_URL);
  return `${base}/links#edit=${encodeURIComponent(id)}&key=${encodeURIComponent(editToken)}`;
}

/** Reads an edit link, in the current form or the older ?edit=&key= form. */
export function parseEditLink(search: string, hash: string): { id: string; key: string } | null {
  for (const raw of [hash.replace(/^#/, ''), search]) {
    const params = new URLSearchParams(raw);
    const id = params.get('edit')?.trim();
    const key = params.get('key')?.trim();
    if (id && key) return { id, key };
  }
  return null;
}

export function loadSavedDeployments(): SavedDeployment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDeploymentToLocal(dep: DeployedLinkTree, name: string): SavedDeployment[] {
  const existing = loadSavedDeployments().filter((d) => d.id !== dep.id);
  const next: SavedDeployment[] = [{ ...dep, name: name.trim() || dep.id }, ...existing].slice(
    0,
    // Dropping an entry loses its private edit key, so keep plenty.
    200,
  );
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}
