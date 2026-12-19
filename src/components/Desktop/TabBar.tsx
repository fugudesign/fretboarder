import { FC } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import { GearIcon, Tab, TabIcon, tabs } from './icons';
import Logo from './Logo';
import css from './TabBar.module.css';

type Props = { tab: Tab; onTab: (tab: Tab) => void; onSettings: () => void };

/** Barre d'onglets du bas : logo, fonctionnalités, réglages. */
const TabBar: FC<Props> = ({ tab, onTab, onSettings }) => {
  const { wording } = useAppContext();
  return (
    <nav className={css.root} aria-label={wording.form.features}>
      <Logo className={css.logo} />
      {tabs.map((t) => (
        <button
          key={t}
          type="button"
          className={css.tab}
          aria-current={t === tab ? 'page' : undefined}
          onClick={() => onTab(t)}
        >
          <TabIcon tab={t} />
          <span>{wording.tabs[t]}</span>
        </button>
      ))}
      <button
        type="button"
        className={css.settings}
        aria-haspopup="dialog"
        aria-label={wording.form.settings}
        title={wording.form.settings}
        onClick={onSettings}
      >
        <GearIcon />
      </button>
    </nav>
  );
};

export default TabBar;
