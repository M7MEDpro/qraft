import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import type { LinkTreeData } from '../../types/qr';
import { loadDraft, saveDraft } from '../../lib/draft';
import { createId } from '../../lib/link-detect';
import { buildLinkTreeUrl, decodeLinkTree, EMPTY_LINK_TREE, fingerprint } from '../../lib/link-tree';
import {
  buildDeployedLiveUrl,
  deployLinkTree,
  fetchDeployedLinkTree,
  loadSavedDeployments,
  parseEditLink,
  saveDeploymentToLocal,
  updateDeployedLinkTree,
  type DeployedLinkTree,
  type SavedDeployment,
} from '../../lib/supabase-trees';
import { startUndo, undoReducer, type UndoAction, type UndoState } from '../../lib/undo';

/**
 * One undo step. `doc` says which page the content belongs to, so undoing past a
 * switch between pages can never publish one page over another.
 */
interface Step {
  data: LinkTreeData;
  doc: string;
}

interface Published {
  deployed: DeployedLinkTree;
  snapshot: string;
}

export interface Notice {
  text: string;
  undo?: boolean;
}

interface Start {
  step: Step;
  published: Record<string, Published>;
}

function readStart(): Start {
  const draft = loadDraft();
  const doc = createId('doc');
  if (!draft) return { step: { data: EMPTY_LINK_TREE, doc }, published: {} };
  return {
    step: { data: draft.data, doc },
    published: draft.deployed
      ? { [doc]: { deployed: draft.deployed, snapshot: draft.snapshot ?? '' } }
      : {},
  };
}

/** Changes when something is added, deleted or moved, not when it is edited. */
const itemOrder = (data: LinkTreeData) =>
  [...data.links, ...(data.socials ?? [])].map((item) => item.id).join();

export function useLinkPage() {
  const [start] = useState(readStart);
  const [history, dispatch] = useReducer(
    undoReducer as (s: UndoState<Step>, a: UndoAction<Step>) => UndoState<Step>,
    start.step,
    startUndo<Step>,
  );
  const [published, setPublished] = useState(start.published);
  const [saved, setSaved] = useState<SavedDeployment[]>(loadSavedDeployments);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stored, setStored] = useState(true);
  const [notice, setNotice] = useState<Notice | null>(null);

  const { data, doc } = history.present;
  const current = published[doc] ?? null;
  const deployed = current?.deployed ?? null;
  const dirty = current !== null && fingerprint(data) !== current.snapshot;

  const setData = useCallback(
    (next: LinkTreeData) =>
      dispatch({
        type: 'change',
        next: { data: next, doc },
        at: Date.now(),
        alone: itemOrder(next) !== itemOrder(data),
      }),
    [data, doc],
  );

  /** Puts another page in the editor. The one being replaced stays one undo away. */
  const open = useCallback((next: LinkTreeData, page?: DeployedLinkTree) => {
    const nextDoc = createId('doc');
    if (page) {
      setPublished((prev) => ({ ...prev, [nextDoc]: { deployed: page, snapshot: fingerprint(next) } }));
    }
    dispatch({ type: 'change', next: { data: next, doc: nextDoc }, at: Date.now(), alone: true });
    setError(null);
  }, []);

  const openPublished = useCallback(
    async (id: string, editToken: string) => {
      setBusy(true);
      setError(null);
      try {
        const remote = await fetchDeployedLinkTree(id);
        if (!remote) throw new Error('That page no longer exists.');
        const page = { id, editToken, updatedAt: '' };
        open(remote, page);
        setSaved(saveDeploymentToLocal(page, remote.name));
        setNotice({ text: `Editing /p/${id}`, undo: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'The page did not load. Try again.');
      } finally {
        setBusy(false);
      }
    },
    [open],
  );

  // Links that open the editor: a private edit link, or a copy of someone's page.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const { search, hash } = window.location;
    const edit = parseEditLink(search, hash);
    const copy =
      new URLSearchParams(hash.replace(/^#/, '')).get('editTree') ??
      new URLSearchParams(search).get('editTree');
    if (edit || copy) window.history.replaceState({}, '', '/links');

    if (edit) {
      void openPublished(edit.id, edit.key);
      return;
    }
    const decoded = copy ? decodeLinkTree(copy) : null;
    if (decoded) {
      open(decoded);
      setNotice({ text: 'Editing a copy of that page', undo: true });
      return;
    }

    // The page may have been edited from another device since this draft.
    const page = start.published[start.step.doc];
    if (!page) return;
    fetchDeployedLinkTree(page.deployed.id)
      .then((remote) => {
        if (!remote || fingerprint(remote) === page.snapshot) return;
        if (fingerprint(start.step.data) === page.snapshot) {
          open(remote, page.deployed);
        } else {
          setNotice({ text: 'This page was also changed on another device. Publishing replaces that version.' });
        }
      })
      .catch(() => {
        // Offline: the draft still works.
      });
  }, [open, openPublished, start]);

  // Autosave shortly after each change, and at once when the page is left.
  const latest = useRef({ data, current });
  useEffect(() => {
    latest.current = { data, current };
    const write = () => {
      const { data: d, current: c } = latest.current;
      setStored(saveDraft({ data: d, deployed: c?.deployed ?? null, snapshot: c?.snapshot ?? null }));
    };
    const timer = setTimeout(write, 300);
    window.addEventListener('pagehide', write);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', write);
    };
  }, [data, current]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 7000);
    return () => clearTimeout(timer);
  }, [notice]);

  const undo = useCallback(() => {
    dispatch({ type: 'undo' });
    setNotice(null);
  }, []);
  const redo = useCallback(() => dispatch({ type: 'redo' }), []);

  const publish = async (slug?: string): Promise<boolean> => {
    setBusy(true);
    setError(null);
    try {
      let page: DeployedLinkTree;
      if (deployed) {
        const res = await updateDeployedLinkTree(deployed.id, deployed.editToken, data);
        page = { ...deployed, updatedAt: res.updatedAt };
      } else {
        page = await deployLinkTree(data, slug);
      }
      setPublished((prev) => ({ ...prev, [doc]: { deployed: page, snapshot: fingerprint(data) } }));
      setSaved(saveDeploymentToLocal(page, data.name));
      setNotice({ text: deployed ? 'Your changes are live' : 'Your page is live' });
      return true;
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'No connection. Your work is saved here, so you can publish later.'
          : err instanceof Error
            ? err.message
            : 'Publishing failed. Try again.',
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  return {
    data,
    setData,
    open,
    openPublished,
    startNew: () => {
      open(EMPTY_LINK_TREE);
      setNotice({ text: 'Started a new page', undo: true });
    },
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    deployed,
    dirty,
    busy,
    error,
    stored,
    saved,
    notice,
    setNotice,
    publish,
    url: deployed ? buildDeployedLiveUrl(deployed.id) : buildLinkTreeUrl(data),
  };
}

export type LinkPage = ReturnType<typeof useLinkPage>;
