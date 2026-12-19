import clsx from 'clsx';
import { CSSProperties, FC, useLayoutEffect, useRef } from 'react';
import wording from 'src/config/wording';
import { useAppContext } from 'src/contexts/appContext';
import { useScrollEdges } from 'src/hooks/useScrollEdges';
import { mobileNeckSpan, mobileStringGap } from 'src/lib/neck';
import Viewer from '../Viewer/Viewer';
import css from './MobileNeck.module.css';

/**
 * Le manche sur mobile, sans module autour : défile en long (vertical en portrait, horizontal en
 * paysage), fondus sur les bords cachés ; agrandi en plein écran.
 */
const MobileNeck: FC<{ full: boolean }> = ({ full }) => {
  const { layout, lefty, neckLength, neckWidth } = useAppContext();
  const { vertical } = layout;
  const scroller = useRef<HTMLElement>(null);
  const [edges, updateEdges] = useScrollEdges(scroller, vertical);

  // Ouverture sur le sillet : en haut, ou à droite pour un gaucher à l'horizontale
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    el.scrollTop = 0;
    el.scrollLeft = lefty && !vertical ? el.scrollWidth : 0;
    updateEdges();
  }, [lefty, vertical, neckLength, updateEdges]);

  return (
    <div className={clsx(css.root, { [css.vertical]: vertical })}>
      <section
        ref={scroller}
        className={css.scroller}
        aria-label={wording.form.neck}
        onScroll={updateEdges}
        style={
          {
            '--neck-span': `${mobileNeckSpan(neckLength, vertical)}px`,
            '--string-gap': `${mobileStringGap(neckWidth, { vertical, full })}px`,
          } as CSSProperties
        }
      >
        <Viewer />
      </section>
      <div aria-hidden="true" className={clsx(css.fade, css.start, { [css.on]: edges.start })} />
      <div aria-hidden="true" className={clsx(css.fade, css.end, { [css.on]: edges.end })} />
    </div>
  );
};

export default MobileNeck;
