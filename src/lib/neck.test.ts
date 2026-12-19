import necks, { neckTypes } from 'src/config/necks';
import {
  acrossBox,
  alongBox,
  EDGE_GAPS,
  fretRatio,
  mobileNeckSpan,
  mobileStringGap,
  neckLayout,
  NUT,
  STRING_GAP,
  stringGapFor,
} from './neck';

const guitar = { frets: 20, strings: 6, markers: [3, 5, 7, 9, 12, 15, 17, 19] };
const gaps = (positions: number[]) => positions.slice(1).map((p, i) => p - positions[i]);

describe('fretRatio', () => {
  it('réaliste : du sillet (0) à la dernière frette (1), cases de plus en plus courtes', () => {
    expect(fretRatio(0, 20)).toBe(0);
    expect(fretRatio(20, 20)).toBeCloseTo(1);
    const g = gaps(Array.from({ length: 21 }, (_, n) => fretRatio(n, 20)));
    g.slice(1).forEach((gap, i) => expect(gap).toBeLessThan(g[i]));
  });

  it('régulier : cases égales', () => {
    const g = gaps(Array.from({ length: 21 }, (_, n) => fretRatio(n, 20, 'regular')));
    g.forEach((gap) => expect(gap).toBeCloseTo(1 / 20));
  });
});

describe('neckLayout', () => {
  it.each(neckTypes)('%s : une frette par case plus le sillet, une position par corde', (type) => {
    const config = necks[type];
    const strings = config.tunings[config.defaults.tuning].notes.length;
    const layout = neckLayout({
      frets: config.frets.count,
      strings,
      markers: config.markers.numbers,
    });
    expect(layout.frets).toHaveLength(config.frets.count + 1);
    expect(layout.strings).toHaveLength(strings);
    Object.values(config.tunings).forEach((t) =>
      expect(t.notes).toHaveLength(config.strings.sizes.length)
    );
    expect(layout.frets[0]).toBe(NUT);
    expect(layout.frets[config.frets.count]).toBeCloseTo(100);
  });

  it('à l’horizontale : la corde la plus grave en bas, la corde à vide avant le sillet', () => {
    const layout = neckLayout(guitar);
    expect(layout.strings[0]).toBeGreaterThan(layout.strings[5]);
    expect(layout.note(0, 0).x).toBeLessThan(layout.frets[0]);
    expect(layout.wood).toEqual([NUT, 100]);
  });

  it('marge en travers d’un demi-écart de cordes, quel que soit le nombre de cordes', () => {
    [4, 6].forEach((strings) => {
      const layout = neckLayout({ ...guitar, strings });
      const gap = Math.abs(layout.strings[1] - layout.strings[0]);
      expect(100 - layout.strings[0]).toBeCloseTo(gap * EDGE_GAPS);
      expect(layout.acrossGaps).toBe(strings - 1 + 2 * EDGE_GAPS);
    });
  });

  it('note au milieu de la case, ou sur la frette pour la lap steel', () => {
    const { frets, note } = neckLayout(guitar);
    expect(note(0, 5).x).toBeCloseTo((frets[4] + frets[5]) / 2);
    const lapsteel = neckLayout({ ...guitar, onFret: true });
    expect(lapsteel.note(0, 5).x).toBeCloseTo(lapsteel.frets[5]);
  });

  it('repères au milieu de la case sur tous les instruments ; numéros sur la frette en lap steel', () => {
    const { frets, markers, fretNumbers } = neckLayout({ ...guitar, onFret: true });
    expect(markers[0].x).toBeCloseTo((frets[2] + frets[3]) / 2);
    expect(fretNumbers[0]).toEqual({ fret: 3, at: frets[3] });
  });

  it('un point par repère, deux à la 12e et à la 24e, entre deux cordes', () => {
    const { markers, strings } = neckLayout({ ...guitar, frets: 24, markers: [5, 12, 24] });
    expect(markers).toHaveLength(5);
    const [, a, b] = markers;
    expect(a.x).toBeCloseTo(b.x);
    markers.forEach(({ y }) => expect(strings).not.toContainEqual(y));
  });

  it('ignore les repères au-delà de la dernière frette', () => {
    expect(neckLayout({ ...guitar, markers: [3, 21, 24] }).fretNumbers).toHaveLength(1);
  });

  it('gaucher à l’horizontale : le manche en miroir, le sillet à droite', () => {
    const right = neckLayout(guitar);
    const left = neckLayout({ ...guitar, lefty: true });
    expect(left.frets[0]).toBeCloseTo(100 - NUT);
    expect(left.note(2, 7).x).toBeCloseTo(100 - right.note(2, 7).x);
    expect(left.note(2, 7).y).toBeCloseTo(right.note(2, 7).y);
    expect(left.wood).toEqual([0, 100 - NUT]);
    expect(left.stringSpan).toEqual([0, 100 - NUT / 2]);
  });

  it('vertical : sillet en haut, corde grave à gauche, et à droite pour un gaucher', () => {
    const v = neckLayout({ ...guitar, vertical: true });
    expect(v.note(0, 3).y).toBeCloseTo((v.frets[2] + v.frets[3]) / 2);
    expect(v.strings[0]).toBeLessThan(v.strings[5]);
    const lefty = neckLayout({ ...guitar, vertical: true, lefty: true });
    expect(lefty.strings[0]).toBeGreaterThan(lefty.strings[5]);
    expect(lefty.frets).toEqual(v.frets);
  });
});

describe('stringGapFor', () => {
  it('100 % : l’écart de référence', () => {
    expect(stringGapFor(100)).toBe(STRING_GAP);
  });

  it('proportionnel, borné à la plage du curseur', () => {
    expect(stringGapFor(150)).toBe(57);
    expect(stringGapFor(75)).toBe(29);
    expect(stringGapFor(300)).toBe(stringGapFor(150));
    expect(stringGapFor(10)).toBe(stringGapFor(75));
  });
});

describe('mobileStringGap', () => {
  it('plus d’écart à la verticale et en plein écran', () => {
    expect(mobileStringGap(100, { vertical: false, full: false })).toBe(36);
    expect(mobileStringGap(100, { vertical: false, full: true })).toBe(46);
    expect(mobileStringGap(100, { vertical: true, full: false })).toBe(46);
    expect(mobileStringGap(100, { vertical: true, full: true })).toBe(54);
  });

  it('proportionnel au curseur Largeur, borné à sa plage', () => {
    expect(mobileStringGap(150, { vertical: false, full: false })).toBe(54);
    expect(mobileStringGap(300, { vertical: true, full: false })).toBe(69);
  });
});

describe('alongBox / acrossBox', () => {
  it('horizontal : left / width le long, top en travers', () => {
    expect(alongBox(false, 6, 94)).toEqual({ left: '6%', width: '94%' });
    expect(alongBox(false, 50)).toEqual({ left: '50%' });
    expect(acrossBox(false, 20)).toEqual({ top: '20%' });
  });

  it('vertical : top / height le long, left en travers', () => {
    expect(alongBox(true, 6, 94)).toEqual({ top: '6%', height: '94%' });
    expect(acrossBox(true, 20)).toEqual({ left: '20%' });
  });
});

describe('mobileNeckSpan', () => {
  it('proportionnel au curseur Longueur, plus long à la verticale', () => {
    expect(mobileNeckSpan(100, false)).toBe(1120);
    expect(mobileNeckSpan(100, true)).toBe(1180);
    expect(mobileNeckSpan(200, true)).toBe(2360);
    expect(mobileNeckSpan(10, false)).toBe(1120);
  });
});
