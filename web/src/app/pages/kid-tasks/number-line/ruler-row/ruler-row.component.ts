import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OP_SIGNS, RulerOp, RulerTask, resultOf } from '../number-line.model';
import { HEROES, HeroKey } from '../heroes';
import { ANSWER_BOX, DOT_RADIUS, FIRST_NUMBER_RADIUS, ROW_WIDTH, SUM_X, layoutRow } from './ruler-row.layout';

/* One sum with its own ruler below it. `example`: the same row worked through — the first number's place,
   the second number as counted jumps, and the result carried back into the box. */
@Component({
  selector: 'app-ruler-row',
  standalone: true,
  templateUrl: './ruler-row.component.html',
  styleUrl: './ruler-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RulerRowComponent {
  readonly op = input.required<RulerOp>();
  readonly task = input.required<RulerTask>();
  /* the ruler's last number */
  readonly max = input.required<number>();
  readonly example = input(false);
  /* who jumps; null = nobody */
  readonly hero = input<HeroKey | null>(null);
  /* in mm, for the child's rows; the example has its own */
  readonly height = input(0);

  readonly width = ROW_WIDTH;
  readonly sumX = SUM_X;
  readonly box = ANSWER_BOX;
  readonly firstNumberRadius = FIRST_NUMBER_RADIUS;
  readonly dotRadius = DOT_RADIUS;
  readonly sign = computed(() => OP_SIGNS[this.op()]);
  readonly result = computed(() => resultOf(this.op(), this.task()));
  readonly layout = computed(() => layoutRow(this.op(), this.task(), this.max(), this.example(), this.height(), this.hero() !== null));
  readonly cast = computed(() => {
    const key = this.hero();
    return key && HEROES[key];
  });
  /* a hero drawn in profile looks where it jumps */
  readonly mirroredOnRuler = computed(() => this.op() === 'add');

  place(x: number, y: number, mirrored: boolean): string {
    return `translate(${x} ${y})` + (mirrored ? ' scale(-1 1)' : '');
  }
}
