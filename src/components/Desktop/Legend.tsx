import clsx from 'clsx';
import { CSSProperties, FC, MouseEvent } from 'react';
import { intervalLabels } from 'src/config/modes';
import wording from 'src/config/wording';
import { useAppContext } from 'src/contexts/appContext';
import { noteColors } from 'src/lib/colors';
import { growToFit } from 'src/lib/flex';
import { displayNote } from 'src/lib/labels';
import css from './Legend.module.css';

/** Nom tronqué (beaucoup de degrés) : le bloc survolé s'élargit en transition, les autres se resserrent. */
const widen = (e: MouseEvent<HTMLElement>) => {
  const block = e.currentTarget;
  const name = block.querySelector<HTMLElement>(`.${css.name}`);
  const missing = name ? name.scrollWidth - name.clientWidth : 0;
  if (missing <= 0) return;
  const blocks = Array.from(block.parentElement?.children ?? []);
  const total = blocks.reduce((sum, b) => sum + b.getBoundingClientRect().width, 0);
  const target = block.getBoundingClientRect().width + missing + 1;
  // Bordures (offsetWidth - clientWidth) et padding : hors de la place répartie
  const { paddingLeft, paddingRight } = getComputedStyle(block);
  const fixed =
    block.offsetWidth - block.clientWidth + parseFloat(paddingLeft) + parseFloat(paddingRight);
  const grow = growToFit(target, total, blocks.length, fixed);
  if (grow !== null) block.style.flexGrow = String(grow);
};

const narrow = (e: MouseEvent<HTMLElement>) => {
  e.currentTarget.style.flexGrow = '';
};

/** Les degrés de la gamme : pastille d'intervalle, note, nom du degré. */
const Legend: FC = () => {
  const { modeNotes, modeIntervals, palette } = useAppContext();

  return (
    <section className={css.root} aria-label={wording.form.scaleDegrees}>
      {modeIntervals.map((interval, i) => {
        const { bg, fg } = noteColors(interval, palette);
        return (
          <div
            key={interval}
            className={css.degree}
            data-interval={interval}
            onMouseEnter={widen}
            onMouseLeave={narrow}
          >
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
