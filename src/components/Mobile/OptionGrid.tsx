import { CSSProperties } from 'react';
import css from './OptionGrid.module.css';

type Props<T extends string> = {
  label: string;
  /** Choix courant ; vide ou hors des options : aucun bouton pressé. */
  value: string;
  options: readonly T[];
  labels: (option: T) => string;
  /** Précision sous le libellé (ex. notes d'un accordage). */
  details?: (option: T) => string;
  onChange: (value: T) => void;
  /** Colonnes de la grille ; 2 par défaut. */
  columns?: number;
  className?: string;
};

/** Choix exclusif des panneaux mobiles : libellé, puis une grille de boutons (`aria-pressed`). */
const OptionGrid = <T extends string>({
  label,
  value,
  options,
  labels,
  details,
  onChange,
  columns = 2,
  className,
}: Props<T>) => (
  <div className={css.field}>
    <span className={css.label}>{label}</span>
    <div
      role="group"
      aria-label={label}
      className={className ? `${css.grid} ${className}` : css.grid}
      style={{ '--cols': columns } as CSSProperties}
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={details ? `${css.option} ${css.detailed}` : css.option}
          aria-pressed={option === value}
          aria-label={details ? `${labels(option)}, ${details(option)}` : undefined}
          onClick={() => onChange(option)}
        >
          {labels(option)}
          {details && <span className={css.details}>{details(option)}</span>}
        </button>
      ))}
    </div>
  </div>
);

export default OptionGrid;
