/**
 * L'écran de lancement de l'app installée (repris d'ohmyradios et de nina.fm-website).
 *
 * Un script bloquant du `<head>` (injecté au build par `vite.config.ts`) décide avant le premier
 * affichage : il pose `data-launch` sur `<html>`, et l'écran, en HTML statique dans `index.html`,
 * couvre la page jusqu'au montage de React (`land`). Une fois par onglet : l'app rouverte depuis
 * l'arrière-plan reprend sa page sans nouveau document. Le rechargement qui apporte une nouvelle
 * version oublie la marque (`reload`) : il rouvre sur l'écran de lancement.
 *
 * `data-update="pending"` fait attendre l'écran dès ici, avant que `register.ts`, chargé plus
 * tard, n'ait pu le dire.
 */

/** La marque de l'onglet, dans `sessionStorage`. */
export const LAUNCHED = 'fretboarder-launched';

/** Sans app montée au bout de ce délai, l'écran laisse voir la page telle qu'elle est. */
export const GIVE_UP_MS = 10000;

export interface LaunchPage {
  root: HTMLElement;
  /** Ouverte depuis l'écran d'accueil, pas dans un onglet. */
  installed: boolean;
  session: Pick<Storage, 'getItem' | 'setItem'>;
  online: boolean;
  /** Un service worker sert déjà la page : il peut exister une version plus récente. */
  controlled: boolean;
  later: (then: () => void, milliseconds: number) => void;
}

/** Recopiée dans la page : ne lit que ses paramètres. */
export function launch(page: LaunchPage, mark: string, giveUp: number): void {
  if (!page.installed || page.session.getItem(mark)) return;
  page.session.setItem(mark, '1');
  const root = page.root;
  root.dataset.launch = '';
  if (page.online && page.controlled) root.dataset.update = 'pending';
  page.later(function () {
    delete root.dataset.launch;
    if (root.dataset.update === 'pending') delete root.dataset.update;
  }, giveUp);
}

/** Le script de la page. Une erreur (stockage refusé) laisse la page sans écran, jamais sans page. */
export function launchScript(): string {
  const page = `{
  root: document.documentElement,
  installed: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  session: sessionStorage,
  online: navigator.onLine,
  controlled: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
  later: function (then, milliseconds) { setTimeout(then, milliseconds) }
}`;
  const call = `(${String(launch)})(${page}, ${JSON.stringify(LAUNCHED)}, ${GIVE_UP_MS});`;
  return `(function () {\ntry {\n${call}\n} catch (_error) {}\n})()`;
}

/**
 * Retire l'écran une fois l'app montée, dès qu'aucune vérification de mise à jour ne le tient.
 * À appeler après le premier rendu.
 */
export function land(root = document.documentElement): void {
  if (!('launch' in root.dataset)) return;
  const tryLand = () => {
    if ('update' in root.dataset) return false;
    delete root.dataset.launch;
    return true;
  };
  if (tryLand()) return;
  const observer = new MutationObserver(() => {
    if (tryLand() || !('launch' in root.dataset)) observer.disconnect();
  });
  observer.observe(root, { attributes: true, attributeFilter: ['data-update', 'data-launch'] });
}

/** Ouverte depuis l'écran d'accueil, pas dans un onglet. */
export function installedApp(): boolean {
  const standalone =
    typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches;
  return standalone || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** Recharge sur la nouvelle version, sous l'écran de lancement (la marque de l'onglet oubliée). */
export function reload(): void {
  try {
    sessionStorage.removeItem(LAUNCHED);
  } catch {
    // stockage refusé : le rechargement se fait sans écran
  }
  location.reload();
}
