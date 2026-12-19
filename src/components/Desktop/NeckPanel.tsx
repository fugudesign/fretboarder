import clsx from 'clsx';
import {
  CSSProperties,
  FC,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { displayModes } from 'src/config/displayModes';
import wording from 'src/config/wording';
import { useAppContext } from 'src/contexts/appContext';
import { neckLengthRange, neckWidthRange, stringGapFor } from 'src/lib/neck';
import Segmented from '../controls/Segmented';
import Viewer from '../Viewer/Viewer';
import css from './NeckPanel.module.css';

type Range = { min: number; max: number; step: number };

const Slider: FC<{
  label: string;
  ariaLabel: string;
  range: Range;
  value: number;
  onChange: (value: number) => void;
}> = ({ label, ariaLabel, range, value, onChange }) => (
  <label className={css.slider}>
    {label}
    <input
      type="range"
      aria-label={ariaLabel}
      min={range.min}
      max={range.max}
      step={range.step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={
        { '--p': `${((value - range.min) / (range.max - range.min)) * 100}%` } as CSSProperties
      }
    />
  </label>
);

/** Bords du manche cachés par le défilement : un fondu de chaque côté concerné. */
const useOverflow = (ref: React.RefObject<HTMLElement | null>) => {
  const [edges, setEdges] = useState({ start: false, end: false });
  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft > 1;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [ref, update]);

  return [edges, update] as const;
};

/** Bloc du manche : Notes / Intervalles, curseurs Longueur et Largeur, fondus de bord. */
const NeckPanel: FC = () => {
  const { displayMode, setDisplayMode, neckLength, setNeckLength, neckWidth, setNeckWidth, lefty } =
    useAppContext();
  const scroller = useRef<HTMLElement>(null);
  const [edges, updateEdges] = useOverflow(scroller);

  // Gaucher : le sillet est à droite, on ouvre sur lui
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = lefty ? el.scrollWidth : 0;
    updateEdges();
  }, [lefty, neckLength, updateEdges]);

  return (
    <div className={css.root}>
      <section
        ref={scroller}
        className={css.scroller}
        aria-label={wording.form.neck}
        onScroll={updateEdges}
        style={
          {
            '--neck-length': `${neckLength}%`,
            '--string-gap': `${stringGapFor(neckWidth)}px`,
          } as CSSProperties
        }
      >
        <Viewer />
      </section>
      <div aria-hidden="true" className={clsx(css.fade, css.start, { [css.on]: edges.start })} />
      <div aria-hidden="true" className={clsx(css.fade, css.end, { [css.on]: edges.end })} />
      <Segmented
        className={css.display}
        label={wording.form.display}
        value={displayMode || 'note'}
        options={displayModes}
        labels={wording.displayMode}
        onChange={setDisplayMode}
      />
      <div role="group" aria-label={wording.form.neckSize} className={css.size}>
        <Slider
          label={wording.form.length}
          ariaLabel={wording.form.neckLength}
          range={neckLengthRange}
          value={neckLength}
          onChange={setNeckLength}
        />
        <Slider
          label={wording.form.width}
          ariaLabel={wording.form.neckWidth}
          range={neckWidthRange}
          value={neckWidth}
          onChange={setNeckWidth}
        />
      </div>
    </div>
  );
};

export default NeckPanel;
