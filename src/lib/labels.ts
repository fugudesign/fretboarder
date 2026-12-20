import { Mode } from 'src/config/modes';
import { BaseNote, Note } from 'src/config/notes';
import { Wording } from 'src/config/wording';

/** Note affichée : dièse typographique (`C#` → `C♯`). */
export const displayNote = (note: BaseNote): string => note.replace('#', '♯');

/** Titre de la gamme, ex. « D Major Pentatonic » ; le mode seul sans tonique. */
export const scaleTitle = (
  tonic: BaseNote | '',
  mode: Mode | '',
  modes: Wording['modes']
): string => [tonic && displayNote(tonic), mode && modes[mode]].filter(Boolean).join(' ');

/** Notes à vide d'un accordage, sans octave : « D A D F♯ A D ». */
export const tuningNotes = (notes: Note[]): string =>
  notes.map((n) => displayNote(n.replace(/\d+$/, '') as BaseNote)).join(' ');
