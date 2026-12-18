import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ProjectService } from '../../core/projects/project.service';
import { Project } from '../../core/models/project.model';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ImageGalleryComponent } from '../../shared/components/image-gallery/image-gallery.component';
import { ProjectSummaryComponent } from './sections/project-summary/project-summary.component';
import { ProjectSectionComponent } from './sections/project-section/project-section.component';

type ProjectState = { status: 'loading' } | { status: 'ready'; project: Project } | { status: 'missing' };

/* One page for every app of mine (`/apps/:id`): the project's data from `projects.json`, summary on the left,
   its sections and screenshots on the right. */
@Component({
  selector: 'app-project',
  standalone: true,
  imports: [TranslatePipe, ImageGalleryComponent, ProjectSummaryComponent, ProjectSectionComponent],
  templateUrl: './project.component.html',
  styleUrl: './project.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectComponent {
  private readonly projectService = inject(ProjectService);

  /* the same component instance is reused when moving between two project tabs, so follow the param */
  readonly state = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => params.get('id') ?? ''),
      switchMap((id) =>
        this.projectService.getProject(id).pipe(
          map((project): ProjectState => (project ? { status: 'ready', project } : { status: 'missing' })),
          catchError(() => of<ProjectState>({ status: 'missing' })),
          startWith<ProjectState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as ProjectState },
  );
}
