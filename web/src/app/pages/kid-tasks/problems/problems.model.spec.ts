import { EN } from '../../../core/i18n/strings/en';
import { UK } from '../../../core/i18n/strings/uk';
import { MAX_COUNT, MIN_COUNT, ProblemLevel, STORIES, STORY_DEFS, THEMES, Theme, WordProblem, fillProblems, makeProblem, partC, stepsOf } from './problems.model';

const LEVELS: ProblemLevel[] = [1, 2, 3];

const regroups = (step: { a: number; b: number; op: '+' | '-' }): boolean =>
  step.op === '+' ? (step.a % 10) + (step.b % 10) > 9 : step.a % 10 < step.b % 10;

function everyProblem(run: (problem: WordProblem, level: ProblemLevel) => void): void {
  for (const level of LEVELS) {
    for (let i = 0; i < 2000; i++) run(makeProblem(level, STORIES[i % STORIES.length]), level);
  }
}

describe('makeProblem', () => {
  it('has three different parts, each at least 3, adding up to the total', () => {
    everyProblem((problem) => {
      const c = partC(problem);
      expect(Math.min(problem.a, problem.b, c)).toBeGreaterThanOrEqual(3);
      expect(new Set([problem.a, problem.b, c]).size).toBe(3);
      expect(problem.a + problem.b + c).toBe(problem.total);
    });
  });

  it('keeps the total inside the level range', () => {
    everyProblem((problem, level) => {
      const [low, high] = { 1: [20, 50], 2: [51, 99], 3: [40, 99] }[level];
      expect(problem.total).toBeGreaterThanOrEqual(low);
      expect(problem.total).toBeLessThanOrEqual(high);
    });
  });

  it('uses two-digit known parts from level 2', () => {
    everyProblem((problem, level) => {
      if (level === 1) return;
      expect(problem.a).toBeGreaterThanOrEqual(10);
      expect(problem.b).toBeGreaterThanOrEqual(10);
    });
  });

  it('never crosses a ten on levels 1 and 2, and always does on level 3', () => {
    everyProblem((problem, level) => {
      const crosses = stepsOf(problem).some(regroups);
      expect(crosses).toBe(level === 3);
    });
  });

  it('gives the same answer both ways', () => {
    everyProblem((problem) => {
      const [first, second, third, fourth] = stepsOf(problem);
      expect(first.a - first.b - second.b).toBe(partC(problem));
      expect(third.a + third.b).toBe(fourth.b);
      expect(fourth.a - fourth.b).toBe(partC(problem));
    });
  });
});

describe('fillProblems', () => {
  it('fills a page with different stories', () => {
    for (const level of LEVELS) {
      for (let count = MIN_COUNT; count <= MAX_COUNT; count++) {
        for (let i = 0; i < 200; i++) {
          const problems = fillProblems([], count, level, [...THEMES]);
          expect(problems.length).toBe(count);
          expect(new Set(problems.map((p) => p.story)).size).toBe(count);
        }
      }
    }
  });

  it('keeps the problems already there', () => {
    const first = fillProblems([], MIN_COUNT, 2, [...THEMES]);
    const more = fillProblems(first, MAX_COUNT, 2, [...THEMES]);
    expect(more.slice(0, MIN_COUNT)).toEqual(first);
    expect(fillProblems(more, MIN_COUNT, 2, [...THEMES])).toEqual(first);
  });

  it('uses only stories of the chosen themes, dropping the others', () => {
    for (const theme of THEMES) {
      for (let i = 0; i < 200; i++) {
        const mixed = fillProblems([], MAX_COUNT, 1, [...THEMES]);
        const problems = fillProblems(mixed, MAX_COUNT, 1, [theme]);
        expect(problems.length).toBe(MAX_COUNT);
        expect(problems.every((p) => STORY_DEFS[p.story].theme === theme)).toBeTrue();
      }
    }
  });
});

describe('stories with picked things', () => {
  it('pick three different things and an actor from the story lists', () => {
    for (const story of STORIES) {
      const def = STORY_DEFS[story];
      for (let i = 0; i < 300; i++) {
        const problem = makeProblem(1, story);
        if (!def.things) {
          expect(problem.things).toBeUndefined();
          continue;
        }
        expect(problem.things!.length).toBe(3);
        expect(new Set(problem.things).size).toBe(3);
        for (const thing of problem.things!) expect(def.things.list).toContain(thing);
        if (def.actors) expect(def.actors).toContain(problem.actor!);
        else expect(problem.actor).toBeUndefined();
      }
    }
  });

  it('enemies are only hostile mobs', () => {
    const hostile = ['zombie', 'skeleton', 'creeper', 'spider', 'slime', 'witch', 'phantom', 'drowned', 'pillager'];
    expect([...STORY_DEFS.attack.things!.list].sort()).toEqual([...hostile].sort());
  });

  it('no thing is counted both with a unit and by itself (their texts have different shapes)', () => {
    const counted = (kind: 'unit' | 'self') =>
      new Set(STORIES.flatMap((s) => (STORY_DEFS[s].things?.counted === kind ? STORY_DEFS[s].things!.list : [])));
    const self = counted('self');
    for (const thing of counted('unit')) expect(self.has(thing)).withContext(thing).toBeFalse();
  });

  it('every Minecraft story has its picture', () => {
    for (const story of STORIES) {
      if (STORY_DEFS[story].theme === 'minecraft') expect(STORY_DEFS[story].icon).withContext(story).toBeTruthy();
    }
  });

  it('the mining story picks from 20 blocks', () => {
    expect(STORY_DEFS.mining.things!.list.length).toBe(20);
  });
});

describe('story texts', () => {
  const required = (story: (typeof STORIES)[number]): string[] => {
    const def = STORY_DEFS[story];
    const fields = def.things
      ? ['text', 'total', 'unit', ...(def.things.counted === 'unit' ? ['part'] : [])]
      : ['text', 'total', 'a', 'b', 'label.a', 'label.b', 'label.c', 'unit'];
    const keys = fields.map((field) => `prob.s.${story}.${field}`);
    for (const thing of def.things?.list ?? []) keys.push(`prob.thing.${thing}`);
    for (const actor of def.actors ?? []) keys.push(`prob.actor.${actor}`);
    return keys;
  };

  it('exist in Ukrainian and English', () => {
    for (const story of STORIES) {
      for (const key of required(story)) {
        expect(UK[key]).withContext(`uk ${key}`).toBeDefined();
        expect(EN[key]).withContext(`en ${key}`).toBeDefined();
      }
    }
  });

  it('every theme has enough stories for a full page', () => {
    for (const theme of THEMES as readonly Theme[]) {
      expect(STORIES.filter((s) => STORY_DEFS[s].theme === theme).length).toBeGreaterThanOrEqual(MAX_COUNT);
    }
  });
});
