import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/* `count` ones as dots, tens as sticks or hundreds as squares — counting pictures for one digit.
   The group takes the room of 9, so groups line up under each other whatever the digit; `fit` drops that
   (for a group standing on its own, like a legend). */
@Component({
  selector: 'app-place-group',
  standalone: true,
  template: `
    @for (i of items(); track i) {
      <span class="item"></span>
    }
  `,
  styles: `
    :host {
      display: grid;
      align-content: center;
      flex: none;
    }
    .item {
      display: block;
    }
    :host(.place-0:not(.fit)) {
      width: 16.2mm;
    }
    :host(.place-1:not(.fit)) {
      width: 21mm;
    }
    :host(.place-2:not(.fit)) {
      width: 17.8mm;
    }
    /* ones: dots in rows of five, like a ten frame */
    :host(.place-0) {
      grid-template-columns: repeat(var(--dot-cols), 2.6mm);
      gap: 0.8mm;

      .item {
        height: 2.6mm;
        border-radius: 50%;
        background: #de6a4e;
      }
    }
    /* tens: sticks in one row, a little gap after five */
    :host(.place-1) {
      grid-auto-flow: column;
      grid-auto-columns: 1.3mm;
      column-gap: 1mm;
      justify-content: start;

      .item {
        height: 7mm;
        border-radius: 0.6mm;
        background: #2f6fd8;
      }
      .item:nth-child(5) {
        margin-right: 1.2mm;
      }
    }
    /* hundreds: squares in rows of five */
    :host(.place-2) {
      grid-template-columns: repeat(var(--dot-cols), 3mm);
      gap: 0.7mm;

      .item {
        height: 3mm;
        border-radius: 0.4mm;
        background: #2e9e48;
      }
    }
  `,
  host: { '[class]': "'place-' + place()", '[class.fit]': 'fit()', '[style.--dot-cols]': 'fit() ? columnsToFit() : 5' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaceGroupComponent {
  /* 0 = ones, 1 = tens, 2 = hundreds */
  readonly place = input.required<number>();
  readonly count = input.required<number>();
  readonly fit = input(false);
  readonly items = computed(() => Array.from({ length: this.count() }, (_, i) => i));
  readonly columnsToFit = computed(() => Math.max(1, Math.min(5, this.count())));
}
