import { bassTunings, guitarTunings, lapSteelTunings, ukuleleTunings } from './tunings';

/** Vérifie à la compilation que l'accordage par défaut est l'un des accordages de l'instrument. */
const neck = <T extends Tunings>(
  config: Omit<NeckConfig, 'tunings' | 'defaults'> & {
    tunings: T;
    defaults: { tuning: keyof T & string };
  }
): NeckConfig => config;

// Épaisseurs des cordes en px, dans l'ordre de l'accordage (de la plus grave à la plus aiguë,
// sauf le sol aigu rentrant du ukulélé).

const guitar = neck({
  frets: { count: 20 },
  markers: { numbers: [3, 5, 7, 9, 12, 15, 17, 19] },
  strings: { sizes: [3.25, 2.8, 2.35, 1.9, 1.45, 1] },
  sound: {
    decay: 2.5,
    brightness: 0.8,
    pick: 0.13,
    // Caisse : résonance de l'air, table, présence
    body: [
      { frequency: 100, gain: 5, q: 1.4 },
      { frequency: 220, gain: 3, q: 1.8 },
      { frequency: 2800, gain: 2, q: 0.9 },
    ],
  },
  tunings: guitarTunings,
  defaults: { tuning: 'standard' },
});

const lapsteel = neck({
  frets: { count: 20 },
  markers: { numbers: [3, 5, 7, 9, 12, 15, 17, 19] },
  strings: { sizes: [3.25, 2.8, 2.35, 1.9, 1.45, 1] },
  onFret: true,
  sound: {
    decay: 4,
    brightness: 0.9,
    pick: 0.18,
    // Cordes métal, micro : bosse de médiums aigus
    body: [
      { frequency: 180, gain: 2, q: 1 },
      { frequency: 2400, gain: 5, q: 1.1 },
    ],
  },
  tunings: lapSteelTunings,
  defaults: { tuning: 'openD' },
});

const bass = neck({
  frets: { count: 24 },
  markers: { numbers: [3, 5, 7, 9, 12, 15, 17, 19, 21, 24] },
  strings: { sizes: [3.7, 3.25, 2.8, 2.35] },
  sound: {
    decay: 2.5,
    brightness: 0.35,
    pick: 0.22,
    // Grave rond, médiums creusés
    body: [
      { frequency: 70, gain: 4, q: 1 },
      { frequency: 800, gain: -3, q: 0.8 },
    ],
  },
  tunings: bassTunings,
  defaults: { tuning: 'standard' },
});

const ukulele = neck({
  frets: { count: 18 },
  markers: { numbers: [5, 7, 9, 12, 15] },
  strings: { sizes: [1.45, 2.35, 1.9, 1.45] },
  sound: {
    decay: 1.2,
    brightness: 0.5,
    pick: 0.3,
    // Petite caisse : résonances plus hautes, cordes nylon
    body: [
      { frequency: 350, gain: 5, q: 1.6 },
      { frequency: 1100, gain: 3, q: 1.8 },
    ],
  },
  tunings: ukuleleTunings,
  defaults: { tuning: 'standard' },
});

const necks = {
  guitar,
  lapsteel,
  bass,
  ukulele,
};

export type Necks = keyof typeof necks;

export const neckTypes = Object.keys(necks) as NeckType[];

export default necks;
