import clsx from 'clsx';
import { CSSProperties, FC } from 'react';
import { intervalLabels } from 'src/config/modes';
import { Note } from 'src/config/notes';
import { useAppContext } from 'src/contexts/appContext';
import { noteColors } from 'src/lib/colors';
import { intervalBetween, pitchClass, stringNotes } from 'src/lib/music';
import * as Tone from 'tone';
import css from './Notes.module.css';

const synth = new Tone.PolySynth(Tone.Synth).toDestination();

const playNote = (note: Note) => {
  synth.set({ oscillator: { type: 'amtriangle' } });
  synth.triggerAttackRelease(note, '8n', Tone.now());
};

/** Les pastilles : les notes de la gamme, et chaque corde à vide (en pointillés hors gamme). */
const Notes: FC = () => {
  const { tuning, config, layout, tonic, modeNotes, displayMode, palette } = useAppContext();

  return tuning.notes.map((open, string) =>
    stringNotes(open, config.frets.count).map((note, fret) => {
      const base = pitchClass(note);
      const inMode = modeNotes.includes(base);
      if (!inMode && fret > 0) return null;

      const interval = tonic ? intervalBetween(tonic, base) : undefined;
      const colors = interval && inMode ? noteColors(interval, palette) : undefined;
      const { x, y } = layout.note(string, fret);
      const name = base.replace('#', '♯');
      const label = displayMode === 'interval' && interval ? intervalLabels[interval] : name;

      return (
        <button
          key={`${string}-${fret}`}
          type="button"
          className={clsx(css.note, {
            [css.tonic]: interval === 'T' && inMode,
            [css.open]: fret === 0 && inMode,
            [css.ghost]: !inMode,
          })}
          data-string={string}
          data-fret={fret}
          data-note={note}
          data-in-mode={inMode}
          aria-label={`${name}, string ${string + 1}, ${fret ? `fret ${fret}` : 'open'}`}
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              '--note-bg': colors?.bg,
              '--note-fg': colors?.fg,
            } as CSSProperties
          }
          onClick={() => playNote(note)}
        >
          {label}
        </button>
      );
    })
  );
};

export default Notes;
