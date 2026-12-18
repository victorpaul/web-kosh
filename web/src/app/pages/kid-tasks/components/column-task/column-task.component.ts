import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ColumnOp, ColumnTask, DigitMark, answerOf, layoutTask, placeDigits } from './column-task.layout';

const SIGN_PATHS: Record<ColumnOp, string> = {
  add: 'M2 5H8M5 2V8',
  sub: 'M2 5H8',
  mul: 'M2.9 2.9L7.1 7.1M7.1 2.9L2.9 7.1',
};

/* One column task (47 + 35 written one digit per square), sized by the `--cell` CSS variable of its parent.
   The extras are for teaching: squares of its own (when not on squared paper), dashed answer boxes, a
   "start here" arrow over the ones, one highlighted column, answer digits already filled in, or the numbers
   left blank to copy in. */
@Component({
  selector: 'app-column-task',
  standalone: true,
  templateUrl: './column-task.component.html',
  styleUrl: './column-task.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColumnTaskComponent {
  readonly op = input.required<ColumnOp>();
  readonly task = input.required<ColumnTask>();
  /* draw its own squares; off when it already sits on squared paper */
  readonly squares = input(false);
  readonly answerBoxes = input(false);
  /* empty boxes where the numbers' digits go, for the child to copy the sum in */
  readonly blank = input(false);
  /* this many squares, from the ones, coloured for the answer */
  readonly answerCells = input(0);
  /* small boxes above the digits (all but the ones) for a carried digit or a borrowing dot */
  readonly carryBoxes = input(false);
  readonly startArrow = input(false);
  /* place to highlight (0 = ones, 1 = tens …) */
  readonly highlight = input<number | null>(null);
  /* how many answer digits are shown, from the ones */
  readonly revealed = input(0);

  readonly signPaths = SIGN_PATHS;
  readonly shape = computed(() => layoutTask(this.op(), this.task()));
  readonly answerDigits = computed<DigitMark[]>(() => {
    const shape = this.shape();
    return placeDigits(answerOf(this.op(), this.task()), shape.answerRow, shape.width).slice(0, this.revealed());
  });
  readonly answerColumns = computed(() => Array.from({ length: this.answerCells() }, (_, k) => this.shape().width - k));
  readonly carryColumns = computed(() => this.boxColumns().slice(1));
  readonly boxColumns = computed(() => {
    const { width, longest } = this.shape();
    return Array.from({ length: longest }, (_, k) => width - k);
  });
}
