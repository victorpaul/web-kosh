import { fillDistinct, pick, rnd } from '../kit/random';
import { HeroKey } from './heroes';

/* "Number line": short sums worked out by jumping along a ruler. One page per operation:
   a worked example on top (if wanted), then rows with an empty answer box and a clean ruler. */

export type RulerOp = 'add' | 'sub';
export const OPS: readonly RulerOp[] = ['add', 'sub'];
export const OP_SIGNS: Record<RulerOp, string> = { add: '+', sub: '−' };

export interface RulerTask {
  a: number;
  b: number;
}
export interface RulerPage {
  example: RulerTask;
  tasks: RulerTask[];
  /* who jumps in each row, the example first; empty = no animals */
  heroes: HeroKey[];
}
export interface NumberLineSheet {
  name: string;
  ops: RulerOp[];
  /* rows for the child; the example is extra */
  rows: number;
  /* the ruler's last number, and the biggest one in the sums */
  max: number;
  example: boolean;
  /* who may jump: every row gets one of them; empty = no animals */
  heroes: HeroKey[];
  done: boolean;
  pages: Partial<Record<RulerOp, RulerPage>>;
}

export const MIN_RULER = 10;
export const MAX_RULER = 20;
/* more jumps than this are no longer fun to draw */
const MAX_JUMPS = 9;

/* as many rows as fit on A4 with room to draw the arrows, with or without the example on top */
export const maxRows = (example: boolean): number => (example ? 4 : 5);

export const resultOf = (op: RulerOp, { a, b }: RulerTask): number => (op === 'add' ? a + b : a - b);

/* every number is 1…max, so there is always a start, at least one jump and a landing place */
export function makeTask(op: RulerOp, max: number): RulerTask {
  if (op === 'add') {
    const a = rnd(1, max - 1);
    return { a, b: rnd(1, Math.min(MAX_JUMPS, max - a)) };
  }
  const a = rnd(2, max);
  return { a, b: rnd(1, Math.min(MAX_JUMPS, a - 1)) };
}

/* where an example may start. Taking away: on the right part of the ruler, so the lines to the start and to
   the result have room beside the sum, but not on the last number, so the hero has room behind it */
const exampleStarts = (op: RulerOp, max: number): [number, number] => (op === 'add' ? [1, max - 2] : [Math.ceil(max * 0.75), max - 1]);
const exampleFits = (op: RulerOp, { a }: RulerTask, max: number): boolean => {
  const [first, last] = exampleStarts(op, max);
  return a >= first && a <= last;
};

/* a few jumps: enough to see the counting, few enough to follow. Taking away stops at 3, so the result
   never lands left of the second number, where its line would cut that number's line right at the digit */
export function makeExample(op: RulerOp, max: number): RulerTask {
  const b = rnd(2, op === 'add' ? 4 : 3);
  const [first, last] = exampleStarts(op, max);
  return { a: rnd(first, op === 'add' ? max - b : last), b };
}

/* 3 + 4 and 4 + 3 are the same exercise */
const keyOf = (op: RulerOp, { a, b }: RulerTask): string =>
  op === 'add' ? [Math.min(a, b), Math.max(a, b)].join('+') : `${a}-${b}`;

/* one hero per row, never the same one twice in a row (unless only one is allowed); keeps the ones already dealt */
function dealHeroes(allowed: HeroKey[], dealt: HeroKey[], count: number): HeroKey[] {
  if (!allowed.length) return [];
  const heroes = dealt.slice(0, count);
  while (heroes.length < count) {
    const others = allowed.filter((hero) => hero !== heroes[heroes.length - 1]);
    heroes.push(pick(others.length ? others : allowed));
  }
  return heroes;
}

/* keeps the heroes, the example and the rows already there; tops up or trims them, all different from each other */
export function fillPage(op: RulerOp, page: RulerPage | undefined, { max, rows, heroes }: Pick<NumberLineSheet, 'max' | 'rows' | 'heroes'>): RulerPage {
  const example = page && exampleFits(op, page.example, max) ? page.example : makeExample(op, max);
  const all = fillDistinct([example, ...(page?.tasks ?? [])], rows + 1, () => makeTask(op, max), (t) => keyOf(op, t));
  return { example, tasks: all.slice(1), heroes: dealHeroes(heroes, page?.heroes ?? [], rows + 1) };
}
