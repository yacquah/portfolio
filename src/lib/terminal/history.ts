/**
 * ↑/↓ command history, shell-style: ↑ walks back through earlier commands,
 * ↓ walks forward, and stepping past the newest entry restores whatever was
 * being typed before history navigation started.
 */
export interface HistoryState {
  entries: readonly string[];
  /** Position while navigating; null when editing a fresh line. */
  index: number | null;
  /** The in-progress line, saved when navigation starts. */
  draft: string;
}

export const emptyHistory: HistoryState = { entries: [], index: null, draft: "" };

/** Records a run command (skipping blanks and immediate repeats) and resets navigation. */
export function pushHistory(state: HistoryState, command: string): HistoryState {
  const trimmed = command.trim();
  const last = state.entries[state.entries.length - 1];
  const entries = !trimmed || trimmed === last ? state.entries : [...state.entries, trimmed];
  return { entries, index: null, draft: "" };
}

/** Returns the new state and the text the input should now show (unchanged: null). */
export function navigateHistory(
  state: HistoryState,
  direction: "up" | "down",
  currentInput: string,
): { state: HistoryState; value: string | null } {
  const { entries, index } = state;
  if (entries.length === 0) return { state, value: null };

  if (direction === "up") {
    const nextIndex = index === null ? entries.length - 1 : Math.max(0, index - 1);
    const draft = index === null ? currentInput : state.draft;
    return { state: { entries, index: nextIndex, draft }, value: entries[nextIndex] ?? null };
  }

  if (index === null) return { state, value: null };
  if (index + 1 >= entries.length) {
    return { state: { entries, index: null, draft: "" }, value: state.draft };
  }
  return { state: { ...state, index: index + 1 }, value: entries[index + 1] ?? null };
}
