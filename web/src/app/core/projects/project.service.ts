import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Project, ProjectsData } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);

  /* emits undefined when no visible project has this id */
  getProject(id: string): Observable<Project | undefined> {
    return this.http
      .get<ProjectsData>('/data/projects.json')
      .pipe(map((data) => data.projects.find((project) => project.id === id && !project.hidden)));
  }
}
