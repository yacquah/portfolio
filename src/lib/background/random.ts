/** A source of numbers in [0, 1). Injectable so the systems can be tested deterministically. */
export type Random = () => number;

export function between(min: number, max: number, random: Random): number {
  return min + random() * (max - min);
}
