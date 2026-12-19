import clsx from 'clsx';
import css from './Segmented.module.css';

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (value: T) => void;
  className?: string;
};

/** Choix exclusif en boutons (`aria-pressed`), sur fond creusé. */
const Segmented = <T extends string>({
  label,
  value,
  options,
  labels,
  onChange,
  className,
}: Props<T>) => (
  <div role="group" aria-label={label} className={clsx(css.root, className)}>
    {options.map((option) => (
      <button
        key={option}
        type="button"
        className={css.option}
        aria-pressed={option === value}
        onClick={() => onChange(option)}
      >
        {labels[option]}
      </button>
    ))}
  </div>
);

export default Segmented;
