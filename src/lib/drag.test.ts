import { DRAG_SLOP, shouldDismiss } from './drag';

describe('shouldDismiss', () => {
  it('au-delà du tiers de la feuille : fermée, même lentement', () => {
    expect(shouldDismiss(201, 0, 600)).toBe(true);
    expect(shouldDismiss(199, 0, 600)).toBe(false);
  });

  it('lancée vite : fermée même sur une courte distance', () => {
    expect(shouldDismiss(40, 0.8, 600)).toBe(true);
    expect(shouldDismiss(40, 0.3, 600)).toBe(false);
  });

  it('un simple toucher, même vif, ne ferme pas', () => {
    expect(shouldDismiss(DRAG_SLOP, 2, 600)).toBe(false);
  });
});
