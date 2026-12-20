import { Lang } from './i18n.service';

/* Picks the noun form that goes after a number. `forms` is "one|few|many"
   (Ukrainian: 1 овоч · 2 овочі · 5 овочів; English: "apple|apples|apples"). */
export function pluralForm(n: number, forms: string, lang: Lang): string {
  const [one, few = one, many = few] = forms.split('|');
  if (lang === 'en') return n === 1 ? one : many;
  const lastDigit = n % 10;
  const lastTwo = n % 100;
  if (lastDigit === 1 && lastTwo !== 11) return one;
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
  return many;
}
