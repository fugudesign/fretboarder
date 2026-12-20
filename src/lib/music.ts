import { chromaticCellIntervals, Interval, Mode, modesIntervals } from 'src/config/modes';
import { BaseNote, baseNotes, Note, notes } from 'src/config/notes';

const intervals = Object.keys(chromaticCellIntervals) as Interval[];

/** 'F#3' → 'F#' */
export const pitchClass = (note: Note): BaseNote => note.replace(/\d/g, '') as BaseNote;

/** Notes d'une corde à vide jusqu'à la frette `frets` incluse (frets + 1 notes). */
export const stringNotes = (open: Note, frets: number): Note[] => {
  const start = notes.indexOf(open);
  return notes.slice(start, start + frets + 1);
};

const A4 = notes.indexOf('A4');

/** Fréquence en Hz, tempérament égal, La4 = 440 Hz. */
export const frequencyOf = (note: Note): number => 440 * 2 ** ((notes.indexOf(note) - A4) / 12);

/** Note située à `interval` au-dessus de la tonique. */
export const noteAt = (tonic: BaseNote, interval: Interval): BaseNote =>
  baseNotes[(baseNotes.indexOf(tonic) + chromaticCellIntervals[interval]) % 12];

/** Intervalle de `note` par rapport à la tonique. */
export const intervalBetween = (tonic: BaseNote, note: BaseNote): Interval =>
  intervals[(baseNotes.indexOf(note) - baseNotes.indexOf(tonic) + 12) % 12];

export type ScaleDegree = { note: BaseNote; interval: Interval };

/** Degrés d'un mode à partir de la tonique. */
export const scaleOf = (tonic: BaseNote, mode: Mode): ScaleDegree[] =>
  (modesIntervals[mode] as Interval[]).map((interval) => ({
    note: noteAt(tonic, interval),
    interval,
  }));
