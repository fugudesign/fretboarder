import { FC } from 'react';
import { orientations, paletteNames, spacings, woods } from 'src/config/neckSettings';
import wording from 'src/config/wording';
import { useAppContext } from 'src/contexts/appContext';
import css from './NeckSettingsControl.module.css';

type SettingProps<T extends string> = {
  label: string;
  value: T;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (value: T) => void;
};

const Setting = <T extends string>({
  label,
  value,
  options,
  labels,
  onChange,
}: SettingProps<T>) => (
  <select
    className={css.select}
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value as T)}
  >
    {options.map((option) => (
      <option key={option} value={option}>
        {labels[option]}
      </option>
    ))}
  </select>
);

/**
 * Réglages du rendu du manche. Provisoire : au lot 3 de la refonte, l'orientation rejoint le
 * bandeau, le reste la modale Réglages.
 */
const NeckSettingsControl: FC = () => {
  const { lefty, setLefty, wood, setWood, spacing, setSpacing, palette, setPalette } =
    useAppContext();

  return (
    <div className={css.root}>
      <Setting
        label={wording.form.orientation}
        value={lefty ? 'left' : 'right'}
        options={orientations}
        labels={wording.orientation}
        onChange={(o) => setLefty(o === 'left')}
      />
      <Setting
        label={wording.form.wood}
        value={wood}
        options={woods}
        labels={wording.wood}
        onChange={setWood}
      />
      <Setting
        label={wording.form.spacing}
        value={spacing}
        options={spacings}
        labels={wording.spacing}
        onChange={setSpacing}
      />
      <Setting
        label={wording.form.palette}
        value={palette}
        options={paletteNames}
        labels={wording.palette}
        onChange={setPalette}
      />
    </div>
  );
};

export default NeckSettingsControl;
