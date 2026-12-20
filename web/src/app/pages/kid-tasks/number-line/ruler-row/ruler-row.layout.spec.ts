import { layoutRow } from './ruler-row.layout';

const arcsOf = (path: string): number => path.split('M').length - 1;

describe('jump placeholders', () => {
  it('fill every gap between two numbers', () => {
    for (const max of [10, 15, 20]) {
      expect(arcsOf(layoutRow('add', { a: 2, b: 3 }, max, false, 43, true).jumpPlaceholders)).toBe(max);
    }
  });

  it('are the same whatever the sum is, so they never give the answer away', () => {
    const first = layoutRow('add', { a: 2, b: 3 }, 10, false, 43, true).jumpPlaceholders;
    expect(layoutRow('add', { a: 7, b: 1 }, 10, false, 43, true).jumpPlaceholders).toBe(first);
    expect(layoutRow('sub', { a: 9, b: 4 }, 10, false, 43, false).jumpPlaceholders).toBe(first);
  });

  it('leave out the gap where the hero of the example sits', () => {
    expect(arcsOf(layoutRow('add', { a: 6, b: 3 }, 10, true, 0, true).jumpPlaceholders)).toBe(9);
    expect(arcsOf(layoutRow('sub', { a: 8, b: 3 }, 10, true, 0, true).jumpPlaceholders)).toBe(9);
    expect(arcsOf(layoutRow('add', { a: 6, b: 3 }, 10, true, 0, false).jumpPlaceholders)).toBe(10);
  });
});
