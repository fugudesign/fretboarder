import { Mode } from 'src/config/modes';
import { BaseNote } from 'src/config/notes';
import { Wording } from 'src/config/wording';

/** Note affichée : dièse typographique (`C#` → `C♯`). */
export const displayNote = (note: BaseNote): string => note.replace('#', '♯');

/** Titre de la gamme, ex. « D Major Pentatonic » ; le mode seul sans tonique. */
export const scaleTitle = (
  tonic: BaseNote | '',
  mode: Mode | '',
  modes: Wording['modes']
): string => [tonic && displayNote(tonic), mode && modes[mode]].filter(Boolean).join(' ');
