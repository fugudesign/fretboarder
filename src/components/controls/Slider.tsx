import clsx from 'clsx';
import { CSSProperties, FC } from 'react';
import css from './Slider.module.css';

type Range = { min: number; max: number; step: number };

/** Curseur libellé, piste remplie jusqu'à la valeur ; `stacked` : libellé au-dessus. */
const Slider: FC<{
  label: string;
  ariaLabel: string;
  range: Range;
  value: number;
  onChange: (value: number) => void;
  stacked?: boolean;
}> = ({ label, ariaLabel, range, value, onChange, stacked }) => (
  <label className={clsx(css.slider, { [css.stacked]: stacked })}>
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

export default Slider;
