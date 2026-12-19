import { woodOf } from './neckSettings';

describe('woodOf', () => {
  it('teinte enregistrée : gardée', () => {
    expect(woodOf('light')).toBe('light');
  });

  it('noms des versions 1.6 : repris en teinte', () => {
    expect(woodOf('ebony')).toBe('dark');
    expect(woodOf('rosewood')).toBe('medium');
    expect(woodOf('maple')).toBe('light');
  });

  it('inconnu : le défaut', () => {
    expect(woodOf('oak')).toBe('dark');
  });
});
