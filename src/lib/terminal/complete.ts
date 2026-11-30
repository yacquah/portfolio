import { VISIBLE_COMMAND_NAMES, findCommand } from "./commands";

export interface Completion {
  /** New input text, or null if nothing to complete. */
  value: string | null;
  /** Shown when several candidates remain. */
  suggestions: string[];
}

function commonPrefix(words: readonly string[]): string {
  if (words.length === 0) return "";
  let prefix = words[0] ?? "";
  for (const word of words) {
    while (!word.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

/**
 * Shell-style Tab completion. Completes the command name, or the first
 * argument using the command's `argumentOptions`. One match: completes it.
 * Several: extends to their common prefix and lists them.
 */
export function complete(input: string): Completion {
  const none: Completion = { value: null, suggestions: [] };
  const leading = input.match(/^\s*/)?.[0] ?? "";
  const tokens = input.trimStart().split(/\s+/);
  const completingCommand = tokens.length === 1;
  const partial = (tokens[tokens.length - 1] ?? "").toLowerCase();

  let candidates: string[];
  if (completingCommand) {
    candidates = VISIBLE_COMMAND_NAMES.filter((name) => name.startsWith(partial));
  } else {
    if (tokens.length > 2) return none; // only the first argument completes
    const options = findCommand((tokens[0] ?? "").toLowerCase())?.argumentOptions?.() ?? [];
    candidates = options.filter((option) => option.toLowerCase().startsWith(partial));
  }
  if (candidates.length === 0) return none;

  const before = completingCommand ? leading : `${leading}${tokens[0]} `;
  if (candidates.length === 1) {
    return { value: `${before}${candidates[0]}${completingCommand ? " " : ""}`, suggestions: [] };
  }
  const prefix = commonPrefix(candidates);
  return {
    value: prefix.length > partial.length ? `${before}${prefix}` : null,
    suggestions: candidates,
  };
}
