import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { I18nParams, I18nService } from '../../../../core/i18n/i18n.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import { pluralForm } from '../../../../core/i18n/plural';
import { STORY_DEFS, StoryThings, WordProblem } from '../problems.model';

/* One row of the problems table: the problem text, its type, and the solution cell — room for the short record
   (written out in the example row) and labelled squares for the two ways of solving. */
@Component({
  selector: 'app-problem-row',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './problem-row.component.html',
  styleUrl: './problem-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProblemRowComponent {
  private readonly i18n = inject(I18nService);

  readonly problem = input.required<WordProblem>();
  /* the example row shows its short record written out */
  readonly example = input(false);
  /* height of each way's squares, in squares */
  readonly gridRows = input.required<number>();

  text(): string {
    return this.i18n.t(this.key('text'), this.things() ? this.thingParams() : this.everydayParams());
  }
  /* e.g. "Помідорів", in the short record */
  label(part: 'a' | 'b' | 'c'): string {
    const thing = this.problem().things?.[PARTS.indexOf(part)];
    return thing ? capitalize(this.manyForm(thing)) : this.i18n.t(this.key(`label.${part}`));
  }
  icon(): string | undefined {
    return STORY_DEFS[this.problem().story].icon;
  }
  unit(): string {
    return this.i18n.t(this.key('unit'));
  }

  private everydayParams(): I18nParams {
    const { total, a, b } = this.problem();
    return { total: this.counted(total, this.key('total')), a: this.counted(a, this.key('a')), b: this.counted(b, this.key('b')) };
  }
  /* {a} {b}: "25 blocks of sand"; {c}: the asked thing as in "the rest are zombies", {cMany}: as in "how many zombies" */
  private thingParams(): I18nParams {
    const { total, a, b, things = [], actor = '' } = this.problem();
    const actorName = this.i18n.t(`prob.actor.${actor}`);
    return {
      total: this.counted(total, this.key('total')),
      a: this.part(a, things[0]),
      b: this.part(b, things[1]),
      c: this.fewForm(things[2]),
      cMany: this.manyForm(things[2]),
      actor: actorName,
      Actor: capitalize(actorName),
    };
  }
  private part(n: number, thing: string): string {
    if (this.things()?.counted === 'unit') return `${this.counted(n, this.key('part'))} ${this.thingName(thing)}`;
    return `${n} ${pluralForm(n, this.thingName(thing), this.i18n.lang())}`;
  }
  private fewForm(thing: string): string {
    return pluralForm(2, this.thingName(thing), this.i18n.lang());
  }
  private manyForm(thing: string): string {
    return pluralForm(5, this.thingName(thing), this.i18n.lang());
  }
  private thingName(thing: string): string {
    return this.i18n.t(`prob.thing.${thing}`);
  }
  private things(): StoryThings | undefined {
    return STORY_DEFS[this.problem().story].things;
  }
  private counted(n: number, formsKey: string): string {
    return `${n} ${pluralForm(n, this.i18n.t(formsKey), this.i18n.lang())}`;
  }
  private key(field: string): string {
    return `prob.s.${this.problem().story}.${field}`;
  }
}

const PARTS = ['a', 'b', 'c'] as const;
const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
