import { Interval } from 'src/config/modes';

/**
 * Couleurs des pastilles (docs/specs/refonte-ui.md, « Couleurs des notes »).
 *
 * - tension (défaut) : par tension avec la tonique, du froid (consonant) au chaud (appelle une
 *   résolution) ;
 * - degree : par familles de degrés (2 jaune, 3 rouge, 4 cyan, 5 vert, 6 violet, 7 indigo ;
 *   bémol plus sombre).
 *
 * La tonique est crème dans les deux, le référentiel de toutes les autres.
 */
export type Palette = 'tension' | 'degree';

export type NoteColors = { bg: string; fg: string };

const DARK = '#11130F';
const WHITE = '#FFFFFF';

const build = (
  colors: Record<Interval, string>,
  whiteText: Interval[]
): Record<Interval, NoteColors> =>
  Object.fromEntries(
    Object.entries(colors).map(([interval, bg]) => [
      interval,
      { bg, fg: whiteText.includes(interval as Interval) ? WHITE : DARK },
    ])
  ) as Record<Interval, NoteColors>;

export const palettes: Record<Palette, Record<Interval, NoteColors>> = {
  tension: build(
    {
      T: '#F4F1E1',
      b2: '#D42A6A',
      M2: '#F2852B',
      b3: '#B5C93A',
      M3: '#3DBB8A',
      P4: '#2FB5C8',
      b5: '#EE5A2C',
      P5: '#4A90E2',
      b6: '#79C24F',
      M6: '#E8C83A',
      b7: '#F0A630',
      M7: '#E23A3A',
    },
    ['b2']
  ),
  degree: build(
    {
      T: '#F4F1E1',
      b2: '#C9971C',
      M2: '#F2CD3C',
      b3: '#D63E4C',
      M3: '#FF6A4D',
      P4: '#3DBBD0',
      b5: '#F07D22',
      P5: '#62B85A',
      b6: '#9A66D6',
      M6: '#C59BF0',
      b7: '#6470E6',
      M7: '#9AA6FF',
    },
    ['b3']
  ),
};

export const noteColors = (interval: Interval, palette: Palette = 'tension'): NoteColors =>
  palettes[palette][interval];
