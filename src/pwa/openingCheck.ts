import { reload } from './launch';
import { announce } from './updateStep';

/**
 * La vérification de mise à jour à l'ouverture de l'app installée, tenue sous l'écran de
 * lancement (docs/specs/pwa-update.md, repris d'ohmyradios).
 */

/** L'étape ne se montre qu'au-delà de ce délai : pas de flash quand le réseau répond vite. */
export const SHOW_DELAY_MS = 300;

/**
 * Au-delà, une recherche qui n'a encore rien trouvé laisse place à l'app ; une version trouvée
 * plus tard arrive par le rechargement en arrière-plan.
 */
export const CHECK_TIMEOUT_MS = 4000;

/**
 * Au-delà, une nouvelle version encore en installation laisse place à l'app de la même façon.
 * L'installation télécharge tout le précache, un fichier à la fois (choix de Workbox) : sur un
 * téléphone, bien plus que 4 s. Seule une installation bloquée atteint cette borne.
 */
export const INSTALL_TIMEOUT_MS = 30000;

/** Ce que l'enregistrement sait des versions (`register.ts`), partagé avec la vérification. */
export interface Versions {
  /** Une nouvelle version a pris la main sur cette page. */
  updated: boolean;
  /** Une vérification tient l'app sous l'écran de lancement. */
  checking: boolean;
}

/**
 * Une ouverture tenue sous l'écran jusqu'à `done` : son étape ne se montre qu'après un délai, et
 * elle cède après une échéance. Propre à cette ouverture : rien de ce qu'elle laisse derrière elle
 * (une minuterie, l'état d'un worker) ne peut terminer la suivante.
 */
function holdOpening(versions: Versions) {
  let open = true;
  let worker: ServiceWorker | null = null;
  let shown = false;
  const show = setTimeout(() => {
    shown = true;
    announce(worker ? 'installing' : 'checking');
  }, SHOW_DELAY_MS);
  let deadline = setTimeout(done, CHECK_TIMEOUT_MS);

  function done() {
    if (!open) return;
    open = false;
    versions.checking = false;
    clearTimeout(show);
    clearTimeout(deadline);
    worker?.removeEventListener('statechange', settle);
    announce(null);
  }

  /** Termine l'ouverture une fois la nouvelle version en place, ou son installation échouée. */
  function settle() {
    if (!open || !worker) return;
    // En place : le rechargement passe par elle, que `controllerchange` soit venu ou non.
    if (worker.state === 'activated') {
      versions.updated = true;
      return reload();
    }
    // Installation échouée : la version affichée reste, et fonctionne.
    if (worker.state === 'redundant') done();
  }

  return {
    done,
    isOpen: () => open,
    /** Tient l'écran jusqu'à ce que la nouvelle version en installation prenne la main. */
    wait(installing: ServiceWorker) {
      worker = installing;
      if (shown) announce('installing');
      clearTimeout(deadline);
      deadline = setTimeout(done, INSTALL_TIMEOUT_MS);
      worker.addEventListener('statechange', settle);
      settle();
    },
  };
}

/** Vérifie s'il existe une mise à jour à l'ouverture, l'app tenue sous l'écran de lancement. */
export async function checkAtOpening(
  registration: ServiceWorkerRegistration,
  versions: Versions
): Promise<void> {
  if (versions.updated) {
    // Une nouvelle version a pris la main pendant que la page ne pouvait pas recharger.
    announce('installing');
    return reload();
  }
  versions.checking = true;
  // Tenue, pas encore montrée : le lancement l'attend quand même.
  announce('pending');
  const opening = holdOpening(versions);
  try {
    // Au lancement, le navigateur installe peut-être déjà une version trouvée de lui-même : une
    // demande faite maintenant risquerait de n'avoir de réponse qu'une fois celle-ci installée.
    if (!registration.installing) await registration.update();
    // Déjà finie : l'écran a cédé pendant une recherche lente.
    if (!opening.isOpen()) return;
    const worker = registration.installing ?? registration.waiting;
    // Aucune en installation : rien de nouveau, ou une version qui a pris la main pendant la
    // recherche, dont l'écran couvre le rechargement.
    if (!worker) return versions.updated ? reload() : opening.done();
    opening.wait(worker);
  } catch {
    opening.done();
  }
}
