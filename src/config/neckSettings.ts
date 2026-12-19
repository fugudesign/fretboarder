import type { Palette } from 'src/lib/colors';
import type { Spacing } from 'src/lib/neck';

/** Réglages du rendu du manche ; le premier de chaque liste est le défaut. */
export const woods = ['dark', 'medium', 'light'] as const;
export type Wood = (typeof woods)[number];

/** Noms des versions 1.6 (ébène, palissandre, érable torréfié) → teinte. */
const legacyWoods: Record<string, Wood> = { ebony: 'dark', rosewood: 'medium', maple: 'light' };

/** Bois enregistré → teinte ; inconnu : le défaut. */
export const woodOf = (stored: string): Wood =>
  (woods as readonly string[]).includes(stored)
    ? (stored as Wood)
    : (legacyWoods[stored] ?? woods[0]);

export const spacings: Spacing[] = ['realistic', 'regular'];

export const paletteNames: Palette[] = ['tension', 'degree'];

export const orientations = ['right', 'left'] as const;
export type Orientation = (typeof orientations)[number];

export const themes = ['dark', 'light'] as const;
export type Theme = (typeof themes)[number];
