import clsx from 'clsx';
import { CSSProperties, FC } from 'react';
import { displayModes } from 'src/config/displayModes';
import { intervalLabels, modes } from 'src/config/modes';
import { neckTypes } from 'src/config/necks';
import { orientations, paletteNames, spacings, themes, woods } from 'src/config/neckSettings';
import { baseNotes } from 'src/config/notes';
import { languages } from 'src/config/wording';
import { useAppContext } from 'src/contexts/appContext';
import { noteColors } from 'src/lib/colors';
import { displayNote, tuningNotes } from 'src/lib/labels';
import { neckLengthRange, neckWidthRange } from 'src/lib/neck';
import Slider from '../controls/Slider';
import { Tab, TabIcon, tabs } from '../Desktop/icons';
import InstallHelp from '../InstallHelp/InstallHelp';
import OptionGrid from './OptionGrid';
import css from './Panels.module.css';

/** Outils : les fonctionnalités ; en choisir une ferme le panneau. */
export const ToolsPanel: FC<{ tab: Tab; onTab: (tab: Tab) => void }> = ({ tab, onTab }) => {
  const { wording } = useAppContext();
  return (
    <div role="group" aria-label={wording.form.features} className={css.tools}>
      {tabs.map((t) => (
        <button
          key={t}
          type="button"
          className={css.tool}
          aria-current={t === tab ? 'page' : undefined}
          onClick={() => onTab(t)}
        >
          <TabIcon tab={t} />
          {wording.tabs[t]}
        </button>
      ))}
    </div>
  );
};

/** Niveau instrument : instrument, accordage, orientation. */
export const InstrumentPanel: FC = () => {
  const { wording, type, setType, tunings, tuning, setTuning, lefty, setLefty } = useAppContext();
  const tuningIds = Object.keys(tunings);
  const tuningId = tuningIds.find((id) => tunings[id].name === tuning.name) ?? '';

  return (
    <>
      <OptionGrid
        label={wording.form.instrument}
        value={type}
        options={neckTypes}
        labels={(t) => wording.instrument[t]}
        onChange={setType}
      />
      <OptionGrid
        label={wording.form.tuning}
        value={tuningId}
        options={tuningIds}
        labels={(id) => tunings[id].name}
        details={(id) => tuningNotes(tunings[id].notes)}
        onChange={(id) => setTuning(tunings[id])}
      />
      <OptionGrid
        label={wording.form.orientation}
        value={lefty ? 'left' : 'right'}
        options={orientations}
        labels={(o) => wording.orientation[o]}
        onChange={(o) => setLefty(o === 'left')}
      />
    </>
  );
};

/** Niveau musique : tonique, gamme. */
export const ScalePanel: FC = () => {
  const { wording, tonic, setTonic, mode, setMode } = useAppContext();

  return (
    <>
      <OptionGrid
        label={wording.form.tonic}
        value={tonic}
        options={baseNotes}
        labels={displayNote}
        onChange={setTonic}
        columns={6}
      />
      <OptionGrid
        label={wording.form.scale}
        value={mode}
        options={modes}
        labels={(m) => wording.modes[m]}
        onChange={setMode}
        columns={1}
        className={css.modes}
      />
    </>
  );
};

/** Les degrés de la gamme : pastille d'intervalle, note, nom du degré. */
export const LegendPanel: FC = () => {
  const { wording, modeNotes, modeIntervals, palette } = useAppContext();

  return (
    <ul className={css.legend} aria-label={wording.form.scaleDegrees}>
      {modeIntervals.map((interval, i) => {
        const { bg, fg } = noteColors(interval, palette);
        return (
          <li key={interval} className={css.degree} data-interval={interval}>
            <span
              className={clsx(css.mark, { [css.tonic]: interval === 'T' })}
              style={{ '--note-bg': bg, '--note-fg': fg } as CSSProperties}
            >
              {intervalLabels[interval]}
            </span>
            <span className={css.note}>{displayNote(modeNotes[i])}</span>
            <span className={css.name}>{wording.intervals[interval]}</span>
          </li>
        );
      })}
    </ul>
  );
};

/** Affichage : notes ou intervalles, largeur et longueur du manche. */
export const DisplayPanel: FC = () => {
  const {
    wording,
    displayMode,
    setDisplayMode,
    neckLength,
    setNeckLength,
    neckWidth,
    setNeckWidth,
  } = useAppContext();

  return (
    <>
      <OptionGrid
        label={wording.form.show}
        value={displayMode || 'note'}
        options={displayModes}
        labels={(d) => wording.displayMode[d]}
        onChange={setDisplayMode}
      />
      <Slider
        stacked
        label={wording.form.neckWidth}
        ariaLabel={wording.form.neckWidth}
        range={neckWidthRange}
        value={neckWidth}
        onChange={setNeckWidth}
      />
      <Slider
        stacked
        label={wording.form.neckLength}
        ariaLabel={wording.form.neckLength}
        range={neckLengthRange}
        value={neckLength}
        onChange={setNeckLength}
      />
    </>
  );
};

/** Réglages : langue, thème, couleurs des notes, bois, espacement des frettes, installation (modale sur desktop). */
export const SettingsPanel: FC = () => {
  const {
    wording,
    language,
    setLanguage,
    theme,
    setTheme,
    palette,
    setPalette,
    wood,
    setWood,
    spacing,
    setSpacing,
  } = useAppContext();

  return (
    <>
      <OptionGrid
        label={wording.form.language}
        value={language}
        options={languages}
        labels={(l) => wording.language[l]}
        onChange={setLanguage}
      />
      <OptionGrid
        label={wording.form.theme}
        value={theme}
        options={themes}
        labels={(t) => wording.theme[t]}
        onChange={setTheme}
      />
      <OptionGrid
        label={wording.form.palette}
        value={palette}
        options={paletteNames}
        labels={(p) => wording.palette[p]}
        onChange={setPalette}
      />
      <OptionGrid
        label={wording.form.wood}
        value={wood}
        options={woods}
        labels={(w) => wording.wood[w]}
        onChange={setWood}
        columns={3}
      />
      <OptionGrid
        label={wording.form.spacing}
        value={spacing}
        options={spacings}
        labels={(s) => wording.spacing[s]}
        onChange={setSpacing}
      />
      <InstallHelp />
    </>
  );
};
