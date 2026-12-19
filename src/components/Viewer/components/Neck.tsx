import clsx from 'clsx';
import { FC } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import { acrossBox, alongBox } from 'src/lib/neck';
import css from './Neck.module.css';

/** Le bois, les repères, les frettes, les numéros de case et les cordes, dans les deux sens. */
const Neck: FC = () => {
  const { config, layout } = useAppContext();
  const { vertical } = layout;
  const [woodStart, woodEnd] = layout.wood;
  const [spanStart, spanEnd] = layout.stringSpan;

  return (
    <div className={clsx('neck', { [css.vertical]: vertical })} aria-hidden="true">
      <div className={css.wood} style={alongBox(vertical, woodStart, woodEnd - woodStart)} />
      {layout.markers.map(({ x, y }, i) => (
        <div key={`marker-${i}`} className={css.marker} style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
      {layout.frets.map((at, i) => (
        <div
          key={`fret-${i}`}
          className={clsx(css.fret, { [css.nut]: i === 0 })}
          data-fret={i}
          style={alongBox(vertical, at)}
        />
      ))}
      {layout.fretNumbers.map(({ fret, at }) => (
        <div key={`number-${fret}`} className={css.fretNumber} style={alongBox(vertical, at)}>
          {fret}
        </div>
      ))}
      {layout.strings.map((at, i) => (
        <div
          key={`string-${i}`}
          className={css.string}
          style={{
            ...acrossBox(vertical, at),
            ...alongBox(vertical, spanStart, spanEnd - spanStart),
            [vertical ? 'width' : 'height']: config.strings.sizes[i],
          }}
        />
      ))}
    </div>
  );
};

export default Neck;
