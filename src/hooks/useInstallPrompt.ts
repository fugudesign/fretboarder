import { installPlatform } from 'src/lib/install';
import { installedApp } from 'src/pwa/launch';

// Fixe pour la durée de vie de la page : calculé une fois
const platform = installPlatform({
  userAgent: navigator.userAgent,
  maxTouchPoints: navigator.maxTouchPoints ?? 0,
  standalone: installedApp(),
});

/** Plateforme dont afficher les instructions d'installation, `null` si sans objet. */
export const useInstallPrompt = () => platform;
