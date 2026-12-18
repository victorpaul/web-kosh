import { digitsOf, lengthOf } from '../../kit/digits';

/* Where the digits, signs and rules of one column task sit, in whole squares (1-based, like CSS grid lines). */

export type ColumnOp = 'add' | 'sub' | 'mul';
export interface ColumnTask {
  a: number;
  b: number;
}

export const answerOf = (op: ColumnOp, { a, b }: ColumnTask): number => (op === 'add' ? a + b : op === 'sub' ? a - b : a * b);

const hasTwoPartialRows = (op: ColumnOp, b: number): boolean => op === 'mul' && b > 9;

export interface DigitMark {
  row: number;
  col: number;
  digit: number;
}
/* a sign sits on the line between two rows: the row above is `row` */
export interface SignMark {
  row: number;
  col: number;
  op: ColumnOp;
}
export interface TaskLayout {
  width: number;
  height: number;
  /* digits of the longer number: the answer columns of a sum without a carry out of the top digit */
  longest: number;
  digits: DigitMark[];
  signs: SignMark[];
  /* rows that have the bold rule under them */
  rules: number[];
  answerRow: number;
}

/* Rows: carries (blank) · top number · bottom number · rule · answer.
   × a 2-digit number: carries · top · bottom · rule · first partial · second partial (one square left) · rule · answer.
   The sign sits left of the longer number; a longer answer (a carry out of the top digit) goes under it. */
export function layoutTask(op: ColumnOp, task: ColumnTask): TaskLayout {
  const longest = Math.max(lengthOf(task.a), lengthOf(task.b));
  const partials = hasTwoPartialRows(op, task.b);
  /* the answer can be 2 digits longer than the top number; the "+" of the partials goes left of that */
  const width = partials ? lengthOf(task.a) + 3 : longest + 1;
  const signs: SignMark[] = [{ row: 2, col: width - longest, op }];
  const rules = [3];
  if (partials) {
    signs.push({ row: 4, col: 1, op: 'add' });
    rules.push(5);
  }
  const height = partials ? 6 : 4;
  return {
    width,
    height,
    longest,
    digits: [...placeDigits(task.a, 2, width), ...placeDigits(task.b, 3, width)],
    signs,
    rules,
    answerRow: height,
  };
}

/* the k-th digit from the ones sits k squares left of the right edge */
export function placeDigits(n: number, row: number, width: number): DigitMark[] {
  return digitsOf(n).map((digit, k) => ({ row, col: width - k, digit }));
}
