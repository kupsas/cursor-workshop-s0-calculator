/**
 * Suggest a simple fraction label (e.g. "1/3") when the numeric result is very
 * close to a small-denominator rational. This is a hint line on the display,
 * not a replacement for the decimal value.
 */

const MAX_DENOMINATOR = 12;
/* Allow a bit of slack so user-typed decimals like 0.333 still map to 1/3 */
const EPSILON = 1e-4;

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

/**
 * If `value` is approximately equal to num/denom for small denom, return "num/denom".
 * Otherwise return null. Always uses simplest form (e.g. 2/4 -> 1/2).
 */
export function fractionHintForValue(value: number): string | null {
  if (!Number.isFinite(value)) {
    return null;
  }

  const sign = value < 0 ? -1 : 1;
  const x = Math.abs(value);

  for (let denom = 2; denom <= MAX_DENOMINATOR; denom += 1) {
    const numer = Math.round(x * denom);
    if (numer < 1 || numer >= denom) {
      continue;
    }
    const approx = numer / denom;
    if (Math.abs(approx - x) <= EPSILON) {
      const g = gcd(numer, denom);
      const n = numer / g;
      const d = denom / g;
      const prefix = sign < 0 ? "-" : "";
      return `${prefix}${n}/${d}`;
    }
  }

  return null;
}
