import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ProjectSection } from '../../../../core/models/project.model';
import { LocalizePipe } from '../../../../core/i18n/localize.pipe';

/* One block of a project page: heading, then its paragraphs and/or bullet list. */
@Component({
  selector: 'app-project-section',
  standalone: true,
  imports: [LocalizePipe],
  template: `
    <h2>{{ section().title | localize }}</h2>
    @for (paragraph of section().paragraphs; track $index) {
      <p>{{ paragraph | localize }}</p>
    }
    @if (section().points?.length) {
      <ul>
        @for (point of section().points; track $index) {
          <li>{{ point | localize }}</li>
        }
      </ul>
    }
  `,
  styles: `
    :host { display: block; }
    h2 { margin-bottom: 0.75rem; font-size: 1.3rem; }
    p { margin-bottom: 0.75rem; }
    ul { padding-left: 1.3rem; }
    li { margin-bottom: 0.3rem; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSectionComponent {
  readonly section = input.required<ProjectSection>();
}
