import clsx from 'clsx';
import { FC } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import css from './Neck.module.css';

/** Le bois, les repères, les frettes, les numéros de case et les cordes (horizontal). */
const Neck: FC = () => {
  const { config, layout } = useAppContext();
  const [woodStart, woodEnd] = layout.wood;
  const [spanStart, spanEnd] = layout.stringSpan;

  return (
    <div className="neck" aria-hidden="true">
      <div
        className={css.wood}
        style={{ left: `${woodStart}%`, width: `${woodEnd - woodStart}%` }}
      />
      {layout.markers.map(({ x, y }, i) => (
        <div key={`marker-${i}`} className={css.marker} style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
      {layout.frets.map((at, i) => (
        <div
          key={`fret-${i}`}
          className={clsx(css.fret, { [css.nut]: i === 0 })}
          data-fret={i}
          style={{ left: `${at}%` }}
        />
      ))}
      {layout.fretNumbers.map(({ fret, at }) => (
        <div key={`number-${fret}`} className={css.fretNumber} style={{ left: `${at}%` }}>
          {fret}
        </div>
      ))}
      {layout.strings.map((at, i) => (
        <div
          key={`string-${i}`}
          className={css.string}
          style={{
            top: `${at}%`,
            left: `${spanStart}%`,
            width: `${spanEnd - spanStart}%`,
            height: config.strings.sizes[i],
          }}
        />
      ))}
    </div>
  );
};

export default Neck;
