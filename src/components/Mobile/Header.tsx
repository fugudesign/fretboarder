import { FC } from 'react';
import wording from 'src/config/wording';
import { useAppContext } from 'src/contexts/appContext';
import { scaleTitle } from 'src/lib/labels';
import { Tab } from '../Desktop/icons';
import Logo from '../Desktop/Logo';
import { FullscreenIcon } from './icons';
import css from './Header.module.css';

type Props = { tab: Tab; onScale: () => void; onFullscreen: () => void };

/**
 * En-tête mobile : picto, titre de la gamme et « instrument · accordage » dessous (ouvre le panneau
 * Gamme), bouton plein écran. Hors du manche : le nom de la fonctionnalité.
 */
const Header: FC<Props> = ({ tab, onScale, onFullscreen }) => {
  const { type, tuning, lefty, tonic, mode } = useAppContext();

  return (
    <header className={css.root}>
      <Logo className={css.logo} />
      {tab === 'neck' ? (
        <>
          {/* Le titre ouvre le panneau Gamme : un bouton dans le titre, pas l'inverse */}
          <h1 className={css.heading}>
            <button type="button" className={css.caption} aria-haspopup="dialog" onClick={onScale}>
              <span className={css.title}>{scaleTitle(tonic, mode)}</span>
              <span className={css.sub}>
                {[wording.instrument[type], tuning.name, lefty && wording.orientation.left]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </button>
          </h1>
          <button
            type="button"
            className={css.full}
            aria-label={wording.form.fullscreen}
            title={wording.form.fullscreen}
            onClick={onFullscreen}
          >
            <FullscreenIcon />
          </button>
        </>
      ) : (
        <h1 className={css.title}>{wording.tabs[tab]}</h1>
      )}
    </header>
  );
};

export default Header;
