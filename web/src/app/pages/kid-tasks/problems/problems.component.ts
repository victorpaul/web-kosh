import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../core/i18n/translate.pipe';
import { WorksheetLayoutComponent } from '../components/worksheet-layout/worksheet-layout.component';
import { SavedListComponent } from '../components/saved-list/saved-list.component';
import { PageSheetComponent } from '../components/page-sheet/page-sheet.component';
import { NumberStepperComponent } from '../components/number-stepper/number-stepper.component';
import { RailGroupComponent } from '../components/rail-group/rail-group.component';
import { LevelPickerComponent } from '../components/level-picker/level-picker.component';
import { SheetActionsComponent } from '../components/sheet-actions/sheet-actions.component';
import { ToggleGroupComponent, ToggleOption } from '../components/toggle-group/toggle-group.component';
import { WorksheetStore } from '../kit/worksheet-store';
import { ProblemRowComponent } from './problem-row/problem-row.component';
import { MAX_COUNT, MIN_COUNT, ProblemLevel, ProblemsSheet, THEMES, fillProblems } from './problems.model';

const KEY = 'worksheet-press-problems-v1';

/* squares (5mm) for each way of solving, so a page with more problems still fits A4 */
const GRID_ROWS: Record<number, number> = { 2: 8, 3: 4 };

/* "Word problems": a table like the school book's — problem, its type, and room for the short record
   and two ways of solving. The first problem shows a written short record as the example. */
@Component({
  selector: 'app-problems',
  standalone: true,
  imports: [
    TranslatePipe, WorksheetLayoutComponent, SavedListComponent, PageSheetComponent, NumberStepperComponent, RailGroupComponent,
    LevelPickerComponent, SheetActionsComponent, ToggleGroupComponent, ProblemRowComponent,
  ],
  templateUrl: './problems.component.html',
  styleUrl: './problems.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProblemsComponent {
  private readonly i18n = inject(I18nService);

  readonly store = new WorksheetStore<ProblemsSheet>(KEY);
  state: ProblemsSheet = this.hydrate(this.store.load({}));

  readonly minCount = MIN_COUNT;
  readonly maxCount = MAX_COUNT;
  readonly nameOf = (s: ProblemsSheet) => s.name;

  constructor() {
    this.syncProblems();
  }

  themeOptions(): ToggleOption[] {
    return THEMES.map((theme) => ({ value: theme, label: this.i18n.t(`prob.theme.${theme}`) }));
  }
  gridRows(): number {
    return GRID_ROWS[this.state.count];
  }

  /* ---------- actions ---------- */
  setLevel(level: number): void {
    this.state.level = level as ProblemLevel;
    this.regenerate();
  }
  setThemes(selected: string[]): void {
    this.state.themes = THEMES.filter((theme) => selected.includes(theme));
    this.syncProblems();
  }
  setCount(count: number): void {
    this.state.count = count;
    this.syncProblems();
  }
  setName(name: string): void {
    this.state.name = name;
    this.persist();
  }
  regenerate(): void {
    this.state.problems = [];
    this.syncProblems();
  }
  save(): void {
    this.store.remember(this.state, this.nameOf);
  }
  open(entry: ProblemsSheet): void {
    this.state = this.hydrate(entry);
    this.syncProblems();
  }

  private syncProblems(): void {
    this.state.problems = fillProblems(this.state.problems, this.state.count, this.state.level, this.state.themes);
    this.persist();
  }
  private hydrate(raw: Partial<ProblemsSheet>): ProblemsSheet {
    return {
      name: this.i18n.t('prob.defaultTitle'),
      level: 1,
      count: MIN_COUNT,
      themes: [...THEMES],
      problems: [],
      ...raw,
    };
  }
  private persist(): void {
    this.store.save(this.state);
  }
}
