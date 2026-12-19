import { FC, useState } from 'react';
import Banner from './Banner';
import ComingSoon from './ComingSoon';
import { Tab } from './icons';
import Legend from './Legend';
import NeckPanel from './NeckPanel';
import SettingsDialog from './SettingsDialog';
import TabBar from './TabBar';
import css from './DesktopLayout.module.css';

/** Cadre desktop (≥ 1024 px) : docs/specs/refonte-ui.md, mise en page desktop. */
const DesktopLayout: FC = () => {
  // Pas persisté : l'app rouvre sur le manche
  const [tab, setTab] = useState<Tab>('neck');
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className={css.root}>
      <main className={css.main}>
        <Banner tab={tab} />
        {tab === 'neck' ? (
          <>
            <NeckPanel />
            <Legend />
          </>
        ) : (
          <ComingSoon tab={tab} />
        )}
      </main>
      <TabBar tab={tab} onTab={setTab} onSettings={() => setSettingsOpen(true)} />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
};

export default DesktopLayout;
