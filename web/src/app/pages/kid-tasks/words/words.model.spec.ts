import { EN } from '../../../core/i18n/strings/en';
import { UK } from '../../../core/i18n/strings/uk';
import { VOCABULARY, VOCABULARY_SETS } from './vocabulary';
import { WordFilter, candidates, differentLooks, firstLetters, makePage, syllableCount } from './words.model';

const ANY: WordFilter = { syllables: [1, 2, 3, 4], letters: [], part: '', noSoftO: false, minLength: 1, maxLength: 20, sets: VOCABULARY_SETS };
const uk = (filter: Partial<WordFilter>): string[] => candidates((key) => UK[`v.${key}`], 'uk', { ...ANY, ...filter }).map((key) => UK[`v.${key}`]);
const en = (filter: Partial<WordFilter>): string[] => candidates((key) => EN[`v.${key}`], 'en', { ...ANY, ...filter }).map((key) => EN[`v.${key}`]);

describe('VOCABULARY', () => {
  it('has a different key and word everywhere, in both languages', () => {
    const different = (values: string[]) => expect(values.filter((v, i) => !v || values.indexOf(v) !== i)).toEqual([]);
    different(VOCABULARY.map((v) => v.key));
    different(VOCABULARY.map((v) => UK[`v.${v.key}`]?.toLowerCase()));
    different(VOCABULARY.filter((v) => v.enSyllables).map((v) => EN[`v.${v.key}`]?.toLowerCase()));
    expect(VOCABULARY.filter((v) => !v.enSyllables && EN[`v.${v.key}`])).toEqual([]);
  });

  it('ties look-alikes to a word that is not tied itself, and two words for one picture always', () => {
    const find = (key: string) => VOCABULARY.find((v) => v.key === key);
    expect(VOCABULARY.filter((v) => v.like && (!find(v.like) || find(v.like)!.like))).toEqual([]);
    for (const v of VOCABULARY) {
      const samePicture = VOCABULARY.filter((other) => other.pic === v.pic);
      expect(new Set(samePicture.map((other) => other.like ?? other.key)).size).withContext(v.key).toBe(1);
    }
  });

  it('has Ukrainian words for every letter a word can start with', () => {
    const letters = new Set(VOCABULARY.map((v) => UK[`v.${v.key}`][0].toLowerCase()));
    expect([...'абвгґдеєжзіїйклмнопрстуфхцчшщюя'].filter((letter) => !letters.has(letter))).toEqual([]);
  });

  it('has a name and at least five words for every set', () => {
    for (const set of VOCABULARY_SETS) {
      expect(UK[`m.set.${set}`] && EN[`m.set.${set}`]).withContext(set).toBeTruthy();
      expect(VOCABULARY.filter((v) => v.set === set).length).withContext(set).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('syllableCount', () => {
  const count = (key: string, lang: 'uk' | 'en') => syllableCount(VOCABULARY.find((v) => v.key === key)!, (lang === 'uk' ? UK : EN)[`v.${key}`], lang);

  it('counts the vowels of a Ukrainian word', () => {
    expect(['cat', 'ball', 'hedgehog', 'yoyo', 'car', 'bicycle'].map((key) => count(key, 'uk'))).toEqual([1, 1, 2, 2, 3, 4]);
  });

  it('counts an abbreviation by its letters', () => {
    expect(count('ufo', 'uk')).toBe(3);
  });

  it('takes the English number from the vocabulary', () => {
    expect(count('cake', 'en')).toBe(1);
    expect(count('caterpillar', 'en')).toBe(4);
  });
});

describe('candidates', () => {
  it('keeps only words with a chosen number of syllables, 4 meaning four or more', () => {
    expect(uk({ syllables: [1] })).toContain('кіт');
    expect(uk({ syllables: [1] })).not.toContain('риба');
    expect(uk({ syllables: [4] })).toContain('велосипед');
    expect([1, 2, 3, 4].reduce((sum, n) => sum + uk({ syllables: [n] }).length, 0)).toBe(VOCABULARY.length);
  });

  it('keeps only words starting with a chosen letter', () => {
    expect(uk({ letters: ['ї'] })).toEqual(['їжак']);
    expect(uk({ letters: ['м', 'к'] }).every((word) => /^[мк]/.test(word))).toBeTrue();
  });

  it('ignores letters of the other alphabet, so a language switch does not empty the sheet', () => {
    expect(en({ letters: ['ї'] }).length).toBe(VOCABULARY.filter((v) => v.enSyllables).length);
  });

  it('finds a syllable anywhere in the word, whatever the case, spaces and apostrophe', () => {
    expect(uk({ part: ' МА ' })).toContain('машина');
    expect(uk({ part: 'ма' }).every((word) => word.includes('ма'))).toBeTrue();
    expect(uk({ part: "м'я" })).toEqual(jasmine.arrayWithExactContents(['м’яч', 'м’ясо', 'хом’як']));
  });

  it('leaves out words with йо or ьо when asked to', () => {
    expect(uk({})).toEqual(jasmine.arrayContaining(['льодяник', 'йо-йо']));
    const left = uk({ noSoftO: true });
    expect(left.filter((word) => /йо|ьо/.test(word.replace('-', '')))).toEqual([]);
    expect(left).toEqual(jasmine.arrayContaining(['ложка', 'олень', 'чайник']));
  });

  it('joins all the conditions', () => {
    for (const word of uk({ syllables: [2], letters: ['к'], maxLength: 5, sets: ['animals', 'farm'] })) expect(word).toMatch(/^к.{1,4}$/);
  });
});

describe('firstLetters', () => {
  it('lists the letters in alphabet order with the number of words, ignoring the letters already chosen', () => {
    const letters = firstLetters((key) => UK[`v.${key}`], 'uk', { ...ANY, letters: ['м'] });
    const order = letters.map((l) => l.letter).join('');
    expect(order).toBe([...'абвгґдеєжзиіїйклмнопрстуфхцчшщьюя'].filter((l) => order.includes(l)).join(''));
    expect(letters.reduce((sum, l) => sum + l.count, 0)).toBe(VOCABULARY.length);
  });
});

describe('makePage', () => {
  it('never puts similar pictures on one sheet, and still fills it', () => {
    const pool = ['car', 'taxi', 'automobile', 'mouse', 'rat', 'hamster', 'apple'];
    expect(differentLooks(pool)).toBe(3);
    for (let i = 0; i < 200; i++) {
      const { words } = makePage(pool, 3, []);
      expect(words.length).toBe(3);
      expect(differentLooks(words)).toBe(3);
    }
  });

  it('takes words not used on the other sheets first', () => {
    const pool = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    for (let i = 0; i < 200; i++) {
      const page = makePage(pool, 4, ['a', 'b', 'c', 'd']);
      expect(page.words).toEqual(jasmine.arrayContaining(['e', 'f', 'g']));
      expect(new Set(page.words).size).toBe(4);
      expect(page.right.slice().sort()).toEqual([0, 1, 2, 3]);
    }
  });
});
