import { fillDistinct, rnd } from '../kit/random';
import { carriesInSum, digitsOf, numberWithDigits } from '../kit/digits';
import { ColumnOp, ColumnTask } from '../components/column-task/column-task.layout';

/* "Column math": sums, differences and products written one digit per square, the school-notebook way. */

export const OPS: readonly ColumnOp[] = ['add', 'sub', 'mul'];
export interface ColumnPage {
  level: number;
  /* missing in older saves = any numbers */
  twoDigits?: boolean;
  tasks: ColumnTask[];
  animals?: string[];
}
export interface ColumnSheet {
  name: string;
  ops: Record<ColumnOp, { on: boolean; level: number }>;
  /* tasks per page; a page that can't fit this many holds as many as it can */
  count: number;
  /* every task in a card of its own; off = one squared sheet */
  cards: boolean;
  animals: boolean;
  twoDigits: boolean;
  done: boolean;
  pages: Partial<Record<ColumnOp, ColumnPage>>;
}

export const DEFAULT_COUNT = 12;
export const MAX_COUNT = 30;
export const defaultOps = (): ColumnSheet['ops'] => ({
  add: { on: true, level: 1 },
  sub: { on: true, level: 1 },
  mul: { on: false, level: 1 },
});

/* `acrossZero`: a 0 in the top number had to lend, so the borrow travels on to the next digit (1000 − 1) */
export function borrowsInDifference(a: number, b: number): { borrows: number; acrossZero: boolean } {
  const top = digitsOf(a);
  const bottom = digitsOf(b);
  let borrow = 0;
  let borrows = 0;
  let acrossZero = false;
  for (let i = 0; i < top.length; i++) {
    if (borrow && top[i] === 0) acrossZero = true;
    borrow = top[i] - borrow < (bottom[i] ?? 0) ? 1 : 0;
    borrows += borrow;
  }
  return { borrows, acrossZero };
}

/* carries when multiplying by one digit */
export function carriesInProduct(a: number, multiplier: number): number {
  let carry = 0;
  let count = 0;
  for (const digit of digitsOf(a)) {
    carry = Math.floor((digit * multiplier + carry) / 10);
    if (carry) count++;
  }
  return count;
}

/* ---------- task generators: one per operation, the level picks digit counts and how much carrying ---------- */
type Draw = () => ColumnTask | null;

const GENERATORS: Record<ColumnOp, Record<number, Draw>> = {
  add: {
    /* 2-digit + 2-digit, no column goes over 9 */
    1: () => {
      const a = numberWithDigits(2);
      const b = numberWithDigits(2);
      return carriesInSum(a, b) === 0 ? { a, b } : null;
    },
    /* up to 3 digits, at least one carry */
    2: () => {
      const length = rnd(2, 3);
      const a = numberWithDigits(length);
      const b = numberWithDigits(rnd(2, length));
      return carriesInSum(a, b) >= 1 ? { a, b } : null;
    },
    /* 3–4 digits, two carries or more */
    3: () => {
      const length = rnd(3, 4);
      const a = numberWithDigits(length);
      const b = numberWithDigits(rnd(3, length));
      return carriesInSum(a, b) >= 2 ? { a, b } : null;
    },
  },
  sub: {
    /* 2-digit − 2-digit, no borrowing */
    1: () => {
      const a = numberWithDigits(2);
      const b = numberWithDigits(2);
      return b < a && borrowsInDifference(a, b).borrows === 0 ? { a, b } : null;
    },
    /* up to 3 digits, at least one borrow */
    2: () => {
      const length = rnd(2, 3);
      const a = numberWithDigits(length);
      const b = numberWithDigits(rnd(2, length));
      return b < a && borrowsInDifference(a, b).borrows >= 1 ? { a, b } : null;
    },
    /* 3–4 digits, two borrows or more; half of them borrow across a zero in the top number */
    3: () => {
      const length = rnd(3, 4);
      const acrossZeroWanted = Math.random() < 0.5;
      const a = acrossZeroWanted ? withZeroInside(numberWithDigits(length)) : numberWithDigits(length);
      const b = numberWithDigits(rnd(length - 1, length));
      const { borrows, acrossZero } = borrowsInDifference(a, b);
      return b < a && borrows >= 2 && (!acrossZeroWanted || acrossZero) ? { a, b } : null;
    },
  },
  mul: {
    /* 2–3 digits × 2…4, no carrying (2-digit alone gives fewer than 30 different tasks) */
    1: () => {
      const a = numberWithDigits(rnd(2, 3));
      const b = rnd(2, 4);
      return a % 10 !== 0 && carriesInProduct(a, b) === 0 ? { a, b } : null;
    },
    /* 2–3 digits × 2…9, at least one carry */
    2: () => {
      const a = numberWithDigits(rnd(2, 3));
      const b = rnd(2, 9);
      return a % 10 !== 0 && carriesInProduct(a, b) >= 1 ? { a, b } : null;
    },
    /* 2–3 digits × a 2-digit number: two partial rows, then add them */
    3: () => {
      const a = numberWithDigits(rnd(2, 3));
      const b = rnd(1, 9) * 10 + rnd(2, 9);
      return a % 10 !== 0 ? { a, b } : null;
    },
  },
};

/* the same three steps with 2-digit numbers only */
const TWO_DIGIT_GENERATORS: Record<ColumnOp, Record<number, Draw>> = {
  add: {
    1: GENERATORS.add[1],
    /* the ones carry, the answer stays under 100 */
    2: () => {
      const a = numberWithDigits(2);
      const b = numberWithDigits(2);
      return carriesInSum(a, b) === 1 && a + b < 100 ? { a, b } : null;
    },
    /* both columns carry: the answer is over 100 */
    3: () => {
      const a = numberWithDigits(2);
      const b = numberWithDigits(2);
      return carriesInSum(a, b) === 2 ? { a, b } : null;
    },
  },
  sub: {
    1: GENERATORS.sub[1],
    2: () => {
      const a = numberWithDigits(2);
      const b = numberWithDigits(2);
      return b < a && a % 10 !== 0 && borrowsInDifference(a, b).borrows === 1 ? { a, b } : null;
    },
    /* from a round number: 50 − 27 */
    3: () => {
      const a = rnd(2, 9) * 10;
      const b = numberWithDigits(2);
      return b < a && b % 10 !== 0 ? { a, b } : null;
    },
  },
  mul: {
    1: () => {
      const a = numberWithDigits(2);
      const b = rnd(2, 4);
      return a % 10 !== 0 && carriesInProduct(a, b) === 0 ? { a, b } : null;
    },
    2: () => {
      const a = numberWithDigits(2);
      const b = rnd(2, 9);
      return a % 10 !== 0 && carriesInProduct(a, b) >= 1 ? { a, b } : null;
    },
    3: () => {
      const a = numberWithDigits(2);
      const b = rnd(1, 9) * 10 + rnd(2, 9);
      return a % 10 !== 0 ? { a, b } : null;
    },
  },
};

/* turns one inner digit (not the ones, not the first) into 0: 4527 → 4027 */
function withZeroInside(n: number): number {
  const digits = digitsOf(n);
  digits[rnd(1, digits.length - 2)] = 0;
  return Number(digits.reverse().join(''));
}

export function makeTask(op: ColumnOp, level: number, twoDigits: boolean): ColumnTask {
  const generators = (twoDigits ? TWO_DIGIT_GENERATORS : GENERATORS)[op];
  const draw = generators[level] ?? generators[1];
  for (let attempt = 0; attempt < 5000; attempt++) {
    const task = draw();
    if (task) return task;
  }
  throw new Error(`no ${op} task found for level ${level}`);
}

/* 23 + 45 and 45 + 23 are the same exercise for a child; 45 − 23 and 23 − 45 can't both exist */
const keyOf = (op: ColumnOp, t: ColumnTask): string =>
  op === 'add' ? [Math.min(t.a, t.b), Math.max(t.a, t.b)].join('+') : `${t.a}|${t.b}`;

/* adds new, different tasks until the page holds `count` */
export const fillTasks = (op: ColumnOp, level: number, twoDigits: boolean, tasks: ColumnTask[], count: number): ColumnTask[] =>
  fillDistinct(tasks, count, () => makeTask(op, level, twoDigits), (t) => keyOf(op, t));
