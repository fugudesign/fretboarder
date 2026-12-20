import { frequencyOf, intervalBetween, noteAt, pitchClass, scaleOf, stringNotes } from './music';

const notesOf = (...args: Parameters<typeof scaleOf>) => scaleOf(...args).map((d) => d.note);

describe('music', () => {
  it('pitchClass retire l’octave', () => {
    expect(pitchClass('F#3')).toBe('F#');
    expect(pitchClass('C0')).toBe('C');
  });

  it('stringNotes : corde à vide + une note par frette', () => {
    expect(stringNotes('E2', 3)).toEqual(['E2', 'F2', 'F#2', 'G2']);
    expect(stringNotes('D3', 12).at(-1)).toBe('D4');
  });

  it('noteAt / intervalBetween sont réciproques', () => {
    expect(noteAt('A', 'b3')).toBe('C');
    expect(noteAt('G', 'P5')).toBe('D');
    expect(intervalBetween('A', 'C')).toBe('b3');
    expect(intervalBetween('B', 'A#')).toBe('M7');
    expect(intervalBetween('E', 'E')).toBe('T');
  });

  it('scaleOf : gammes de référence', () => {
    expect(notesOf('C', 'major')).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
    expect(notesOf('A', 'minorPentatonic')).toEqual(['A', 'C', 'D', 'E', 'G']);
    expect(notesOf('D', 'majorPentatonic')).toEqual(['D', 'E', 'F#', 'A', 'B']);
    expect(notesOf('E', 'blues')).toEqual(['E', 'G', 'A', 'A#', 'B', 'D']);
    expect(scaleOf('G', 'dorian')[2]).toEqual({ note: 'A#', interval: 'b3' });
  });
});

describe('frequencyOf', () => {
  it('La4 = 440 Hz, octaves et demi-tons', () => {
    expect(frequencyOf('A4')).toBe(440);
    expect(frequencyOf('A3')).toBeCloseTo(220);
    expect(frequencyOf('E2')).toBeCloseTo(82.41, 2);
    expect(frequencyOf('C#5')).toBeCloseTo(554.37, 2);
  });
});
