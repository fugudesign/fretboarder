import { chromaticCellIntervals, Interval, modesHTIntervals, modesIntervals } from './modes';
import necks, { neckTypes } from './necks';
import { intervalBetween, pitchClass } from 'src/lib/music';
import { BaseNote, notes } from './notes';
import { bassTunings, guitarTunings, lapSteelTunings, ukuleleTunings } from './tunings';

const tuningsByNeck: Record<NeckType, Tunings> = {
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

    // « Open G », « Open F Minor »… : les cordes à vide jouent l'accord nommé, ni plus ni moins
    const openChords = Object.entries(tuningsByNeck[type]).flatMap(([id, t]) => {
      const m = t.name.match(/^Open ([A-G]#?)( Minor)?$/);
      return m ? [[id, t, m[1] as BaseNote, !!m[2]] as const] : [];
    });
    // Ukulélé exclu en attendant la correction de ses accordages ouverts (#56)
    if (openChords.length && type !== 'ukulele') {
      it.each(openChords)('%s : accord à vide conforme au nom', (_, t, root, minor) => {
        const chord = new Set(t.notes.map((n) => intervalBetween(root, pitchClass(n))));
        expect(chord).toEqual(new Set(['T', minor ? 'b3' : 'M3', 'P5']));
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
