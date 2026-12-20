import { Necks } from '../config/necks';
import { Note } from '../config/notes';

declare global {
  type Tuning = {
    name: string;
    notes: Note[];
  };

  type Tunings = Record<string, Tuning>;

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
