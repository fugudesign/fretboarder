import { FC, ReactNode, useEffect, useRef } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import { CloseIcon } from '../Desktop/icons';
import css from './Sheet.module.css';

type Props = { title: string; onClose: () => void; children: ReactNode };

/**
 * Panneau en feuille au-dessus de la barre. `<dialog>` non modal : la barre reste cliquable pour
 * passer d'un panneau à l'autre ; un voile ferme au toucher, comme Échap et le bouton.
 */
const Sheet: FC<Props> = ({ title, onClose, children }) => {
  const { wording } = useAppContext();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <>
      <div className={css.scrim} aria-hidden="true" onClick={onClose} />
      <dialog ref={dialog} open className={css.sheet} aria-labelledby="sheet-title" tabIndex={-1}>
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
