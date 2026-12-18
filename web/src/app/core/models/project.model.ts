import { LocalizedText } from '../i18n/i18n.service';

/* One of my own applications, shown on its own page (`/apps/<id>`). Data: `public/data/projects.json`. */

export type ProjectStatus = 'released' | 'in-development' | 'closed-testing' | 'android-closed-testing';

/* where it runs; each has an icon and a translated label (`project.platform.<platform>`) */
export type ProjectPlatform = 'garmin' | 'android' | 'ios' | 'web' | 'mac' | 'windows' | 'telegram' | 'raspberry-pi';

export interface ProjectLink {
  url: string;
  label: LocalizedText;
}

/* a short number-like fact shown in the side column, e.g. "Downloads: 100K+" */
export interface ProjectFact {
  label: LocalizedText;
  value: LocalizedText;
}

/* a block of the page: a heading, then paragraphs and/or a bullet list */
export interface ProjectSection {
  title: LocalizedText;
  paragraphs?: LocalizedText[];
  points?: LocalizedText[];
}

export interface Project {
  id: string;
  /* kept in the data, but its page does not open */
  hidden?: boolean;
  name: string;
  icon: string;
  tagline: LocalizedText;
  status: ProjectStatus;
  platforms: ProjectPlatform[];
  links?: ProjectLink[];
  facts?: ProjectFact[];
  sections: ProjectSection[];
  images?: string[];
}

export interface ProjectsData {
  projects: Project[];
}
