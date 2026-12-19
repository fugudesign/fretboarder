import { growToFit } from './flex';

describe('growToFit', () => {
  it('l’élément atteint la largeur visée, les autres se partagent le reste', () => {
    const grow = growToFit(120, 1200, 12)!;
    const width = (1200 * grow) / (grow + 11);
    expect(width).toBeCloseTo(120);
  });

  it('padding et bordure hors de la place répartie', () => {
    const grow = growToFit(120, 1200, 12, 18)!;
    const width = 18 + ((1200 - 12 * 18) * grow) / (grow + 11);
    expect(width).toBeCloseTo(120);
  });

  it('largeur égale à la part de chacun : flex-grow 1', () => {
    expect(growToFit(100, 1200, 12)).toBeCloseTo(1);
  });

  it('impossible : cible trop large ou élément seul', () => {
    expect(growToFit(1200, 1200, 12)).toBeNull();
    expect(growToFit(100, 1200, 1)).toBeNull();
  });
});
