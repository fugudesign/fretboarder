import { FC, ReactNode, useEffect, useRef } from 'react';
import { paletteNames, spacings, themes, woods } from 'src/config/neckSettings';
import { languages } from 'src/config/wording';
import { useAppContext } from 'src/contexts/appContext';
import Segmented from '../controls/Segmented';
import InstallHelp from '../InstallHelp/InstallHelp';
import { CloseIcon } from './icons';
import css from './SettingsDialog.module.css';

const Row: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div className={css.row}>
    <span>{label}</span>
    {children}
  </div>
);

type Props = { open: boolean; onClose: () => void };

/** Modale Réglages : langue, thème, couleurs des notes, bois, espacement des frettes, installation. */
const SettingsDialog: FC<Props> = ({ open, onClose }) => {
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
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    // Le clic sur le fond double la touche Échap, que <dialog> gère nativement
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialog}
      className={css.root}
      aria-labelledby="settings-title"
      onClose={onClose}
      // Clic sur le fond (hors de la boîte) : fermeture
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={css.box}>
        <div className={css.head}>
          <h2 id="settings-title">{wording.form.settings}</h2>
          <button
            type="button"
            className={css.close}
            aria-label={wording.form.close}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>
        <Row label={wording.form.language}>
          <Segmented
            label={wording.form.language}
            value={language}
            options={languages}
            labels={wording.language}
            onChange={setLanguage}
          />
        </Row>
        <Row label={wording.form.theme}>
          <Segmented
            label={wording.form.theme}
            value={theme}
            options={themes}
            labels={wording.theme}
            onChange={setTheme}
          />
        </Row>
        <Row label={wording.form.palette}>
          <Segmented
            label={wording.form.palette}
            value={palette}
            options={paletteNames}
            labels={wording.palette}
            onChange={setPalette}
          />
        </Row>
        <Row label={wording.form.wood}>
          <Segmented
            label={wording.form.wood}
            value={wood}
            options={woods}
            labels={wording.wood}
            onChange={setWood}
          />
        </Row>
        <Row label={wording.form.spacing}>
          <Segmented
            label={wording.form.spacing}
            value={spacing}
            options={spacings}
            labels={wording.spacing}
            onChange={setSpacing}
          />
        </Row>
        <InstallHelp />
      </div>
    </dialog>
  );
};

export default SettingsDialog;
