import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';

/* One printed A4 page: the task body (projected) and the optional "Done!" box. No instruction text (owner's choice). Every page-per-puzzle worksheet is a list of these. */
@Component({
  selector: 'app-page-sheet',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <section class="sheet page">
      <div class="body"><ng-content /></div>
      @if (done()) {
        <div class="done">{{ 'c.done' | t }}<span class="tick"></span></div>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
    }
    /* each sheet is its own printed page (the host is what sits next to its siblings) */
    @media print {
      :host {
        break-after: page;
      }
      :host(:last-of-type) {
        break-after: auto;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageSheetComponent {
  readonly done = input(false);
}
