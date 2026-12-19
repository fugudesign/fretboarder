import { browserLanguage } from './language';

describe('browserLanguage', () => {
  it.each([
    ['fr-FR', 'fr'],
    ['FR', 'fr'],
    ['fr-CA', 'fr'],
    ['en-US', 'en'],
    ['de', 'en'],
    ['', 'en'],
  ])('%s → %s', (lang, expected) => {
    expect(browserLanguage(lang)).toBe(expected);
  });
});
