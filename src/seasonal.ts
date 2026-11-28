/**
 * Seasonal theming. The site switches to a Christmas theme every year from
 * US Thanksgiving (4th Thursday of November) through December 31st, and
 * returns to normal on January 1st. Dates are evaluated in the visitor's
 * local time zone.
 *
 * Preview any theme with a query param: `?theme=christmas` or `?theme=default`.
 */

export type SeasonalTheme = 'christmas' | null;

/** US Thanksgiving: the fourth Thursday of November in the given year. */
export function getThanksgiving(year: number): Date {
  const novFirst = new Date(year, 10, 1);
  const daysUntilThursday = (4 - novFirst.getDay() + 7) % 7;
  return new Date(year, 10, 1 + daysUntilThursday + 21);
}

export function isChristmasSeason(date: Date = new Date()): boolean {
  const start = getThanksgiving(date.getFullYear());
  const end = new Date(date.getFullYear() + 1, 0, 1); // Jan 1st, exclusive
  return date >= start && date < end;
}

export function getSeasonalTheme(date: Date = new Date()): SeasonalTheme {
  const override = new URLSearchParams(window.location.search).get('theme');
  if (override === 'christmas') return 'christmas';
  if (override === 'default') return null;
  return isChristmasSeason(date) ? 'christmas' : null;
}

/** Resolved once at startup so every component agrees on the theme. */
export const seasonalTheme: SeasonalTheme = getSeasonalTheme();

export const isChristmas = seasonalTheme === 'christmas';

if (isChristmas) {
  document.documentElement.dataset.theme = 'christmas';
}
