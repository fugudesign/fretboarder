import { FC } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import { Panel, PanelIcon, panels } from './icons';
import css from './IconBar.module.css';

type Props = { panel: Panel | null; onPanel: (panel: Panel) => void };

/** Barre mobile du bas : une icône par panneau, Réglages compris ; le panneau ouvert se referme. */
const IconBar: FC<Props> = ({ panel, onPanel }) => {
  const { wording } = useAppContext();
  return (
    <nav className={css.root} aria-label={wording.form.controls}>
      {panels.map((p) => (
        <button
          key={p}
          type="button"
          className={css.button}
          aria-haspopup="dialog"
          aria-expanded={p === panel}
          aria-label={wording.panels[p]}
          title={wording.panels[p]}
          onClick={() => onPanel(p)}
        >
          <PanelIcon panel={p} />
        </button>
      ))}
    </nav>
  );
};

export default IconBar;
