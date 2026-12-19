import { chromaticCellIntervals, Interval } from 'src/config/modes';
import { noteColors, palettes } from './colors';

const intervals = Object.keys(chromaticCellIntervals) as Interval[];

describe('palettes', () => {
  it.each(Object.keys(palettes))('%s : une couleur distincte par intervalle', (name) => {
    const palette = palettes[name as keyof typeof palettes];
    expect(Object.keys(palette).sort()).toEqual([...intervals].sort());
    expect(new Set(intervals.map((i) => palette[i].bg)).size).toBe(12);
  });

  it('tonique crème dans les deux palettes', () => {
    expect(noteColors('T', 'tension')).toEqual(noteColors('T', 'degree'));
    expect(noteColors('T').bg).toBe('#F4F1E1');
  });

  it('texte blanc sur les fonds sombres seulement', () => {
    expect(noteColors('b2', 'tension').fg).toBe('#FFFFFF');
    expect(noteColors('b3', 'degree').fg).toBe('#FFFFFF');
    expect(noteColors('P5', 'tension').fg).toBe('#11130F');
  });
});
