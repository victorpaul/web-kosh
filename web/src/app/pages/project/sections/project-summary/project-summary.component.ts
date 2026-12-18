import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Project, ProjectPlatform } from '../../../../core/models/project.model';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { LocalizePipe } from '../../../../core/i18n/localize.pipe';

const PLATFORM_ICONS: Record<ProjectPlatform, string> = {
  garmin: 'fas fa-clock',
  android: 'fab fa-android',
  ios: 'fab fa-apple',
  web: 'fas fa-globe',
  mac: 'fab fa-apple',
  windows: 'fab fa-windows',
  telegram: 'fab fa-telegram',
  'raspberry-pi': 'fab fa-raspberry-pi',
};

/* The side column of a project page: icon, name, one-line pitch, status, platforms, links and facts. */
@Component({
  selector: 'app-project-summary',
  standalone: true,
  imports: [TranslatePipe, LocalizePipe],
  template: `
    @let p = project();
    <img class="icon" [src]="p.icon" [alt]="p.name" />
    <h1>{{ p.name }}</h1>
    <p class="tagline">{{ p.tagline | localize }}</p>

    <span [class]="'status status-' + p.status">{{ 'project.status.' + p.status | t }}</span>

    <ul class="platforms" [attr.aria-label]="'project.platforms' | t">
      @for (platform of p.platforms; track platform) {
        <li><i [class]="iconOf(platform)" aria-hidden="true"></i>{{ 'project.platform.' + platform | t }}</li>
      }
    </ul>

    @if (p.links?.length) {
      <div class="links">
        @for (link of p.links; track link.url) {
          <a class="link" [href]="link.url" target="_blank" rel="noopener">
            {{ link.label | localize }} <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>
          </a>
        }
      </div>
    }

    @if (p.facts?.length) {
      <dl class="facts">
        @for (fact of p.facts; track $index) {
          <div>
            <dt>{{ fact.label | localize }}</dt>
            <dd>{{ fact.value | localize }}</dd>
          </div>
        }
      </dl>
    }
  `,
  styleUrl: './project-summary.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSummaryComponent {
  readonly project = input.required<Project>();

  iconOf(platform: ProjectPlatform): string {
    return PLATFORM_ICONS[platform];
  }
}
