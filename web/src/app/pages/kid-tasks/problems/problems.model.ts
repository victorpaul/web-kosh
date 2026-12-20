import { fillDistinct, pick, rnd, shuffle } from '../kit/random';

/* "Word problems": compound problems where the whole and two of its three parts are known and the third part
   is asked ("46 vegetables: 14 tomatoes, 20 cucumbers and carrots. How many carrots?"). The child writes a short
   record and solves the problem two ways. The generator gives only a story key and numbers; the text is i18n. */

export const THEMES = ['everyday', 'minecraft'] as const;
export type Theme = (typeof THEMES)[number];

/* every story has its texts under `prob.s.<story>.*` */
export const STORIES = [
  'veg', 'flowers', 'fruit', 'pencils', 'birds', 'balloons', 'mushrooms', 'fish', 'sweets', 'trees',
  'mining', 'building', 'mobs', 'attack', 'forest', 'farm', 'necklace',
] as const;
export type StoryKey = (typeof STORIES)[number];

/* Things a story picks at random (three different ones per problem), named by `prob.thing.<key>`:
   'unit' things are counted with the story's `part` noun ("25 blocks of sand": the thing is "sand"),
   'self' things have their own "one|few|many" forms ("25 zombies"). */
export interface StoryThings {
  list: readonly string[];
  counted: 'unit' | 'self';
}
export interface StoryDef {
  theme: Theme;
  things?: StoryThings;
  /* who does it, named by `prob.actor.<key>`; one is picked per problem */
  actors?: readonly string[];
  /* picture beside the problem, a file in /img/kid-tasks/problems/ (Kenney Voxel Pack, CC0) */
  icon?: string;
}

const BLOCKS = [
  'sand', 'dirt', 'stone', 'gravel', 'clay', 'cobblestone', 'coal', 'iron', 'gold', 'copper',
  'lapis', 'redstone', 'obsidian', 'sandstone', 'granite', 'diorite', 'quartz', 'ice', 'snow', 'diamond',
] as const;
const BUILDING_BLOCKS = ['stone', 'cobblestone', 'brick', 'glass', 'wood', 'sandstone', 'granite', 'diorite', 'quartz', 'obsidian', 'clay', 'wool'] as const;
/* only hostile mobs: they are the enemies */
const MOBS = ['zombie', 'skeleton', 'creeper', 'spider', 'slime', 'witch', 'phantom', 'drowned', 'pillager'] as const;
const FOREST_ANIMALS = ['sheep', 'chicken', 'rabbit', 'wolf', 'fox', 'pig', 'cow', 'bee', 'parrot', 'panda'] as const;
const FARM_ANIMALS = ['chicken', 'goose', 'pig', 'cow', 'sheep', 'rabbit', 'horse', 'duck', 'llama'] as const;
const GEMS = ['diamondGem', 'emerald', 'amethyst', 'crystal', 'pearl', 'goldIngot', 'copperIngot'] as const;
const ACTORS = ['player', 'villager', 'trader'] as const;

const EVERYDAY: StoryDef = { theme: 'everyday' };
export const STORY_DEFS: Record<StoryKey, StoryDef> = {
  veg: EVERYDAY, flowers: EVERYDAY, fruit: EVERYDAY, pencils: EVERYDAY, birds: EVERYDAY,
  balloons: EVERYDAY, mushrooms: EVERYDAY, fish: EVERYDAY, sweets: EVERYDAY, trees: EVERYDAY,
  mining: { theme: 'minecraft', things: { list: BLOCKS, counted: 'unit' }, actors: ACTORS, icon: 'pick.png' },
  building: { theme: 'minecraft', things: { list: BUILDING_BLOCKS, counted: 'unit' }, actors: ACTORS, icon: 'hammer.png' },
  mobs: { theme: 'minecraft', things: { list: MOBS, counted: 'self' }, icon: 'bow.png' },
  attack: { theme: 'minecraft', things: { list: MOBS, counted: 'self' }, icon: 'sword.png' },
  forest: { theme: 'minecraft', things: { list: FOREST_ANIMALS, counted: 'self' }, icon: 'tree.svg' },
  farm: { theme: 'minecraft', things: { list: FARM_ANIMALS, counted: 'self' }, icon: 'wheat.png' },
  necklace: { theme: 'minecraft', things: { list: GEMS, counted: 'self' }, icon: 'gem.png' },
};

export type ProblemLevel = 1 | 2 | 3;

export interface WordProblem {
  story: StoryKey;
  total: number;
  /* the two known parts; the third one is what is asked */
  a: number;
  b: number;
  /* stories with picked things: the things of parts a, b and the asked one */
  things?: string[];
  actor?: string;
}
export interface ProblemsSheet {
  name: string;
  level: ProblemLevel;
  /* problems on the page */
  count: number;
  themes: Theme[];
  problems: WordProblem[];
}

export const MIN_COUNT = 2;
/* more rows leave too few squares to write two ways in */
export const MAX_COUNT = 3;

export const partC = ({ total, a, b }: Pick<WordProblem, 'total' | 'a' | 'b'>): number => total - a - b;

export interface ProblemStep {
  a: number;
  b: number;
  op: '+' | '-';
}
/* way I: total − a, then − b; way II: a + b, then total − that */
export function stepsOf(problem: Pick<WordProblem, 'total' | 'a' | 'b'>): ProblemStep[] {
  const { total, a, b } = problem;
  return [
    { a: total, b: a, op: '-' },
    { a: total - a, b, op: '-' },
    { a, b, op: '+' },
    { a: total, b: a + b, op: '-' },
  ];
}

const crossesTen = ({ a, b, op }: ProblemStep): boolean => (op === '+' ? (a % 10) + (b % 10) > 9 : a % 10 < b % 10);

interface LevelRule {
  totals: [number, number];
  minKnown: number;
  crossing: boolean;
}
/* 1: up to 50, no crossing a ten · 2: up to 100 with two-digit parts, no crossing · 3: up to 100, crossing */
const LEVELS: Record<ProblemLevel, LevelRule> = {
  1: { totals: [20, 50], minKnown: 3, crossing: false },
  2: { totals: [51, 99], minKnown: 10, crossing: false },
  3: { totals: [40, 99], minKnown: 10, crossing: true },
};
const MIN_ASKED = 3;

function fitsLevel(problem: Pick<WordProblem, 'total' | 'a' | 'b'>, rule: LevelRule): boolean {
  const c = partC(problem);
  if (c < MIN_ASKED || new Set([problem.a, problem.b, c]).size < 3) return false;
  return stepsOf(problem).some(crossesTen) === rule.crossing;
}

/* random numbers until they fit the level (every level has plenty, so this ends fast), then the story's picks */
export function makeProblem(level: ProblemLevel, story: StoryKey): WordProblem {
  return { story, ...makeNumbers(level), ...pickCast(STORY_DEFS[story]) };
}

function makeNumbers(level: ProblemLevel): Pick<WordProblem, 'total' | 'a' | 'b'> {
  const rule = LEVELS[level];
  for (;;) {
    const total = rnd(...rule.totals);
    const a = rnd(rule.minKnown, total - rule.minKnown - MIN_ASKED);
    const b = rnd(rule.minKnown, Math.max(rule.minKnown, total - a - MIN_ASKED));
    const numbers = { total, a, b };
    if (fitsLevel(numbers, rule)) return numbers;
  }
}

function pickCast({ things, actors }: StoryDef): Pick<WordProblem, 'things' | 'actor'> {
  return {
    ...(things && { things: shuffle(things.list).slice(0, 3) }),
    ...(actors && { actor: pick(actors) }),
  };
}

/* keeps the problems already there that fit the themes; tops up or trims them, each with a story not yet on the page */
export function fillProblems(problems: readonly WordProblem[], count: number, level: ProblemLevel, themes: readonly Theme[]): WordProblem[] {
  const fits = (story: StoryKey) => themes.includes(STORY_DEFS[story].theme);
  const stories = shuffle(STORIES.filter(fits));
  let next = 0;
  const make = () => makeProblem(level, stories[next++ % stories.length]);
  return fillDistinct(problems.filter((p) => fits(p.story)), count, make, (p) => p.story);
}
