import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../core/i18n/translate.pipe';
import { WorksheetLayoutComponent } from '../components/worksheet-layout/worksheet-layout.component';
import { SavedListComponent } from '../components/saved-list/saved-list.component';
import { PageSheetComponent } from '../components/page-sheet/page-sheet.component';
import { NumberStepperComponent } from '../components/number-stepper/number-stepper.component';
import { RailGroupComponent } from '../components/rail-group/rail-group.component';
import { CheckOptionComponent } from '../components/check-option/check-option.component';
import { ToggleGroupComponent, ToggleOption } from '../components/toggle-group/toggle-group.component';
import { SheetActionsComponent } from '../components/sheet-actions/sheet-actions.component';
import { WorksheetStore } from '../kit/worksheet-store';
import { HEROES, HERO_KEYS, HeroKey } from './heroes';
import { RulerRowComponent } from './ruler-row/ruler-row.component';
import { plainRowHeight } from './ruler-row/ruler-row.layout';
import { MAX_RULER, MIN_RULER, NumberLineSheet, OPS, OP_SIGNS, RulerOp, RulerPage, fillPage, maxRows } from './number-line.model';

const KEY = 'worksheet-press-number-line-v1';

/* "Number line": one page per operation, each sum with its own ruler to jump along */
@Component({
  selector: 'app-number-line',
  standalone: true,
  imports: [
    TranslatePipe, WorksheetLayoutComponent, SavedListComponent, PageSheetComponent, NumberStepperComponent, RailGroupComponent,
    CheckOptionComponent, ToggleGroupComponent, SheetActionsComponent, RulerRowComponent,
  ],
  templateUrl: './number-line.component.html',
  styleUrl: './number-line.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumberLineComponent {
  private readonly i18n = inject(I18nService);

  readonly store = new WorksheetStore<NumberLineSheet>(KEY);
  state: NumberLineSheet = this.hydrate(this.store.load({}));

  readonly maxRows = maxRows;
  readonly minRuler = MIN_RULER;
  readonly maxRuler = MAX_RULER;
  readonly opOptions: ToggleOption[] = OPS.map((op) => ({ value: op, label: OP_SIGNS[op] }));
  readonly nameOf = (s: NumberLineSheet) => s.name;

  constructor() {
    this.syncPages();
  }

  /* ---------- view helpers ---------- */
  pages(): { op: RulerOp; page: RulerPage }[] {
    return OPS.flatMap((op) => {
      const page = this.state.pages[op];
      return this.state.ops.includes(op) && page ? [{ op, page }] : [];
    });
  }

  heroOptions(): ToggleOption[] {
    return HERO_KEYS.map((key) => ({ value: key, label: `${HEROES[key].emoji} ${this.i18n.t(`ruler.hero.${key}`)}` }));
  }
  howKey(op: RulerOp): string {
    return this.state.heroes.length ? `ruler.how.heroes.${op}` : `ruler.how.${op}`;
  }
  /* row 0 is the example */
  heroOf(page: RulerPage, row: number): HeroKey | null {
    return page.heroes[row] ?? null;
  }
  rowHeight(): number {
    return plainRowHeight(this.state.rows, this.state.example);
  }

  /* ---------- actions ---------- */
  setOps(selected: string[]): void {
    this.state.ops = OPS.filter((op) => selected.includes(op));
    this.syncPages();
  }
  setRows(rows: number): void {
    this.state.rows = rows;
    this.syncPages();
  }
  setMax(max: number): void {
    this.state.max = max;
    this.regenerate();
  }
  setExample(on: boolean): void {
    this.state.example = on;
    this.syncPages();
  }
  setHeroes(selected: string[]): void {
    this.state.heroes = HERO_KEYS.filter((key) => selected.includes(key));
    for (const { page } of this.pages()) page.heroes = []; /* dealt anew, so the choice shows at once */
    this.syncPages();
  }
  setDone(on: boolean): void {
    this.state.done = on;
    this.persist();
  }
  setName(name: string): void {
    this.state.name = name;
    this.persist();
  }
  regenerate(): void {
    this.state.pages = {};
    this.syncPages();
  }
  save(): void {
    this.store.remember(this.state, this.nameOf);
  }
  open(entry: NumberLineSheet): void {
    this.state = this.hydrate(entry);
    this.syncPages();
  }

  /* the example takes the place of a row, so switching it on may drop some */
  private syncPages(): void {
    this.state.rows = Math.min(this.state.rows, maxRows(this.state.example));
    const pages = { ...this.state.pages };
    for (const op of this.state.ops) pages[op] = fillPage(op, pages[op], this.state);
    this.state.pages = pages;
    this.persist();
  }
  private hydrate(raw: Partial<NumberLineSheet>): NumberLineSheet {
    return {
      name: this.i18n.t('ruler.defaultTitle'),
      ops: ['add'],
      rows: maxRows(true),
      max: MIN_RULER,
      example: true,
      heroes: [...HERO_KEYS],
      done: true,
      pages: {},
      ...raw,
    };
  }
  private persist(): void {
    this.store.save(this.state);
  }
}
