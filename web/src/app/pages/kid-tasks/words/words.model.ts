import { Lang } from '../../../core/i18n/i18n.service';
import { shuffle } from '../kit/random';
import { VOCABULARY, VocabularyWord } from './vocabulary';

export const MIN_WORDS = 3;
export const MAX_WORDS = 10;
export const DEFAULT_WORDS = 5;
export const MIN_LENGTH = 2;
export const MAX_LENGTH = 12;
/* the last one means "this many or more" */
export const SYLLABLE_CHOICES = [1, 2, 3, 4];
const MOST_SYLLABLES = 4;

/* One page: the words in the order they are printed on the left, and the order of their pictures on the right
   (`right[k]` = index into `words`). Words are vocabulary keys, so a page survives a language switch. */
export interface WordsPage {
  words: string[];
  right: number[];
}

/* which words may be on a sheet; all the conditions apply together */
export interface WordFilter {
  /* numbers from SYLLABLE_CHOICES */
  syllables: readonly number[];
  /* first letters, lower case; none = any */
  letters: readonly string[];
  /* a syllable (or any letters in a row) the word must contain; empty = any */
  part: string;
  /* leaves out words with йо or ьо (льодяник), hard for a child who reads letter by letter */
  noSoftO: boolean;
  minLength: number;
  maxLength: number;
  sets: readonly string[];
}

type WordOf = (key: string) => string;

/* letters only, lower case: "м’яч" → "мяч", "ice cream" → "icecream" */
const lettersOf = (word: string): string => word.replace(/[^\p{L}]/gu, '').toLowerCase();

const isAbbreviation = (word: string): boolean => word.length > 1 && word === word.toUpperCase();

const wordsIn = (lang: Lang): VocabularyWord[] => (lang === 'uk' ? VOCABULARY : VOCABULARY.filter((entry) => entry.enSyllables));

export function syllableCount(entry: VocabularyWord, word: string, lang: Lang): number {
  if (lang === 'en') return entry.enSyllables ?? 0;
  /* НЛО is read letter by letter: ен-ел-о */
  if (isAbbreviation(word)) return word.length;
  return lettersOf(word).replace(/[^аеєиіїоуюя]/g, '').length;
}

/* vocabulary keys whose word (in the current language) meets the filter */
export function candidates(wordOf: WordOf, lang: Lang, filter: WordFilter): string[] {
  const part = lettersOf(filter.part);
  const letters = lettersOfThisLanguage(filter.letters, wordOf, lang);
  return wordsIn(lang).filter((entry) => {
    const word = lettersOf(wordOf(entry.key));
    return (
      filter.sets.includes(entry.set) &&
      word.length >= filter.minLength &&
      word.length <= filter.maxLength &&
      filter.syllables.includes(Math.min(syllableCount(entry, wordOf(entry.key), lang), MOST_SYLLABLES)) &&
      (!letters.length || letters.includes(word[0])) &&
      word.includes(part) &&
      !(filter.noSoftO && /[йь]о/.test(word))
    );
  }).map((entry) => entry.key);
}

/* after a language switch the chosen letters belong to the other alphabet and no longer count */
function lettersOfThisLanguage(letters: readonly string[], wordOf: WordOf, lang: Lang): string[] {
  const known = new Set(wordsIn(lang).map((entry) => lettersOf(wordOf(entry.key))[0]));
  return letters.filter((letter) => known.has(letter));
}

/* the first letters there are to choose from under the other conditions, with how many words each has */
export function firstLetters(wordOf: WordOf, lang: Lang, filter: WordFilter): { letter: string; count: number }[] {
  const counts = new Map(lettersOfThisLanguage(filter.letters, wordOf, lang).map((letter) => [letter, 0]));
  for (const key of candidates(wordOf, lang, { ...filter, letters: [] })) {
    const letter = lettersOf(wordOf(key))[0];
    counts.set(letter, (counts.get(letter) ?? 0) + 1);
  }
  return Array.from(counts, ([letter, count]) => ({ letter, count })).sort((a, b) => a.letter.localeCompare(b.letter, lang));
}

/* a shuffle that moves every picture off its word's row when it can, so no line goes straight across */
function derangement(n: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  if (n < 2) return order;
  for (let attempt = 0; attempt < 50; attempt++) {
    const s = shuffle(order);
    if (s.every((v, i) => v !== i)) return s;
  }
  return order.slice(1).concat(0);
}

const LOOKS = new Map(VOCABULARY.map((entry) => [entry.key, entry.like ?? entry.key]));
/* words with the same look have pictures a child could mix up */
const lookOf = (key: string): string => LOOKS.get(key) ?? key;

/* how many of these words can share a sheet */
export const differentLooks = (keys: readonly string[]): number => new Set(keys.map(lookOf)).size;

const oneOfEachLook = (keys: readonly string[]): string[] =>
  keys.filter((key, i) => keys.findIndex((other) => lookOf(other) === lookOf(key)) === i);

/* words from the other sheets (`used`) come back only when the pool has no new ones left */
export function makePage(pool: readonly string[], count: number, used: readonly string[]): WordsPage {
  const fresh = shuffle(pool.filter((key) => !used.includes(key)));
  const repeated = shuffle(pool.filter((key) => used.includes(key)));
  const words = shuffle(oneOfEachLook([...fresh, ...repeated]).slice(0, count));
  return { words, right: derangement(words.length) };
}
