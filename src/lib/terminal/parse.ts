export interface ParsedInput {
  /** Lowercased command name ("" for blank input). */
  command: string;
  args: string[];
}

/** Splits input on whitespace. Commands are case-insensitive; arguments keep their case. */
export function parseInput(input: string): ParsedInput {
  const [command = "", ...args] = input.trim().split(/\s+/).filter(Boolean);
  return { command: command.toLowerCase(), args };
}
