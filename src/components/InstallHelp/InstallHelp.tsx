import { FC } from 'react';
import { useAppContext } from 'src/contexts/appContext';
import { useInstallPrompt } from 'src/hooks/useInstallPrompt';
import css from './InstallHelp.module.css';

/** Réglages : comment installer l'app sur iOS ou Android ; rien si elle l'est déjà ou hors mobile. */
const InstallHelp: FC = () => {
  const { wording } = useAppContext();
  const platform = useInstallPrompt();
  if (!platform) return null;

  return (
    <details className={css.root}>
      <summary className={css.summary}>{wording.install.title}</summary>
      <ol className={css.steps}>
        {wording.install[platform].map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </details>
  );
};

export default InstallHelp;
