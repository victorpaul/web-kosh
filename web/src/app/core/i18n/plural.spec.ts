import { pluralForm } from './plural';

describe('pluralForm', () => {
  const forms = 'овоч|овочі|овочів';

  it('follows the Ukrainian rules', () => {
    expect(pluralForm(1, forms, 'uk')).toBe('овоч');
    expect(pluralForm(21, forms, 'uk')).toBe('овоч');
    expect(pluralForm(2, forms, 'uk')).toBe('овочі');
    expect(pluralForm(34, forms, 'uk')).toBe('овочі');
    expect(pluralForm(5, forms, 'uk')).toBe('овочів');
    expect(pluralForm(11, forms, 'uk')).toBe('овочів');
    expect(pluralForm(12, forms, 'uk')).toBe('овочів');
    expect(pluralForm(14, forms, 'uk')).toBe('овочів');
    expect(pluralForm(46, forms, 'uk')).toBe('овочів');
    expect(pluralForm(111, forms, 'uk')).toBe('овочів');
  });

  it('follows the English rules', () => {
    expect(pluralForm(1, 'apple|apples|apples', 'en')).toBe('apple');
    expect(pluralForm(21, 'apple|apples|apples', 'en')).toBe('apples');
    expect(pluralForm(3, 'apple|apples|apples', 'en')).toBe('apples');
  });

  it('uses the one form when only one is given', () => {
    expect(pluralForm(7, 'гупі', 'uk')).toBe('гупі');
  });
});
