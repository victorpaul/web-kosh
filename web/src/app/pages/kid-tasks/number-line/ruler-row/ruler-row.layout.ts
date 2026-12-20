import { RulerOp, RulerTask, resultOf } from '../number-line.model';

/* Geometry of one row, in millimetres: the sum on top, its ruler below over the full width, and room
   between them for the jumps and lines. In the example that room holds three lines, each from a number of the sum
   to its place: the first number, the second one (split into a line per jump), the result. */

export const ROW_WIDTH = 186;
const RULER_LEFT = 6;
const RULER_RIGHT = 180;
/* drawn like a real ruler: the marks hang from its upper edge, the numbers stand inside under the long ones */
const RULER_END = 4.5;
const RULER_HEIGHT = 12;
const MARK = { number: 3.4, half: 2.3, small: 1.4 };

/* centres of the sum's parts, with the hero before it and its treat right after the answer box */
export const SUM_X = { hero: 36, a: 54, op: 67, b: 79, equals: 91, answer: 106, treat: 119.5 };
export const ANSWER_BOX = { width: 16, height: 12 };
export const FIRST_NUMBER_RADIUS = 7;
/* the dots that stand for the start: under the first number and over every number of the ruler */
export const DOT_RADIUS = 1;

const SUM_Y = 9;
const EXAMPLE_HEIGHT = 54;
const EXAMPLE_BELOW_EDGE = 16.4;
const PLAIN_BELOW_EDGE = 14.5;
/* taking away: the first number's place is on the far right, so its line passes over the sum */
const OVER_SUM = 5;

/* the page's room for rows (A4 on screen, with the "Done!" box and some spare), and the example's share */
const BODY_HEIGHT = 245;
const EXAMPLE_SHARE = EXAMPLE_HEIGHT + OVER_SUM + 4;
const CARD_GAP = 2;

/* the child draws the same lines as in the example, so a row takes all the height the page can give it */
export function plainRowHeight(rows: number, example: boolean): number {
  const room = BODY_HEIGHT - (example ? EXAMPLE_SHARE : 0) - CARD_GAP * (rows - 1);
  return Math.min(EXAMPLE_HEIGHT, room / rows);
}

const LABEL_DROP = 7.4;
/* the lines and jumps end just above the ruler */
const EDGE_GAP = 0.4;
const LANES_TOP = 10.6;
const LANE_GAP = 3.6;
const JUMP_INSET = 1.6;
const JUMP_PEAK = 5.5;
/* the arc over the second number: a small jump, so the number reads as "this many jumps" */
const SUM_ARC = { halfWidth: 5, above: 4.9, peak: 3.1 };
const ARROW = 1.3;
const ARROW_LENGTH = 1.6;
/* the result's line comes to the answer box from the right, or to the treat lying there */
const BOX_SIDE = SUM_X.answer + ANSWER_BOX.width / 2 + 1.5;
const TREAT_SIDE = SUM_X.treat + 5.5;
const SIDE_LANE = TREAT_SIDE + 5.5;
const SHORTEST_STEM = 2.5;
/* the example's hero sits on the ruler right behind the first number, ready to jump */
const HERO_BEHIND = 6;
const HERO_ABOVE = 4.2;

export interface Jump {
  path: string;
  /* its middle, where the line from the second number points */
  x: number;
}
export interface RulerGuides {
  startX: number;
  resultX: number;
  hero: { x: number; y: number };
  startLine: string;
  jumpLines: string;
  jumps: Jump[];
  resultLine: string;
  resultArrow: string;
}
export interface RowLayout {
  height: number;
  sumY: number;
  edge: number;
  labelY: number;
  ticks: { value: number; x: number; path: string }[];
  ruler: { x: number; width: number; height: number };
  smallMarks: string;
  /* faint arcs over the gaps between the numbers, for the child to trace */
  jumpPlaceholders: string;
  startDotY: number;
  rulerDotY: number;
  overSecond: string;
  guides: RulerGuides | null;
}

export function layoutRow(op: RulerOp, task: RulerTask, max: number, example: boolean, plainHeight: number, withHero: boolean): RowLayout {
  const shift = example && op === 'sub' ? OVER_SUM : 0;
  const height = example ? EXAMPLE_HEIGHT + shift : plainHeight;
  const xOf = (value: number): number => RULER_LEFT + (value * (RULER_RIGHT - RULER_LEFT)) / max;
  const row = { height, sumY: SUM_Y + shift, edge: height - (example ? EXAMPLE_BELOW_EDGE : PLAIN_BELOW_EDGE) };
  return {
    ...row,
    labelY: row.edge + LABEL_DROP,
    ticks: Array.from({ length: max + 1 }, (_, value) => ({ value, x: xOf(value), path: `M${xOf(value)} ${row.edge}v${MARK.number}` })),
    ruler: { x: RULER_LEFT - RULER_END, width: RULER_RIGHT - RULER_LEFT + RULER_END * 2, height: RULER_HEIGHT },
    smallMarks: smallMarks(max, row.edge, xOf),
    jumpPlaceholders: jumpPlaceholders(max, example && withHero ? heroGap(op, task) : null, row.edge, xOf),
    startDotY: row.sumY + FIRST_NUMBER_RADIUS,
    rulerDotY: dotYOver(row.edge),
    overSecond: arcOverSecond(op, row.sumY, example),
    guides: example ? layoutGuides(op, task, row.sumY, row.edge, withHero ? TREAT_SIDE : BOX_SIDE, xOf) : null,
  };
}

const dotYOver = (edge: number): number => edge - EDGE_GAP - DOT_RADIUS;

/* ten small steps between two numbers, the middle one a bit longer */
function smallMarks(max: number, edge: number, xOf: (value: number) => number): string {
  let path = '';
  for (let tenth = 1; tenth < max * 10; tenth++) {
    if (tenth % 10) path += `M${xOf(tenth / 10)} ${edge}v${tenth % 5 ? MARK.small : MARK.half}`;
  }
  return path;
}

/* over every gap, not only the ones to jump: otherwise they would give the answer away */
function jumpPlaceholders(max: number, skippedGap: number | null, edge: number, xOf: (value: number) => number): string {
  return Array.from({ length: max }, (_, gap) => (gap === skippedGap ? '' : arc(xOf(gap) + JUMP_INSET, xOf(gap + 1) - JUMP_INSET, edge - EDGE_GAP, JUMP_PEAK))).join('');
}

/* the gap behind the first number, where the example's hero sits; a gap is named by its left number */
const heroGap = (op: RulerOp, { a }: RulerTask): number => (op === 'add' ? a - 1 : a);

/* Adding: the three places lie in the same order as the numbers of the sum, so with the right lane for
   each line none of them cross. Taking away reverses the order: the first line goes over the sum and the
   result's line crosses the jumps' line exactly once. */
function layoutGuides(
  op: RulerOp,
  task: RulerTask,
  sumY: number,
  edge: number,
  answerSide: number,
  xOf: (value: number) => number,
): RulerGuides {
  const direction = op === 'add' ? 1 : -1;
  const startX = xOf(task.a);
  const resultX = xOf(resultOf(op, task));
  const lane = (rank: number): number => sumY + LANES_TOP + rank * LANE_GAP;
  const rulerY = dotYOver(edge) - DOT_RADIUS - 0.5;
  const jumps = Array.from({ length: task.b }, (_, i) =>
    layoutJump(xOf(task.a + i * direction), xOf(task.a + (i + 1) * direction), edge),
  );

  const startLine =
    op === 'add'
      ? `M${SUM_X.a} ${sumY + FIRST_NUMBER_RADIUS}V${lane(startX > SUM_X.a ? 2 : 0)}H${startX}V${rulerY}`
      : `M${SUM_X.a} ${sumY - FIRST_NUMBER_RADIUS}V${sumY - FIRST_NUMBER_RADIUS - OVER_SUM + 1}H${startX}V${rulerY}`;
  /* straight up beside the box when there is room, otherwise under the sum to its right side first */
  const detour = resultX < answerSide + SHORTEST_STEM ? `V${lane(op === 'add' ? 2 : 0)}H${SIDE_LANE}` : '';

  return {
    startX,
    resultX,
    hero: { x: startX - HERO_BEHIND * direction, y: edge - HERO_ABOVE },
    startLine: startLine + arrowDown(startX, rulerY),
    jumpLines: jumpLines(jumps, sumY, lane(1), edge - EDGE_GAP - JUMP_PEAK - 1),
    jumps,
    resultLine: `M${resultX} ${rulerY}${detour}V${sumY}H${answerSide}`,
    resultArrow: `M${answerSide + ARROW_LENGTH} ${sumY - ARROW}L${answerSide} ${sumY}L${answerSide + ARROW_LENGTH} ${sumY + ARROW}`,
  };
}

/* one line down from the second number, split into an arrow for every jump */
function jumpLines(jumps: Jump[], sumY: number, laneY: number, tip: number): string {
  const xs = [SUM_X.b, ...jumps.map((jump) => jump.x)];
  const trunk = `M${SUM_X.b} ${sumY + 5.5}V${laneY}M${Math.min(...xs)} ${laneY}H${Math.max(...xs)}`;
  return trunk + jumps.map(({ x }) => `M${x} ${laneY}V${tip}${arrowDown(x, tip)}`).join('');
}

/* an open arrow head with its tip at (x, y) */
const arrowDown = (x: number, y: number): string => `M${x - ARROW} ${y - ARROW_LENGTH}L${x} ${y}L${x + ARROW} ${y - ARROW_LENGTH}`;

const arc = (start: number, end: number, y: number, peak: number): string =>
  `M${start} ${y}Q${(start + end) / 2} ${y - peak * 2} ${end} ${y}`;

const jumpHead = (end: number, y: number, direction: number): string =>
  `M${end - 2.2 * direction} ${y - 0.7}L${end} ${y}L${end + 0.2 * direction} ${y - 2.4}`;

/* in the example it is a done jump, so it gets the arrow head too */
function arcOverSecond(op: RulerOp, sumY: number, example: boolean): string {
  const direction = op === 'add' ? 1 : -1;
  const end = SUM_X.b + SUM_ARC.halfWidth * direction;
  const y = sumY - SUM_ARC.above;
  return arc(SUM_X.b - SUM_ARC.halfWidth * direction, end, y, SUM_ARC.peak) + (example ? jumpHead(end, y, direction) : '');
}

function layoutJump(fromX: number, toX: number, edge: number): Jump {
  const direction = Math.sign(toX - fromX);
  const end = toX - JUMP_INSET * direction;
  const y = edge - EDGE_GAP;
  return { path: arc(fromX + JUMP_INSET * direction, end, y, JUMP_PEAK) + jumpHead(end, y, direction), x: (fromX + toX) / 2 };
}
