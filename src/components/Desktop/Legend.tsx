import clsx from 'clsx';
import { CSSProperties, FC } from 'react';
import { intervalLabels } from 'src/config/modes';
import wording from 'src/config/wording';
import { useAppContext } from 'src/contexts/appContext';
import { noteColors } from 'src/lib/colors';
import { displayNote } from 'src/lib/labels';
import css from './Legend.module.css';

/** Les degrés de la gamme : pastille d'intervalle, note, nom du degré. */
const Legend: FC = () => {
  const { modeNotes, modeIntervals, palette } = useAppContext();

  return (
    <section className={css.root} aria-label={wording.form.scaleDegrees}>
      {modeIntervals.map((interval, i) => {
        const { bg, fg } = noteColors(interval, palette);
        return (
          <div key={interval} className={css.degree} data-interval={interval}>
            <span
              className={clsx(css.mark, { [css.tonic]: interval === 'T' })}
              style={{ '--note-bg': bg, '--note-fg': fg } as CSSProperties}
            >
              {intervalLabels[interval]}
            </span>
            <span className={css.text}>
              <span className={css.note}>{displayNote(modeNotes[i])}</span>
              <span className={css.name}>{wording.intervals[interval]}</span>
            </span>
          </div>
        );
      })}
    </section>
  );
};

export default Legend;
