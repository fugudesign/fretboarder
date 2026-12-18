/**
 * L'étape de la vérification de mise à jour à l'ouverture (`openingCheck.ts`), posée sur `<html>`
 * en `data-update` : l'écran de lancement l'affiche, et ne se retire qu'une fois finie.
 */

/** Ce que fait la vérification, une fois montrée. */
export type UpdateStep = 'checking' | 'installing';

/** L'étape montrée, s'il y en a une. */
export function stepOf(root = document.documentElement): UpdateStep | null {
  const step = root.dataset.update;
  return step === 'checking' || step === 'installing' ? step : null;
}

/** Pose l'étape ; `pending` fait attendre l'écran sans rien montrer ; `null` la termine. */
export function announce(step: UpdateStep | 'pending' | null, root = document.documentElement) {
  if (step) root.dataset.update = step;
  else delete root.dataset.update;
}
