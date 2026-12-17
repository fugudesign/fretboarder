import NoteMark, { noteSize } from './NoteMark';

import Box from '@mui/material/Box';
import { FC } from 'react';
import { BaseNote, Note } from 'src/config/notes';
import { useAppContext } from 'src/contexts/appContext';
import { intervalBetween, pitchClass, stringNotes as notesOfString } from 'src/lib/music';
import * as Tone from 'tone';

type ScaleStringProps = {
  stringNote: Note;
  stringIndex: number;
};

const synth = new Tone.PolySynth(Tone.Synth).toDestination();

const ScaleString: FC<ScaleStringProps> = ({ stringNote, stringIndex }) => {
  const { type, tonic, config, geometry, modeNotes, modeIntervals } = useAppContext();
  const { stringPositions, fretPositions } = geometry;
  const stringNotes = notesOfString(stringNote, config.frets.count);

  const calculatePosition = (i: number) => {
    const caseNumber = i - 1;
    const typePos = type === 'lapsteel' ? 1 : 2;
    const isFirstCase = caseNumber < 0;
    const noteOffset = noteSize / 2;

    return isFirstCase
      ? fretPositions[0] - noteOffset * 4
      : fretPositions[caseNumber] +
          (fretPositions[caseNumber + 1] - fretPositions[caseNumber]) / typePos -
          noteOffset;
  };

  const playNote = (note: string) => {
    const now = Tone.now();

    synth.set({ oscillator: { type: 'amtriangle' } });
    synth.triggerAttackRelease(note, '8n', now);
  };

  const isNoteInMode = (note: BaseNote) => modeNotes.includes(note);

  const noteInterval = (note: BaseNote) => {
    if (!tonic) return undefined;
    const interval = intervalBetween(tonic, note);
    return modeIntervals.includes(interval) ? interval : undefined;
  };

  return (
    <Box
      key={`s${stringIndex}${stringNote}-line`}
      id={`s${stringIndex}-${stringNote}-line`}
      className="string"
      sx={{
        bottom: stringPositions[stringIndex] - noteSize / 2,
      }}
    >
      {stringNotes.map((note, noteIndex) => {
        const baseNote = pitchClass(note);

        return (
          (noteIndex === 0 || isNoteInMode(baseNote)) && (
            <NoteMark
              key={`s${stringIndex}${stringNote}-n${noteIndex}${note}`}
              id={`s${stringIndex}-${stringNote}-n${noteIndex}-${note}`}
              className="note"
              sx={{
                position: 'absolute',
                top: 0,
                left: calculatePosition(noteIndex),
              }}
              emptyString={noteIndex === 0}
              note={baseNote}
              interval={noteInterval(baseNote)}
              onClick={() => playNote(note)}
            />
          )
        );
      })}
    </Box>
  );
};

export default ScaleString;
