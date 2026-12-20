import { FC, ReactNode, useEffect, useRef } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import { CloseIcon } from '../Desktop/icons';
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
 * passer d'un panneau à l'autre ; un voile ferme au toucher, comme Échap et le bouton.
 * Entrée et sortie animées en CSS ; la sortie finie (ou sans animation), `onClosed`.
 */
const Sheet: FC<Props> = ({ title, open, onClose, onClosed, children }) => {
  const { wording } = useAppContext();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!open) return;
    // Sans preventScroll, le focus fait défiler le cadre (overflow: hidden) vers la feuille encore
    // hors champ pendant son entrée : toute l'app glisse avec elle
    dialog.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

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
  }, [open, onClosed]);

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
        <div className={css.head}>
          <h2 id="sheet-title">{title}</h2>
          <button
            type="button"
            className={css.close}
            aria-label={wording.form.close}
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>
        {children}
      </dialog>
    </>
  );
};

export default Sheet;
