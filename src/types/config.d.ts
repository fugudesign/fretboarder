import { Necks } from '../config/necks';
import { Note } from '../config/notes';
import { PluckTone } from '../lib/pluck';

declare global {
  type Tuning = {
    name: string;
    notes: Note[];
  };

  type Tunings = Record<string, Tuning>;

  /** Résonance de la caisse : filtre en cloche (fréquence en Hz, gain en dB, sélectivité). */
  type Resonance = { frequency: number; gain: number; q: number };

  type NeckType = Necks;

  interface NeckConfig {
    frets: {
      count: number;
    };
    markers: {
      numbers: number[];
    };
    strings: {
      /** Épaisseur de chaque corde en px, dans l'ordre de l'accordage */
      sizes: number[];
    };
    /** Timbre de la corde pincée et résonances de la caisse (src/audio/player.ts) */
    sound: PluckTone & { body: Resonance[] };
    /** Notes jouées sur la frette (barre de lap steel), pas au milieu de la case */
    onFret?: boolean;
    tunings: Tunings;
    defaults: {
      /** Clé dans `tunings` */
      tuning: string;
    };
  }
}

export {};
