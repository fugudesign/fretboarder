import { installedApp, reload } from './launch';
import { checkAtOpening, type Versions } from './openingCheck';
import { announce } from './updateStep';

/**
 * Enregistre le service worker, et apporte une nouvelle version à l'app installée dès son ouverture
 * (docs/specs/pwa-update.md, repris d'ohmyradios).
 *
 * La nouvelle version prend la main dès son installation (`skipWaiting`, `clientsClaim`), mais cela
 * ne remplace pas la page affichée. Sur iPhone, fermer l'app ne fait que la passer en arrière-plan :
 * la rouvrir reprend la même page, sans navigation. D'où :
 *
 * - chaque retour au premier plan vérifie s'il existe une mise à jour, l'app installée tenue sous
 *   l'écran de lancement jusqu'à ce que la nouvelle version ait pris la main ;
 * - une version qui a pris la main sans que la page ait pu recharger la recharge la prochaine fois
 *   qu'elle est cachée, hors de la vue de l'utilisateur.
 */
export function registerServiceWorker(url = 'sw.js'): void {
  if (!('serviceWorker' in navigator)) return;
  const container = navigator.serviceWorker;

  // Aucune version active : c'est la toute première installation, dont la prise de main ne change
  // rien à l'écran. Seule celle-là est ignorée.
  let firstInstall = false;
  const versions: Versions = { updated: false, checking: false };

  container.addEventListener('controllerchange', () => {
    if (firstInstall) {
      firstInstall = false;
      return;
    }
    versions.updated = true;
    if (versions.checking || document.visibilityState === 'hidden') reload();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForUpdate(container, versions).catch(() => {});
    else if (versions.updated) reload();
  });

  // Enregistré seulement une fois cela connu, pour que l'installation ne passe pas avant.
  void container
    .getRegistration()
    .then((registration) => {
      firstInstall = !registration?.active;
    })
    .catch(() => {})
    .then(() => container.register(url))
    // Un lancement est une ouverture, sauf le rechargement qui apporte une nouvelle version.
    .then(() => (reloaded() ? undefined : checkForUpdate(container, versions)))
    .catch(() => {})
    // Aucune vérification ne tient l'ouverture : le lancement n'a plus à attendre.
    .then(() => {
      if (!versions.checking && document.documentElement.dataset.update === 'pending') {
        announce(null);
      }
    });
}

/** Chaque ouverture cherche une mise à jour ; l'app installée l'attend. */
async function checkForUpdate(container: ServiceWorkerContainer, versions: Versions) {
  const registration = await container.getRegistration();
  if (!registration?.active || versions.checking) return;
  if (installedApp() && navigator.onLine) await checkAtOpening(registration, versions);
  // Hors connexion, la vérification échoue : le prochain retour au premier plan réessaie.
  else await registration.update();
}

function reloaded(): boolean {
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return navigation?.type === 'reload';
}
