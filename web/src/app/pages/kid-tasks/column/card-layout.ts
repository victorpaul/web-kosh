import { ColumnOp, ColumnTask, layoutTask } from '../components/column-task/column-task.layout';
import { slotFor } from './column-layout';

/* The friendly look: every task in its own card, an animal beside it. Cards share the page, and the
   squares are as big as the number of tasks allows. Sizes in mm. */

const BODY_WIDTH = 186;
/* what is left on A4 under a two-line instruction and above the "Done!" box */
const BODY_HEIGHT = 238;
export const CARD_GAP = 4;
const CARD_PADDING = 3.5;
/* free height a card may get on top of its task */
const MAX_SLACK = 8;
/* the least room kept for the animal; it grows with the room left beside the task */
const ANIMAL_WIDTH = 11;
const MAX_ANIMAL = 22;
const MIN_CELL = 8;
const MAX_CELL = 14;
const MAX_COLS = 4;

export interface CardGrid {
  cols: number;
  cell: number;
  cardHeight: number;
  animal: number;
  capacity: number;
}

const share = (size: number, parts: number): number => (size - CARD_GAP * (parts - 1)) / parts;

export function cardGrid(op: ColumnOp, level: number, twoDigits: boolean, count: number): CardGrid {
  const slot = slotFor(op, level, twoDigits);
  const widthCell = (cols: number): number => (share(BODY_WIDTH, cols) - CARD_PADDING * 2 - ANIMAL_WIDTH) / slot.width;
  const heightCell = (rows: number): number => (share(BODY_HEIGHT, rows) - CARD_PADDING * 2) / slot.height;

  const possibleCols = Array.from({ length: MAX_COLS }, (_, i) => i + 1).filter((cols) => widthCell(cols) >= MIN_CELL);
  const maxRows = Math.floor((BODY_HEIGHT + CARD_GAP) / (MIN_CELL * slot.height + CARD_PADDING * 2 + CARD_GAP));
  const capacity = Math.max(...possibleCols) * maxRows;

  const shown = Math.min(count, capacity);
  const cellFor = (cols: number): number => Math.min(MAX_CELL, widthCell(cols), heightCell(Math.ceil(shown / cols)));
  /* the columns that give the biggest squares; fewer tasks than columns would only leave holes */
  const cols = possibleCols.reduce((best, next) => (next <= shown && cellFor(next) > cellFor(best) ? next : best));
  const cell = Math.floor(cellFor(cols) * 2) / 2;
  const cardHeight = Math.min(share(BODY_HEIGHT, Math.ceil(shown / cols)), cell * slot.height + CARD_PADDING * 2 + MAX_SLACK);
  const besideTask = share(BODY_WIDTH, cols) - CARD_PADDING * 2 - slot.width * cell;
  const animal = Math.min(MAX_ANIMAL, besideTask * 0.8);
  return { cols, cell, cardHeight, animal, capacity };
}

/* squares marked for the answer: as many as the longest answer this kind of task can have, so they
   never tell how long this one is */
export function answerCells(op: ColumnOp, level: number, twoDigits: boolean, task: ColumnTask): number {
  const { width, longest } = layoutTask(op, task);
  if (op === 'mul' && level === 3) return width - 1;
  const neverGrows = level === 1 || op === 'sub' || (op === 'add' && level === 2 && twoDigits);
  return neverGrows ? longest : width;
}
