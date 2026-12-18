/* Who jumps along the ruler, and what they are after. Names are i18n keys: `ruler.hero.<key>`. */
export type HeroKey = 'frog' | 'bunny' | 'dino';

export interface Hero {
  emoji: string;
  treat: string;
  /* drawn in profile, looking left: mirrored when it has to jump right */
  looksLeft: boolean;
}

export const HEROES: Record<HeroKey, Hero> = {
  frog: { emoji: '🐸', treat: '🪰', looksLeft: false },
  bunny: { emoji: '🐰', treat: '🥕', looksLeft: false },
  dino: { emoji: '🦖', treat: '🐔', looksLeft: true },
};
export const HERO_KEYS = Object.keys(HEROES) as HeroKey[];
