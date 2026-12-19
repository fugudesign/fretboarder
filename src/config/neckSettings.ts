import type { Palette } from 'src/lib/colors';
import type { Spacing } from 'src/lib/neck';

/** Réglages du rendu du manche ; le premier de chaque liste est le défaut. */
export const woods = ['ebony', 'rosewood', 'maple'] as const;
export type Wood = (typeof woods)[number];

export const spacings: Spacing[] = ['realistic', 'regular'];

export const paletteNames: Palette[] = ['tension', 'degree'];

export const orientations = ['right', 'left'] as const;
export type Orientation = (typeof orientations)[number];

export const themes = ['dark', 'light'] as const;
export type Theme = (typeof themes)[number];
