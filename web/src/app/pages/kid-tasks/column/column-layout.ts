import { ColumnOp } from '../components/column-task/column-task.layout';

/* Where the tasks sit on the squared paper. All sizes are in squares, so every digit, sign and rule
   lands exactly on the notebook grid. */

export const CELL_MM = 8;
/* the squared area of one A4 page: 184 × 232 mm */
export const GRID_COLS = 23;
export const GRID_ROWS = 29;
const COLUMN_GAP = 2;
const MIN_ROW_GAP = 1;
const MAX_ROW_GAP = 3;

/* most digits in a number per level: add/sub 2·3·4, mul 3·3·3 (the multiplied number) */
const LONGEST: Record<ColumnOp, number[]> = { add: [2, 3, 4], sub: [2, 3, 4], mul: [3, 3, 3] };

export interface PageGrid {
  /* every task gets a slot this big; tasks sit at the slot's right so the ones line up down the page */
  slotWidth: number;
  slotHeight: number;
  cols: number;
  colGap: number;
  rowGap: number;
  padLeft: number;
  capacity: number;
}

/* the widest/tallest task the level can make, so a page looks the same whatever numbers it got */
export function slotFor(op: ColumnOp, level: number, twoDigits: boolean): { width: number; height: number } {
  const longest = twoDigits ? 2 : (LONGEST[op][level - 1] ?? LONGEST[op][0]);
  return op === 'mul' && level === 3 ? { width: longest + 3, height: 6 } : { width: longest + 1, height: 4 };
}

export function pageGrid(op: ColumnOp, level: number, twoDigits: boolean, count: number): PageGrid {
  const { width, height } = slotFor(op, level, twoDigits);
  const fitCols = Math.floor((GRID_COLS + COLUMN_GAP) / (width + COLUMN_GAP));
  const capacity = fitCols * Math.floor((GRID_ROWS + MIN_ROW_GAP) / (height + MIN_ROW_GAP));
  const shown = Math.min(count, capacity);
  const rows = Math.max(1, Math.ceil(shown / fitCols));
  /* deal the tasks evenly over the rows: 12 tasks in 5 columns would leave a row of 2 */
  const cols = Math.max(1, Math.ceil(shown / rows));
  /* fewer rows spread out a little, so the page doesn't end in a big empty block */
  const spare = rows > 1 ? Math.floor((GRID_ROWS - rows * height) / (rows - 1)) : MIN_ROW_GAP;
  const rowGap = Math.min(MAX_ROW_GAP, Math.max(MIN_ROW_GAP, spare));
  const usedWidth = cols * width + (cols - 1) * COLUMN_GAP;
  return {
    slotWidth: width,
    slotHeight: height,
    cols,
    colGap: COLUMN_GAP,
    rowGap,
    padLeft: Math.floor((GRID_COLS - usedWidth) / 2),
    capacity,
  };
}
