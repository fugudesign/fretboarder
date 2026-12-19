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
  const [full, setFull] = useState(false);

  const closePanel = useCallback(() => setPanel(null), []);
  const pickTab = (t: Tab) => {
    setTab(t);
    setPanel(null);
  };
  const toggleFull = () => {
    setFull((f) => !f);
    setPanel(null);
  };
  const onNeck = tab === 'neck';

  return (
    <div className={css.root}>
      <div className={css.stage}>
        {!full && <Header tab={tab} onScale={() => setPanel('scale')} onFullscreen={toggleFull} />}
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
        {panel && (
          <Sheet title={wording.panels[panel]} onClose={closePanel}>
            {panel === 'tools' && <ToolsPanel tab={tab} onTab={pickTab} />}
            {panel === 'instrument' && <InstrumentPanel />}
            {panel === 'scale' && <ScalePanel />}
            {panel === 'legend' && <LegendPanel />}
            {panel === 'display' && <DisplayPanel />}
            {panel === 'settings' && <SettingsPanel />}
          </Sheet>
        )}
      </div>
      {!full && (
        <IconBar panel={panel} onPanel={(p) => setPanel((open) => (open === p ? null : p))} />
      )}
    </div>
  );
};

export default MobileLayout;
