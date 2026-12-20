import { wordings } from 'src/config/wording';
import { displayNote, scaleTitle, tuningNotes } from './labels';

const { en, fr } = wordings;

describe('scaleTitle', () => {
  it('tonique et nom du mode', () => {
    expect(scaleTitle('D', 'majorPentatonic', en.modes)).toBe('D Major Pentatonic');
  });

  it('dans la langue choisie', () => {
    expect(scaleTitle('D', 'majorPentatonic', fr.modes)).toBe('D Pentatonique majeure');
  });

  it('dièse typographique', () => {
    expect(displayNote('F#')).toBe('F♯');
    expect(scaleTitle('C#', 'minor', en.modes)).toBe('C♯ Minor');
  });

  it('sans tonique : le mode seul', () => {
    expect(scaleTitle('', 'blues', en.modes)).toBe('Blues');
  });
});

describe('tuningNotes', () => {
  it('notes à vide sans octave, dièse typographique', () => {
    expect(tuningNotes(['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'])).toBe('D A D F♯ A D');
  });
});
