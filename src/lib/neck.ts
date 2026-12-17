export type NeckGeometry = {
  /** Position x de chaque frette (index 0 = sillet), en unités du viewBox. */
  fretPositions: number[];
  /** Position y de chaque corde. */
  stringPositions: number[];
};

/** Part de la largeur du manche occupée par la dernière frette. */
const LAST_FRET_RATIO = 0.95;

export const neckGeometry = (config: NeckConfig): NeckGeometry => {
  const count = config.strings.sizes.length;
  const { margin } = config.strings;
  const spacing = (config.board.height - margin * 2) / (count - 1);
  const stringPositions = Array.from({ length: count }, (_, i) => margin + i * spacing);

  // Règle des douze tons : la frette n est à 1 - 2^(-n/12) de la longueur de corde,
  // mise à l'échelle pour que la dernière frette tombe à LAST_FRET_RATIO de la largeur.
  const fretRatio = (n: number) => 1 - Math.pow(2, -n / 12);
  const scale = LAST_FRET_RATIO / fretRatio(config.frets.count + 1);
  const fretPositions = Array.from(
    { length: config.frets.count + 1 },
    (_, n) => scale * fretRatio(n + 1) * config.board.width
  );

  return { fretPositions, stringPositions };
};
