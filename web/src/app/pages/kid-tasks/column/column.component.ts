import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '../../../core/i18n/translate.pipe';
import { I18nService } from '../../../core/i18n/i18n.service';
import { WorksheetLayoutComponent } from '../components/worksheet-layout/worksheet-layout.component';
import { SavedListComponent } from '../components/saved-list/saved-list.component';
import { TaskRowComponent } from '../components/task-row/task-row.component';
import { PageSheetComponent } from '../components/page-sheet/page-sheet.component';
import { NumberStepperComponent } from '../components/number-stepper/number-stepper.component';
import { RailGroupComponent } from '../components/rail-group/rail-group.component';
import { CheckOptionComponent } from '../components/check-option/check-option.component';
import { SheetActionsComponent } from '../components/sheet-actions/sheet-actions.component';
import { WorksheetStore } from '../kit/worksheet-store';
import { ColumnTaskComponent } from '../components/column-task/column-task.component';
import { ColumnOp, ColumnTask } from '../components/column-task/column-task.layout';
import { ColumnSheet, DEFAULT_COUNT, MAX_COUNT, OPS, defaultOps, fillTasks } from './column.model';
import { CardGrid, answerCells, cardGrid } from './card-layout';
import { dealAnimals } from './card-animals';
import { CELL_MM, GRID_COLS, GRID_ROWS, PageGrid, pageGrid } from './column-layout';

const KEY = 'worksheet-press-column-v1';

/* "Column math": one page per operation, the tasks written digit by digit on squared paper */
@Component({
  selector: 'app-column',
  standalone: true,
  imports: [TranslatePipe, WorksheetLayoutComponent, SavedListComponent, TaskRowComponent, PageSheetComponent, NumberStepperComponent, RailGroupComponent, CheckOptionComponent, SheetActionsComponent, ColumnTaskComponent],
  templateUrl: './column.component.html',
  styleUrl: './column.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColumnComponent {
  private readonly i18n = inject(I18nService);

  readonly store = new WorksheetStore<ColumnSheet>(KEY);
  state: ColumnSheet = this.hydrate(this.store.load({}), true);

  readonly ops = OPS;
  readonly maxCount = MAX_COUNT;
  readonly cellMm = CELL_MM;
  readonly gridCols = GRID_COLS;
  readonly gridRows = GRID_ROWS;
  readonly nameOf = (s: ColumnSheet) => s.name;

  constructor() {
    this.syncPages();
  }

  /* ---------- view helpers ---------- */
  activeOps(): ColumnOp[] {
    return OPS.filter((op) => this.state.ops[op].on);
  }
  tasksOf(op: ColumnOp): ColumnTask[] {
    return this.state.pages[op]?.tasks ?? [];
  }
  grid(op: ColumnOp): PageGrid {
    return pageGrid(op, this.state.ops[op].level, this.state.twoDigits, this.state.count);
  }
  cardGrid(op: ColumnOp): CardGrid {
    return cardGrid(op, this.state.ops[op].level, this.state.twoDigits, this.state.count);
  }
  answerCells(op: ColumnOp, task: ColumnTask): number {
    return answerCells(op, this.state.ops[op].level, this.state.twoDigits, task);
  }
  /* level 1 never carries */
  carries(op: ColumnOp): boolean {
    return this.state.ops[op].level > 1;
  }
  animalOf(op: ColumnOp, index: number): string {
    return this.state.pages[op]?.animals?.[index] ?? '';
  }
  aboutKey(op: ColumnOp): string {
    return (this.state.twoDigits ? 'col.about2.' : 'col.about.') + op;
  }
  howKey(op: ColumnOp): string {
    const levelKey = `col.how.${op}.${this.state.ops[op].level}`;
    return this.i18n.has(levelKey) ? levelKey : `col.how.${op}`;
  }
  /* operations whose page got fewer tasks than asked: it is full, or the level has no more different ones */
  cappedOps(): { op: ColumnOp; n: number }[] {
    return this.activeOps()
      .map((op) => ({ op, n: this.tasksOf(op).length }))
      .filter(({ n }) => n < this.state.count);
  }

  /* ---------- actions ---------- */
  toggleOp(op: ColumnOp): void {
    this.state.ops[op].on = !this.state.ops[op].on;
    this.syncPages();
  }
  setLevel(op: ColumnOp, level: number): void {
    this.state.ops[op] = { on: true, level };
    delete this.state.pages[op];
    this.syncPages();
  }
  setCount(count: number): void {
    this.state.count = count;
    this.syncPages();
  }
  setOption(key: 'cards' | 'animals' | 'twoDigits', on: boolean): void {
    this.state[key] = on;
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
  open(entry: ColumnSheet): void {
    this.state = this.hydrate(entry, false);
    this.syncPages();
  }

  /* keeps each page's tasks while its level and number size stay the same; tops up or trims them to the count */
  private syncPages(): void {
    for (const op of this.activeOps()) {
      const { level } = this.state.ops[op];
      const { twoDigits } = this.state;
      const page = this.state.pages[op];
      const kept = page?.level === level && !!page.twoDigits === twoDigits ? page.tasks : [];
      const count = Math.min(this.state.count, (this.state.cards ? this.cardGrid(op) : this.grid(op)).capacity);
      const tasks = fillTasks(op, level, twoDigits, kept, count);
      const animals = dealAnimals(kept.length ? (page?.animals ?? []) : [], tasks.length);
      this.state.pages[op] = { level, twoDigits, tasks, animals };
    }
    this.persist();
  }
  /* `friendly`: the look for a state that doesn't say. Sheets saved before the cards existed stay as they were.
     Per-operation settings merge one level deep so a new operation shows up in old saved state */
  private hydrate(raw: Partial<ColumnSheet>, friendly: boolean): ColumnSheet {
    return {
      name: this.i18n.t('col.defaultTitle'),
      count: DEFAULT_COUNT,
      cards: friendly,
      animals: true,
      twoDigits: friendly,
      done: true,
      pages: {},
      ...raw,
      ops: { ...defaultOps(), ...(raw.ops || {}) },
    };
  }
  private persist(): void {
    this.store.save(this.state);
  }
}
