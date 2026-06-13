/**
 * Parse a space and/or comma-separated reference string into a number array.
 * Filters out NaN and non-integer values.
 *
 * @example parseRefString("7 0 1,2 0") → [7, 0, 1, 2, 0]
 */
export function parseRefString(input: string): number[] {
  return input
    .split(/[\s,]+/)          // split on whitespace and/or commas
    .map((s) => parseInt(s, 10))
    .filter((n) => !isNaN(n) && n >= 0);
}
