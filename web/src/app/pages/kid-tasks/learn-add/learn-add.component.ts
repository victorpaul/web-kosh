import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
import { WorksheetLayoutComponent } from '../components/worksheet-layout/worksheet-layout.component';
import { SavedListComponent } from '../components/saved-list/saved-list.component';
import { PageSheetComponent } from '../components/page-sheet/page-sheet.component';
import { LevelPickerComponent } from '../components/level-picker/level-picker.component';
import { RailGroupComponent } from '../components/rail-group/rail-group.component';
import { CheckOptionComponent } from '../components/check-option/check-option.component';
import { SheetActionsComponent } from '../components/sheet-actions/sheet-actions.component';
import { ColumnTask } from '../components/column-task/column-task.layout';
import { WorksheetStore } from '../kit/worksheet-store';
import { StepStripComponent } from './step-strip/step-strip.component';
import { LearnAddSheet, cellMmFor, fillPractice, makeLearnTask, practiceCount } from './learn-add.model';

const KEY = 'worksheet-press-learn-add-v1';

type HelpKey = 'example' | 'pictures';

/* "Learn column adding": a gentle first step into column sums — no carrying, no words. A worked example as
   step cards next to the same cards left empty for the child; the example and the sticks and dots can be taken away. */
@Component({
  selector: 'app-learn-add',
  standalone: true,
  imports: [
    WorksheetLayoutComponent, SavedListComponent, PageSheetComponent, LevelPickerComponent, RailGroupComponent, CheckOptionComponent,
    SheetActionsComponent, StepStripComponent,
  ],
  templateUrl: './learn-add.component.html',
  styleUrl: './learn-add.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LearnAddComponent {
  private readonly i18n = inject(I18nService);

  readonly store = new WorksheetStore<LearnAddSheet>(KEY);
  state: LearnAddSheet = this.hydrate(this.store.load({}));

  readonly nameOf = (s: LearnAddSheet) => s.name;

  constructor() {
    this.syncTasks();
  }

  /* ---------- view helpers ---------- */
  cellMm(): number {
    return cellMmFor(this.state.level);
  }
  strips(): { task: ColumnTask; filled: boolean }[] {
    const practice = this.state.tasks.map((task) => ({ task, filled: false }));
    const example = this.state.example && this.state.exampleTask;
    return example ? [{ task: example, filled: true }, ...practice] : practice;
  }

  /* ---------- actions ---------- */
  setLevel(level: number): void {
    this.state.level = level;
    this.syncTasks();
  }
  setHelp(key: HelpKey, on: boolean): void {
    this.state[key] = on;
    this.syncTasks();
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
    this.state.tasks = [];
    this.state.exampleTask = null;
    this.syncTasks();
  }
  save(): void {
    this.store.remember(this.state, this.nameOf);
  }
  open(entry: LearnAddSheet): void {
    this.state = this.hydrate(entry);
    this.syncTasks();
  }

  /* keeps the sums while the level stays the same; one practice sum next to the example, two without it */
  private syncTasks(): void {
    const s = this.state;
    if (s.tasksLevel !== s.level) {
      s.tasks = [];
      s.exampleTask = null;
      s.tasksLevel = s.level;
    }
    s.exampleTask ??= makeLearnTask(s.level);
    s.tasks = fillPractice(s.level, s.exampleTask, s.tasks, practiceCount(s.example));
    this.persist();
  }
  private hydrate(raw: Partial<LearnAddSheet>): LearnAddSheet {
    return {
      name: this.i18n.t('learn.defaultTitle'),
      level: 1,
      example: true,
      pictures: true,
      done: true,
      tasksLevel: 0,
      exampleTask: null,
      tasks: [],
      ...raw,
    };
  }
  private persist(): void {
    this.store.save(this.state);
  }
}
