import { rnd } from './random';

/* Digit helpers for the column-arithmetic worksheets. */

/* from the ones up: 347 → [7, 4, 3] */
export const digitsOf = (n: number): number[] => String(n).split('').reverse().map(Number);
export const lengthOf = (n: number): number => String(n).length;
export const numberWithDigits = (length: number): number => rnd(10 ** (length - 1), 10 ** length - 1);

export function carriesInSum(a: number, b: number): number {
  const top = digitsOf(a);
  const bottom = digitsOf(b);
  let carry = 0;
  let count = 0;
  for (let i = 0; i < Math.max(top.length, bottom.length); i++) {
    carry = (top[i] ?? 0) + (bottom[i] ?? 0) + carry > 9 ? 1 : 0;
    count += carry;
  }
  return count;
}
