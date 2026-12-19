import clsx from 'clsx';
import { CSSProperties, FC, useLayoutEffect, useRef } from 'react';
import { displayModes } from 'src/config/displayModes';
import wording from 'src/config/wording';
import { useAppContext } from 'src/contexts/appContext';
import { useScrollEdges } from 'src/hooks/useScrollEdges';
import { neckLengthRange, neckWidthRange, stringGapFor } from 'src/lib/neck';
import Segmented from '../controls/Segmented';
import Slider from '../controls/Slider';
import Viewer from '../Viewer/Viewer';
import css from './NeckPanel.module.css';

/** Bloc du manche : Notes / Intervalles, curseurs Longueur et Largeur, fondus de bord. */
const NeckPanel: FC = () => {
  const { displayMode, setDisplayMode, neckLength, setNeckLength, neckWidth, setNeckWidth, lefty } =
    useAppContext();
  const scroller = useRef<HTMLElement>(null);
  const [edges, updateEdges] = useScrollEdges(scroller);

  // Gaucher : le sillet est à droite, on ouvre sur lui
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = lefty ? el.scrollWidth : 0;
    updateEdges();
  }, [lefty, neckLength, updateEdges]);

  return (
    <div className={css.root}>
      <section
        ref={scroller}
        className={css.scroller}
        aria-label={wording.form.neck}
        onScroll={updateEdges}
        style={
          {
            '--neck-length': `${neckLength}%`,
            '--string-gap': `${stringGapFor(neckWidth)}px`,
          } as CSSProperties
        }
      >
        <Viewer />
      </section>
      <div aria-hidden="true" className={clsx(css.fade, css.start, { [css.on]: edges.start })} />
      <div aria-hidden="true" className={clsx(css.fade, css.end, { [css.on]: edges.end })} />
      <Segmented
        className={css.display}
        label={wording.form.display}
        value={displayMode || 'note'}
        options={displayModes}
        labels={wording.displayMode}
        onChange={setDisplayMode}
      />
      <div role="group" aria-label={wording.form.neckSize} className={css.size}>
        <Slider
          label={wording.form.length}
          ariaLabel={wording.form.neckLength}
          range={neckLengthRange}
          value={neckLength}
          onChange={setNeckLength}
        />
        <Slider
          label={wording.form.width}
          ariaLabel={wording.form.neckWidth}
          range={neckWidthRange}
          value={neckWidth}
          onChange={setNeckWidth}
        />
      </div>
    </div>
  );
};

export default NeckPanel;
