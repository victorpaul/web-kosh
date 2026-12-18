import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ColumnTaskComponent } from '../../components/column-task/column-task.component';
import { ColumnTask } from '../../components/column-task/column-task.layout';
import { PlaceGroupComponent } from '../../components/place-group/place-group.component';
import { layoutStrip } from './step-strip.layout';

const SIGN_PATHS = {
  plus: 'M2 5H8M5 2V8',
  equals: 'M2 3.8H8M2 6.2H8',
};

/* One sum worked through as a strip of wordless cards (see `step-strip.layout.ts`). `filled`: the example,
   every step done; otherwise the same cards with empty boxes for the child to fill in. */
@Component({
  selector: 'app-step-strip',
  standalone: true,
  imports: [ColumnTaskComponent, PlaceGroupComponent],
  templateUrl: './step-strip.component.html',
  styleUrl: './step-strip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepStripComponent {
  readonly task = input.required<ColumnTask>();
  readonly filled = input(false);
  readonly pictures = input(false);

  readonly signPaths = SIGN_PATHS;
  readonly layout = computed(() => layoutStrip(this.task()));
  readonly viewBox = computed(() => `0 0 ${this.layout().width} ${this.layout().height}`);
}
