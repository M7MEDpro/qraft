import { callRpc, loadSavedDeployments } from './supabase-trees';

export interface DayStats {
  day: string;
  views: number;
  clicks: number;
}

export interface PageStats {
  views: number;
  clicks: number;
  days: DayStats[];
  /** Clicks by item id, over the same period. */
  items: Record<string, number>;
}

/**
 * Adds one to today's count. Nothing about the visitor is sent, and a failure
 * must never get in the way of opening a link.
 */
export function track(pageId: string, kind: 'view' | 'click', itemId = ''): void {
  // The owner checking their own page is not a visit.
  if (loadSavedDeployments().some((dep) => dep.id === pageId)) return;
  void callRpc(
    'qraft_track',
    { p_id: pageId, p_kind: kind, p_item: itemId },
    { keepalive: true },
  ).catch(() => {});
}

/** Returns null when the stats functions are not installed in Supabase yet. */
export async function fetchStats(
  pageId: string,
  editToken: string,
  days: number,
): Promise<PageStats | null> {
  try {
    return await callRpc<PageStats>('qraft_stats', {
      p_id: pageId,
      p_edit_token: editToken,
      p_days: days,
    });
  } catch (err) {
    if (err instanceof Error && /could not find the function|\(404\)/i.test(err.message)) return null;
    throw err;
  }
}
