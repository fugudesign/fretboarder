import necks, { neckTypes } from 'src/config/necks';
import { neckGeometry } from './neck';

describe('neckGeometry', () => {
  it.each(neckTypes)('%s : frettes croissantes, dans le manche, espacement décroissant', (type) => {
    const config = necks[type];
    const { fretPositions, stringPositions } = neckGeometry(config);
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
