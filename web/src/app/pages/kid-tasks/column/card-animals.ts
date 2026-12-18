import { shuffle } from '../kit/random';

/* more than a page of cards can hold, so no animal comes twice */
const ANIMALS = [
  '🐱', '🐶', '🐑', '🐰', '🦊', '🐼', '🐨', '🦔', '🐥', '🐴', '🐧', '🦉',
  '🐮', '🐷', '🐵', '🦁', '🐯', '🐻', '🐸', '🐹', '🐭', '🦝', '🐢', '🐬',
];

/* keeps the animals already on the page and adds new, different ones */
export function dealAnimals(dealt: string[], count: number): string[] {
  const kept = dealt.slice(0, count);
  return [...kept, ...shuffle(ANIMALS.filter((animal) => !kept.includes(animal)))].slice(0, count);
}
