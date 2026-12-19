import { displayNote, scaleTitle } from './labels';

describe('scaleTitle', () => {
  it('tonique et nom du mode', () => {
    expect(scaleTitle('D', 'majorPentatonic')).toBe('D Major Pentatonic');
  });

  it('dièse typographique', () => {
    expect(displayNote('F#')).toBe('F♯');
    expect(scaleTitle('C#', 'minor')).toBe('C♯ Minor');
  });

  it('sans tonique : le mode seul', () => {
    expect(scaleTitle('', 'blues')).toBe('Blues');
  });
});
