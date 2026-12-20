/** Distance (px) au-delà de laquelle un appui devient un glissé : en deçà, c'est un toucher */
export const DRAG_SLOP = 6;

/**
 * Une feuille tirée se ferme si on l'a amenée au-delà du tiers de sa taille, ou lancée assez
 * vite (px/ms) dans le sens de la fermeture ; sinon elle revient en place.
 */
export const shouldDismiss = (distance: number, velocity: number, size: number): boolean =>
  distance > size / 3 || (distance > DRAG_SLOP && velocity > 0.5);
