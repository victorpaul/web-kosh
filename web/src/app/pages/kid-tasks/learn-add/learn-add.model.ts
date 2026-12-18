import { fillDistinct } from '../kit/random';
import { carriesInSum, digitsOf, numberWithDigits } from '../kit/digits';
import { ColumnTask } from '../components/column-task/column-task.layout';
import { stripWidth } from './step-strip/step-strip.layout';

/* "Learn column adding": sums with no carrying at all, worked through as wordless step cards.
   The page holds two strips side by side: the example, done (left), and the same steps empty for the
   child (right); without the example, two empty ones. Levels are only the size of the numbers:
   43 + 5 · 43 + 25 · 243 + 315. */

export interface LearnAddSheet {
  name: string;
  level: number;
  example: boolean;
  pictures: boolean;
  done: boolean;
  /* the level the sums below were made for */
  tasksLevel: number;
  exampleTask: ColumnTask | null;
  tasks: ColumnTask[];
}

/* digits of the top number per level, and of the bottom one */
const SIZES: Record<number, [number, number]> = { 1: [2, 1], 2: [2, 2], 3: [3, 3] };

/* the A4 body is 186mm wide on screen (190mm printed); two strips with a gap between */
const BODY_WIDTH_MM = 186;
const STRIP_GAP_MM = 12;
const MAX_CELL_MM = 10;

export const STRIPS_PER_PAGE = 2;
export const practiceCount = (example: boolean): number => (example ? STRIPS_PER_PAGE - 1 : STRIPS_PER_PAGE);

/* squares as big as two strips side by side allow, in half millimetres */
export function cellMmFor(level: number): number {
  const [top, bottom] = SIZES[level] ?? SIZES[1];
  const fit = (BODY_WIDTH_MM - STRIP_GAP_MM) / STRIPS_PER_PAGE / stripWidth(top, bottom);
  return Math.min(MAX_CELL_MM, Math.floor(fit * 2) / 2);
}

/* no zeros anywhere, so every step adds two real digits ("4 + 0" shows as four dots and nothing) */
export function makeLearnTask(level: number): ColumnTask {
  const [top, bottom] = SIZES[level] ?? SIZES[1];
  for (let attempt = 0; attempt < 5000; attempt++) {
    const a = numberWithDigits(top);
    const b = numberWithDigits(bottom);
    if (carriesInSum(a, b) === 0 && !hasZero(a) && !hasZero(b)) return { a, b };
  }
  throw new Error(`no sum without carrying at level ${level}`);
}

const hasZero = (n: number): boolean => digitsOf(n).includes(0);

/* 23 + 45 and 45 + 23 are the same exercise */
const keyOf = (t: ColumnTask): string => [Math.min(t.a, t.b), Math.max(t.a, t.b)].join('+');

/* the child's sums: different from each other and from the example */
export const fillPractice = (level: number, example: ColumnTask, tasks: ColumnTask[], count: number): ColumnTask[] =>
  fillDistinct([example, ...tasks], count + 1, () => makeLearnTask(level), keyOf).slice(1);
