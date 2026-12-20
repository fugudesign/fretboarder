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
  sound: { decay: 2.5, brightness: 0.8 },
  tunings: guitarTunings,
  defaults: { tuning: 'standard' },
});

const lapsteel = neck({
  frets: { count: 20 },
  markers: { numbers: [3, 5, 7, 9, 12, 15, 17, 19] },
  strings: { sizes: [3.25, 2.8, 2.35, 1.9, 1.45, 1] },
  onFret: true,
  sound: { decay: 4, brightness: 0.9 },
  tunings: lapSteelTunings,
  defaults: { tuning: 'openD' },
});

const bass = neck({
  frets: { count: 24 },
  markers: { numbers: [3, 5, 7, 9, 12, 15, 17, 19, 21, 24] },
  strings: { sizes: [3.7, 3.25, 2.8, 2.35] },
  sound: { decay: 2.5, brightness: 0.35 },
  tunings: bassTunings,
  defaults: { tuning: 'standard' },
});

const ukulele = neck({
  frets: { count: 18 },
  markers: { numbers: [5, 7, 9, 12, 15] },
  strings: { sizes: [1.45, 2.35, 1.9, 1.45] },
  sound: { decay: 1.2, brightness: 0.5 },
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
