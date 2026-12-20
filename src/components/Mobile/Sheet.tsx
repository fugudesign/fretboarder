import clsx from 'clsx';
import { FC, ReactNode, useEffect, useRef } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import { useDragToDismiss } from 'src/hooks/useDragToDismiss';
import { useScrollEdges } from 'src/hooks/useScrollEdges';
import css from './Sheet.module.css';

type Props = {
  title: string;
  /** Faux : la feuille joue sa sortie, puis `onClosed` la démonte */
  open: boolean;
  onClose: () => void;
  onClosed: () => void;
  children: ReactNode;
};

/**
 * Panneau en feuille au-dessus de la barre. `<dialog>` non modal : la barre reste cliquable pour
 * passer d'un panneau à l'autre ; on la ferme en la tirant par sa poignée (ou en touchant celle-ci),
 * par le voile ou Échap.
 * Entrée et sortie animées en CSS ; la sortie finie (ou sans animation), `onClosed`.
 */
const Sheet: FC<Props> = ({ title, open, onClose, onClosed, children }) => {
  const { wording } = useAppContext();
  const { ref: dialog, handlers, dragged, reset } = useDragToDismiss<HTMLDialogElement>(onClose);
  const body = useRef<HTMLDivElement>(null);
  const [edges, updateEdges] = useScrollEdges(body, true);

  // Après chaque rendu : changer de panneau ou d'option change la hauteur du contenu
  useEffect(updateEdges);

  useEffect(() => {
    if (!open) return;
    reset();
    // Sans preventScroll, le focus fait défiler le cadre (overflow: hidden) vers la feuille encore
    // hors champ pendant son entrée : toute l'app glisse avec elle
    dialog.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, dialog, reset]);

  useEffect(() => {
    if (open) return;
    // getAnimations absent (jsdom) ou vide (mouvement réduit) : fermeture immédiate
    const animations = dialog.current?.getAnimations?.() ?? [];
    if (!animations.length) return onClosed();
    // Rouverte pendant la sortie : l'animation est annulée, sa promesse rejetée
    let cancelled = false;
    Promise.all(animations.map((a) => a.finished))
      .then(() => !cancelled && onClosed())
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [open, onClosed, dialog]);

  const state = open ? 'open' : 'closing';
  return (
    <>
      <div className={css.scrim} data-state={state} aria-hidden="true" onClick={onClose} />
      <dialog
        ref={dialog}
        open
        className={css.sheet}
        data-state={state}
        aria-labelledby="sheet-title"
        tabIndex={-1}
      >
        <div className={css.head} {...handlers}>
          <button
            type="button"
            className={css.grabber}
            aria-label={wording.form.close}
            onClick={() => !dragged() && onClose()}
          />
          <h2 id="sheet-title">{title}</h2>
        </div>
        <div className={css.content}>
          <div ref={body} className={css.body} onScroll={updateEdges}>
            {children}
          </div>
          <div aria-hidden="true" className={clsx(css.fade, css.top, { [css.on]: edges.start })} />
          <div aria-hidden="true" className={clsx(css.fade, css.bottom, { [css.on]: edges.end })} />
        </div>
      </dialog>
    </>
  );
};

export default Sheet;
