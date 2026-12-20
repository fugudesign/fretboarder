import { modeOf } from './modes';

describe('modeOf', () => {
  it('mode connu ou aucun : inchangé', () => {
    expect(modeOf('dorian')).toBe('dorian');
    expect(modeOf('')).toBe('');
  });

  it('ancienne orthographe : reprise', () => {
    expect(modeOf('myxolidian')).toBe('mixolydian');
  });

  it('inconnu : chromatique', () => {
    expect(modeOf('klingon')).toBe('chromatic');
    expect(modeOf('constructor')).toBe('chromatic');
  });
});
