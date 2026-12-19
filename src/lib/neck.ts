/**
 * Géométrie du manche, en % de sa boîte (docs/specs/refonte-ui.md, lot 2).
 *
 * Deux axes : « along » le long du manche (sillet → aigus), « across » en travers (corde par corde).
 * Tout est calculé sur ces deux axes puis projeté en x / y selon l'orientation, le miroir gaucher
 * compris : les composants ne font que poser les éléments.
 */

export type Spacing = 'realistic' | 'regular';

/** Position dans la boîte du manche, en %. */
export type Point = { x: number; y: number };

export type NeckOptions = {
  /** Nombre de frettes (hors sillet). */
  frets: number;
  /** Nombre de cordes. */
  strings: number;
  /** Cases dont la ligne porte un repère (12 et 24 : double point). */
  markers: number[];
  /** Notes jouées sur la frette (barre de lap steel) plutôt qu'au milieu de la case. */
  onFret?: boolean;
  spacing?: Spacing;
  lefty?: boolean;
  /** Manche vertical (sillet en haut) ; horizontal par défaut (sillet à gauche). */
  vertical?: boolean;
};

export type NeckLayout = {
  vertical: boolean;
  /** Largeur du manche (en travers), en écarts entre deux cordes : marges comprises. */
  acrossGaps: number;
  /** Le bois, le long du manche : [début, fin] en %, début < fin. */
  wood: [number, number];
  /** Les cordes, le long du manche : elles partent des pastilles des cordes à vide. */
  stringSpan: [number, number];
  /** Position le long du manche de chaque frette (index 0 = sillet). */
  frets: number[];
  /** Position en travers de chaque corde (index = corde de l'accordage). */
  strings: number[];
  markers: Point[];
  /** Numéros de case, le long du manche. */
  fretNumbers: { fret: number; at: number }[];
  /** Centre de la pastille d'une note (case 0 = corde à vide, avant le sillet). */
  note: (string: number, fret: number) => Point;
};

/** Part du manche (le long) réservée aux cordes à vide, avant le sillet. */
export const NUT = 6;
/** Marge en travers, de chaque côté, entre le bord du bois et la corde extrême, en écarts de cordes. */
export const EDGE_GAPS = 0.5;

/**
 * Position de la frette n entre le sillet (0) et la dernière frette (1). Réaliste : règle des douze
 * tons, la frette n est à 1 - 2^(-n/12) de la longueur de corde. Régulier : cases égales.
 */
export const fretRatio = (n: number, count: number, spacing: Spacing = 'realistic'): number =>
  spacing === 'regular' ? n / count : (1 - Math.pow(2, -n / 12)) / (1 - Math.pow(2, -count / 12));

export const neckLayout = ({
  frets,
  strings,
  markers,
  onFret = false,
  spacing = 'realistic',
  lefty = false,
  vertical = false,
}: NeckOptions): NeckLayout => {
  // Gaucher : à l'horizontale, les aigus passent à gauche ; à la verticale, l'ordre des cordes
  // s'inverse (le sillet reste en haut).
  const flipAlong = lefty && !vertical;
  const flipAcross = lefty && vertical;
  const along = (a: number) => (flipAlong ? 100 - a : a);
  // En travers, avant miroir : la première corde de l'accordage (la plus grave) en bas à
  // l'horizontale, à gauche à la verticale, comme vu par le musicien.
  const across = (c: number) => {
    const v = vertical ? c : 100 - c;
    return flipAcross ? 100 - v : v;
  };
  const point = (a: number, c: number): Point =>
    vertical ? { x: across(c), y: along(a) } : { x: along(a), y: across(c) };

  const fret = (n: number) => NUT + (100 - NUT) * fretRatio(n, frets, spacing);
  const caseMiddle = (n: number) => (fret(n - 1) + fret(n)) / 2;
  const acrossGaps = strings - 1 + 2 * EDGE_GAPS;
  const stringAt = (i: number) => ((EDGE_GAPS + i) / acrossGaps) * 100;
  // Entre la corde i et la suivante
  const gapAt = (i: number) => stringAt(i + 0.5);

  const shown = markers.filter((m) => m >= 1 && m <= frets);
  // Double point : deux intervalles symétriques, à mi-chemin entre le centre et les bords
  const k = Math.floor((strings - 2) / 4);
  const markerPoints = shown.flatMap((m) =>
    (m % 12 === 0 ? [gapAt(k), gapAt(strings - 2 - k)] : [50]).map((c) => point(caseMiddle(m), c))
  );

  const span = (a: number, b: number): [number, number] => {
    const [x, y] = [along(a), along(b)];
    return x < y ? [x, y] : [y, x];
  };

  return {
    vertical,
    acrossGaps,
    wood: span(NUT, 100),
    stringSpan: span(NUT / 2, 100),
    frets: Array.from({ length: frets + 1 }, (_, n) => along(fret(n))),
    strings: Array.from({ length: strings }, (_, i) => across(stringAt(i))),
    markers: markerPoints,
    fretNumbers: shown.map((m) => ({ fret: m, at: along(onFret ? fret(m) : caseMiddle(m)) })),
    note: (string, n) =>
      point(n === 0 ? NUT / 2 : onFret ? fret(n) : caseMiddle(n), stringAt(string)),
  };
};

/** Écart entre deux cordes à la largeur 100 %, en px. */
export const STRING_GAP = 38;

/** Bornes des curseurs de taille du manche, en % (docs/specs/refonte-ui.md, bloc du manche). */
export const neckLengthRange = { min: 100, max: 250, step: 5 } as const;
export const neckWidthRange = { min: 75, max: 150, step: 5 } as const;

/** Écart entre deux cordes (px) pour le curseur Largeur, en % ; borné à la plage du curseur. */
export const stringGapFor = (widthPct: number): number => {
  const pct = Math.min(neckWidthRange.max, Math.max(neckWidthRange.min, widthPct));
  return Math.round((STRING_GAP * pct) / 100);
};

/** Écart entre deux cordes à 100 % sur mobile, en px : maquettes portrait et paysage. */
const MOBILE_GAP = {
  horizontal: { normal: 36, full: 46 },
  vertical: { normal: 46, full: 54 },
} as const;

/**
 * Écart entre deux cordes (px) sur mobile : à la verticale, la largeur de l'écran laisse plus de
 * place aux cordes ; le plein écran agrandit le manche. Curseur Largeur borné comme `stringGapFor`.
 */
export const mobileStringGap = (
  widthPct: number,
  { vertical, full }: { vertical: boolean; full: boolean }
): number => {
  const pct = Math.min(neckWidthRange.max, Math.max(neckWidthRange.min, widthPct));
  const base = MOBILE_GAP[vertical ? 'vertical' : 'horizontal'][full ? 'full' : 'normal'];
  return Math.round((base * pct) / 100);
};

/**
 * Longueur du manche sur mobile (px) pour le curseur Longueur, en % : à l'horizontale, le minimum
 * sous lequel il défile (il prend sinon toute la largeur) ; à la verticale, sa hauteur.
 */
export const mobileNeckSpan = (lengthPct: number, vertical: boolean): number => {
  const pct = Math.min(neckLengthRange.max, Math.max(neckLengthRange.min, lengthPct));
  return Math.round(((vertical ? 1180 : 1120) * pct) / 100);
};

/** Boîte CSS le long du manche : début et étendue en % (left / width, ou top / height). */
export const alongBox = (vertical: boolean, start: number, size?: number) => {
  const [pos, dim] = vertical ? (['top', 'height'] as const) : (['left', 'width'] as const);
  return size === undefined ? { [pos]: `${start}%` } : { [pos]: `${start}%`, [dim]: `${size}%` };
};

/** Position CSS en travers du manche, en % (top, ou left à la verticale). */
export const acrossBox = (vertical: boolean, at: number) =>
  vertical ? { left: `${at}%` } : { top: `${at}%` };
