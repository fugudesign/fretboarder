import { FC, useCallback, useState } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import ComingSoon from '../Desktop/ComingSoon';
import { Tab } from '../Desktop/icons';
import Header from './Header';
import IconBar from './IconBar';
import { FullscreenIcon, Panel } from './icons';
import MobileNeck from './MobileNeck';
import {
  DisplayPanel,
  InstrumentPanel,
  LegendPanel,
  ScalePanel,
  SettingsPanel,
  ToolsPanel,
} from './Panels';
import Sheet from './Sheet';
import css from './MobileLayout.module.css';

/** Cadre mobile (< 1024 px), portrait et paysage : docs/specs/refonte-ui.md, mise en page mobile. */
const MobileLayout: FC = () => {
  const { wording } = useAppContext();
  // Pas persistés : l'app rouvre sur le manche, panneaux fermés
  const [tab, setTab] = useState<Tab>('neck');
  const [panel, setPanel] = useState<Panel | null>(null);
  // Panneau affiché : reste monté après la fermeture le temps de l'animation de sortie
  const [shown, setShown] = useState<Panel | null>(null);
  const [full, setFull] = useState(false);

  const openPanel = (p: Panel) => {
    setPanel(p);
    setShown(p);
  };
  const closePanel = useCallback(() => setPanel(null), []);
  const unmountPanel = useCallback(() => setShown(null), []);
  const pickTab = (t: Tab) => {
    setTab(t);
    closePanel();
  };
  const toggleFull = () => {
    setFull((f) => !f);
    closePanel();
  };
  const onNeck = tab === 'neck';

  return (
    <div className={css.root}>
      <div className={css.stage}>
        {!full && <Header tab={tab} onScale={() => openPanel('scale')} onFullscreen={toggleFull} />}
        {onNeck ? <MobileNeck full={full} /> : <ComingSoon tab={tab} />}
        {full && (
          <button
            type="button"
            className={css.exit}
            aria-label={wording.form.exitFullscreen}
            title={wording.form.exitFullscreen}
            onClick={toggleFull}
          >
            <FullscreenIcon exit />
          </button>
        )}
        {shown && (
          <Sheet
            title={wording.panels[shown]}
            open={panel !== null}
            onClose={closePanel}
            onClosed={unmountPanel}
          >
            {shown === 'tools' && <ToolsPanel tab={tab} onTab={pickTab} />}
            {shown === 'instrument' && <InstrumentPanel />}
            {shown === 'scale' && <ScalePanel />}
            {shown === 'legend' && <LegendPanel />}
            {shown === 'display' && <DisplayPanel />}
            {shown === 'settings' && <SettingsPanel />}
          </Sheet>
        )}
      </div>
      {!full && (
        <IconBar panel={panel} onPanel={(p) => (p === panel ? closePanel() : openPanel(p))} />
      )}
    </div>
  );
};

export default MobileLayout;
