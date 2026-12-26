export interface UndoState<T> {
  past: T[];
  present: T;
  future: T[];
  /** When the last change was made, used to group typing into one step. */
  changedAt: number;
}

export type UndoAction<T> =
  | {
      type: 'change';
      next: T;
      at: number;
      /** Always its own step: adding, deleting or moving something. */
      alone?: boolean;
    }
  | { type: 'reset'; next: T }
  | { type: 'undo' }
  | { type: 'redo' };

const GROUP_MS = 600;
const MAX_STEPS = 60;

export function startUndo<T>(present: T): UndoState<T> {
  return { past: [], present, future: [], changedAt: 0 };
}

export function undoReducer<T>(state: UndoState<T>, action: UndoAction<T>): UndoState<T> {
  switch (action.type) {
    case 'change': {
      if (action.next === state.present) return state;
      const grouped = !action.alone && state.past.length > 0 && action.at - state.changedAt < GROUP_MS;
      return {
        past: grouped ? state.past : [...state.past, state.present].slice(-MAX_STEPS),
        present: action.next,
        future: [],
        changedAt: action.alone ? 0 : action.at,
      };
    }
    case 'reset':
      return startUndo(action.next);
    case 'undo': {
      const previous = state.past.at(-1);
      if (previous === undefined) return state;
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
        changedAt: 0,
      };
    }
    case 'redo': {
      if (state.future.length === 0) return state;
      const [next, ...future] = state.future;
      return { past: [...state.past, state.present], present: next, future, changedAt: 0 };
    }
  }
}
