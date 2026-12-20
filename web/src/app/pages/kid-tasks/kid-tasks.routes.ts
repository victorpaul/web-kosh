import { Routes } from '@angular/router';

/* Kid tasks (worksheets): lazy-loaded, so the main site does not pay for them. */
export const KID_TASKS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./home/kid-tasks-home.component').then((m) => m.KidTasksHomeComponent) },
  { path: 'writing', loadComponent: () => import('./writing/writing.component').then((m) => m.WritingComponent) },
  { path: 'math', loadComponent: () => import('./math/math.component').then((m) => m.MathComponent) },
  { path: 'number-line', loadComponent: () => import('./number-line/number-line.component').then((m) => m.NumberLineComponent) },
  { path: 'learn-add', loadComponent: () => import('./learn-add/learn-add.component').then((m) => m.LearnAddComponent) },
  { path: 'problems', loadComponent: () => import('./problems/problems.component').then((m) => m.ProblemsComponent) },
  { path: 'column', loadComponent: () => import('./column/column.component').then((m) => m.ColumnComponent) },
  { path: 'colors', loadComponent: () => import('./colors/colors.component').then((m) => m.ColorsComponent) },
  { path: 'words', loadComponent: () => import('./words/words.component').then((m) => m.WordsComponent) },
  { path: 'paths', loadComponent: () => import('./paths/paths.component').then((m) => m.PathsComponent) },
  { path: 'papers', loadComponent: () => import('./papers/papers.component').then((m) => m.PapersComponent) },
];
