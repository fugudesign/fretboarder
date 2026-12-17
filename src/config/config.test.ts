import { useGuitarConfig } from 'src/hooks/useGuitarConfig';
import { chromaticCellIntervals, Interval, modesHTIntervals, modesIntervals } from './modes';
import necks, { neckTypes } from './necks';
import { notes } from './notes';
import { bassTunings, guitarTunings, lapSteelTunings, ukuleleTunings } from './tunings';

const tuningsByNeck = {
  guitar: guitarTunings,
  lapsteel: lapSteelTunings,
  bass: bassTunings,
  ukulele: ukuleleTunings,
};

describe('tunings', () => {
  describe.each(neckTypes)('%s', (type) => {
    const stringCount = necks[type].strings.sizes.length;

    it.each(Object.entries(tuningsByNeck[type]))('%s : notes valides et nombre de cordes', (_, t) => {
      expect(t.notes).toHaveLength(stringCount);
      t.notes.forEach((n) => expect(notes).toContain(n));
    });

    // Le ukulélé est réentrant (corde de sol aiguë) : ordre libre
    if (type !== 'ukulele') {
      it.each(Object.entries(tuningsByNeck[type]))('%s : cordes de la plus grave à la plus aiguë', (_, t) => {
        const pitches = t.notes.map((n) => notes.indexOf(n));
        expect(pitches).toEqual([...pitches].sort((a, b) => a - b));
      });
    }
  });
});

describe('modes', () => {
  it.each(Object.entries(modesIntervals))('%s commence par la tonique, intervalles croissants', (mode, ints) => {
    expect(ints[0]).toBe('T');
    const ht = ints.map((i) => chromaticCellIntervals[i as Interval]);
    expect(ht).toEqual([...ht].sort((a, b) => a - b));
    expect(modesHTIntervals[mode as keyof typeof modesHTIntervals]).toEqual(ht);
  });
});

describe('useGuitarConfig (calcul pur)', () => {
  it.each(neckTypes)('%s : frettes croissantes, dans le manche, espacement décroissant', (type) => {
    const { fretPositions, stringPositions, config } = useGuitarConfig(type);
    expect(fretPositions).toHaveLength(config.frets.count + 1);
    const gaps = fretPositions.slice(1).map((p, i) => p - fretPositions[i]);
    gaps.forEach((g, i) => {
      expect(g).toBeGreaterThan(0);
      if (i > 0) expect(g).toBeLessThan(gaps[i - 1]);
    });
    expect(fretPositions[fretPositions.length - 1]).toBeLessThanOrEqual(config.board.width);
    expect(stringPositions).toHaveLength(config.strings.sizes.length);
  });
});
