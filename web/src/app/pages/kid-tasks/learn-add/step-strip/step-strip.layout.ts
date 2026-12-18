import { digitsOf, lengthOf } from '../../kit/digits';
import { ColumnTask } from '../../components/column-task/column-task.layout';

/* One sum as a strip of picture cards, read top to bottom, with no words:
     12 + 1 =  →  the same sum as a column  →  add the ones  →  add the tens (…)  →  12 + 1 = 13
   Everything is measured in squares (1-based, like CSS grid lines). Cards are two squares apart; the gap
   holds the arrows (its lower square is the column's empty carry row). The column hangs one square left of the written
   sum, so its digits sit straight under the same digits above. */

/* given: part of the sum, always printed · work: the child's step, printed only in the example ·
   answer: printed (in coral) only in the example · missing: a digit the bottom number doesn't have, an empty box */
export type MarkKind = 'given' | 'work' | 'answer' | 'missing' | 'plus' | 'equals';
export interface Mark {
  row: number;
  col: number;
  kind: MarkKind;
  digit: number | null;
}
export interface Frame {
  row: number;
  rows: number;
}
/* a column card: the column task's top row (its carry row lies in the gap above the card); place null = no step yet */
export interface ColumnCard {
  row: number;
  place: number | null;
}
/* the sticks and dots of one step, under its little sum */
export interface StepPictures {
  row: number;
  col: number;
  place: number;
  top: number;
  bottom: number | null;
}
export interface StripLayout {
  width: number;
  height: number;
  columnWidth: number;
  frames: Frame[];
  marks: Mark[];
  columns: ColumnCard[];
  pictures: StepPictures[];
  /* SVG path data in squares: how the sum moves from card to card */
  arrows: string[];
  /* in each step card, from the column's two digits to the little sum that adds them */
  stepArrows: string[];
}

/* a step's little sum ("2 + 1 = 3") is five squares, right of the column with one square between */
const STEP_SUM_WIDTH = 5;
const CARD_GAP = 2;
/* a column card: top number, bottom number, answer */
const COLUMN_CARD_ROWS = 3;
/* where an arrow stops short of a card edge, and its head size, in squares */
const ARROW_INSET = 0.15;
const HEAD = 0.2;
/* the arrows from one step card to the next run down the sign's square, clear of the step arrows' arches */
const STEP_LANE = 0.5;

/* sign, top number, then room for the little sum; or the written sum with its answer, whichever is wider */
export const stripWidth = (topLength: number, bottomLength: number): number =>
  Math.max(topLength + 2 + STEP_SUM_WIDTH, 2 * topLength + bottomLength + 3);

export function layoutStrip({ a, b }: ColumnTask): StripLayout {
  const topLength = lengthOf(a);
  const bottomLength = lengthOf(b);
  const places = topLength;
  const width = stripWidth(topLength, bottomLength);
  const columnWidth = topLength + 1;
  const topDigits = digitsOf(a);
  const bottomDigits = digitsOf(b);

  /* card 1 on row 1, then the column cards (the plain column, then one per place), then the last card */
  const step = COLUMN_CARD_ROWS + CARD_GAP;
  const columnRows = Array.from({ length: places + 1 }, (_, k) => 2 + CARD_GAP + step * k);
  const lastRow = 2 + CARD_GAP + step * (places + 1);
  const lastColumnBottom = columnRows[places] + COLUMN_CARD_ROWS - 1;
  const answerCol = topLength + bottomLength + 4;

  const frames: Frame[] = [{ row: 1, rows: 1 }, ...columnRows.map((row) => ({ row, rows: COLUMN_CARD_ROWS })), { row: lastRow, rows: 1 }];
  const columns: ColumnCard[] = columnRows.map((row, k) => ({ row: row - 1, place: k === 0 ? null : k - 1 }));

  const marks: Mark[] = [...writtenSum(a, b, 1, false), ...writtenSum(a, b, lastRow, true)];
  const pictures: StepPictures[] = [];
  const stepArrows: string[] = [];
  const stepSumCol = columnWidth + 2 + Math.floor((width - columnWidth - 1 - STEP_SUM_WIDTH) / 2);
  for (let place = 0; place < places; place++) {
    const row = columnRows[place + 1];
    const top = topDigits[place];
    const bottom = bottomDigits[place] ?? null;
    marks.push(...stepSum(top, bottom, row, stepSumCol));
    pictures.push({ row: row + 1, col: stepSumCol, place, top, bottom });
    const digitCenter = columnWidth - place - 0.5;
    stepArrows.push(
      topDigitArrow(digitCenter, row, stepSumCol - 0.5),
      bottomDigitArrow(digitCenter, columnWidth, row, stepSumCol + 1.5),
    );
  }

  /* the arrows run down the middle of the top number, which is the same in the written sum and the column */
  const spine = 1 + topLength / 2;
  const bottomCenter = topLength + 2 + bottomLength / 2;
  const bottomRowMiddle = columnRows[0] + 0.5;
  const answerCenter = answerCol - 1 + topLength / 2;
  const arrows = [
    /* card 1 → column: the top number straight down; the bottom number down, then into its row from the right */
    downArrow(spine, 1 + ARROW_INSET, columnRows[0] - 1 - ARROW_INSET),
    `M${bottomCenter} ${1 + ARROW_INSET}V${bottomRowMiddle}H${columnWidth + ARROW_INSET}` + leftHead(columnWidth + ARROW_INSET, bottomRowMiddle),
    /* the same column again, one step further */
    ...columnRows.slice(1).map((row) => downArrow(STEP_LANE, row - 1 - CARD_GAP + ARROW_INSET, row - 1 - ARROW_INSET)),
    /* the column's answer goes back into the written sum */
    `M${spine} ${lastColumnBottom + ARROW_INSET}V${lastColumnBottom + CARD_GAP / 2}H${answerCenter}V${lastRow - 1 - ARROW_INSET}` +
      downHead(answerCenter, lastRow - 1 - ARROW_INSET),
  ];

  return { width, height: lastRow, columnWidth, frames, marks, columns, pictures, arrows, stepArrows };
}

/* "12 + 1 =" from column 2 (the column's sign takes column 1), with the answer when asked */
function writtenSum(a: number, b: number, row: number, withAnswer: boolean): Mark[] {
  const marks: Mark[] = [];
  let col = 2;
  const put = (kind: MarkKind, digit: number | null = null) => marks.push({ row, col: col++, kind, digit });
  digitsLeftToRight(a).forEach((d) => put('given', d));
  put('plus');
  digitsLeftToRight(b).forEach((d) => put('given', d));
  put('equals');
  if (withAnswer) digitsLeftToRight(a + b).forEach((d) => put('answer', d));
  return marks;
}

/* "2 + 1 = 3"; when the bottom number has no digit here: "1 + ▢ = 1" */
function stepSum(top: number, bottom: number | null, row: number, col: number): Mark[] {
  return [
    { row, col, kind: 'work', digit: top },
    { row, col: col + 1, kind: 'plus', digit: null },
    { row, col: col + 2, kind: bottom === null ? 'missing' : 'work', digit: bottom },
    { row, col: col + 3, kind: 'equals', digit: null },
    { row, col: col + 4, kind: 'answer', digit: top + (bottom ?? 0) },
  ];
}

/* `row` is the step card's first row (the top number and the little sum); the target is a square's centre in it */

/* from the top digit, arching over the card's top edge, down onto the little sum's first number */
function topDigitArrow(digitX: number, row: number, targetX: number): string {
  const top = row - 1;
  const arch = top - 0.7;
  return `M${digitX} ${top + 0.12}C${digitX} ${arch} ${targetX} ${arch} ${targetX} ${top + 0.08}` + downHead(targetX, top + 0.08);
}

/* from the bottom digit along its own row, up into the little sum's second number from below. Digits to its right
   (the ones, when adding the tens) are passed on the line between the two numbers. */
function bottomDigitArrow(digitX: number, columnRight: number, row: number, targetX: number): string {
  const middle = row + 0.5;
  const end = row - 0.1;
  const toTarget = `H${targetX - 0.4}Q${targetX} ${middle} ${targetX} ${end}` + upHead(targetX, end);
  if (digitX + 0.5 >= columnRight) return `M${digitX + 0.33} ${middle}` + toTarget;
  const out = columnRight + 0.3;
  return (
    `M${digitX + 0.3} ${row + 0.3}Q${digitX + 0.4} ${row} ${digitX + 0.65} ${row}H${out - 0.3}` +
    `Q${out} ${row} ${out} ${row + 0.25}Q${out} ${middle} ${out + 0.3} ${middle}` +
    toTarget
  );
}

const digitsLeftToRight = (n: number): number[] => digitsOf(n).reverse();

function downArrow(x: number, fromY: number, toY: number): string {
  return `M${x} ${fromY}V${toY}` + downHead(x, toY);
}
const downHead = (x: number, y: number): string => `M${x - HEAD} ${y - HEAD}L${x} ${y}L${x + HEAD} ${y - HEAD}`;
const upHead = (x: number, y: number): string => `M${x - HEAD} ${y + HEAD}L${x} ${y}L${x + HEAD} ${y + HEAD}`;
const leftHead = (x: number, y: number): string => `M${x + HEAD} ${y - HEAD}L${x} ${y}L${x + HEAD} ${y + HEAD}`;
