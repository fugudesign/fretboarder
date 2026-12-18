# Mise à jour automatique de la PWA à l'ouverture

Issue : #21 — milestone « Socle technique ». Reprise du mécanisme d'ohmyradios
(`src/features/install/`, décisions du 2026-10-01 et du 2026-10-14), déjà porté sur nina.fm-website.

## Problème

Après un déploiement, l'app installée continue d'afficher l'ancienne version. Sur iPhone, fermer
l'app ne fait que la passer en arrière-plan : la rouvrir reprend la même page, sans navigation, donc
sans vérification ni nouveau document. Aujourd'hui (`registerType: 'autoUpdate'`, enregistrement
injecté par vite-plugin-pwa), la nouvelle version n'apparaît qu'après un ou deux redémarrages
complets.

## Comportement attendu

- **À chaque ouverture** de l'app installée (lancement, ou retour au premier plan), elle vérifie s'il
  existe une nouvelle version.
- **Écran de lancement** : si la vérification dure plus de **300 ms**, un écran plein écran couvre
  l'app (« Vérification des mises à jour… »). Sur un bon réseau sans mise à jour, l'ouverture reste
  instantanée, sans flash.
- **Deux bornes** :
  - **4 s** pour la recherche, tant qu'aucune version n'est trouvée ; au-delà, l'app s'affiche ;
  - dès qu'une nouvelle version s'installe, l'écran reste jusqu'à ce qu'elle ait pris la main
    (« Installation de la mise à jour… »), au plus **30 s** (installation bloquée).
- **Prise de main** : la page se recharge sous l'écran, dès `controllerchange` ou dès que le nouveau
  worker est `activated` (le premier des deux ; deux `reload()` simultanés ne font qu'une navigation).
  La page rechargée ne revérifie pas.
- **Installation échouée** (worker `redundant`) : l'écran part sans recharger ; la version affichée
  reste et fonctionne.
- **Filet de sécurité** : une version qui a pris la main sans que la page ait pu recharger (borne
  dépassée) est rechargée la prochaine fois que la page est cachée (`visibilitychange` → `hidden`),
  hors de la vue de l'utilisateur.
- **Pas d'écran** dans un onglet de navigateur (le site s'affiche directement), hors connexion, ni à
  la toute première installation (rien à remplacer).

Différence avec ohmyradios : aucune garde « rechargement coûteux ». Il n'y a ni lecture audio longue
ni formulaire ; une note jouée au moment d'un rechargement est sans conséquence.

## Conception

### Service worker (vite-plugin-pwa, `vite.config.ts`)

- `registerType: 'autoUpdate'` conservé : `skipWaiting` + `clientsClaim`, la nouvelle version prend
  la main dès son installation au lieu d'attendre la fermeture de toutes les fenêtres.
- `injectRegister: false` : l'enregistrement devient le nôtre (voir ci-dessous).
- `workbox.cleanupOutdatedCaches: true` (aujourd'hui `false`) : les anciens précaches sont supprimés.
- `devOptions.enabled` passe à `false` : un worker en dev masque les changements et brouille les
  essais du mécanisme. Le test se fait sur `yarn build && yarn preview`.

### Module d'enregistrement (`src/pwa/`)

Portage des fichiers d'ohmyradios, simplifiés (sans `harmless`, sans le lecteur) :

| Fichier           | Rôle                                                                                                                                                             |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `register.ts`     | enregistre `sw.js`, écoute `controllerchange` et `visibilitychange`, lance la vérification au lancement (sauf si la page vient d'un rechargement de mise à jour) |
| `openingCheck.ts` | une ouverture tenue sous l'écran : délai d'affichage 300 ms, bornes 4 s / 30 s, suivi `statechange` du worker en installation, garde propre à chaque ouverture   |
| `updateStep.ts`   | l'étape en cours posée sur `<html data-update="pending                                                                                                           | checking | installing">` |
| `launch.ts`       | script bloquant du `<head>`, recopié dans `index.html` au build                                                                                                  |

Logique pure isolée et testée (Vitest, faux `ServiceWorkerContainer` / `Registration` / worker) :
bornes, ordre `controllerchange`/`activated`, échec d'installation, pas de revérification après
rechargement, rien dans un onglet ni hors connexion.

Appelé depuis `src/main.tsx` après le rendu (`registerServiceWorker()`), hors des tests jsdom.

### Écran de lancement

- Un **script bloquant** en tête de `index.html` décide avant le premier affichage : app installée
  (`display-mode: standalone` ou `navigator.standalone`), une fois par onglet (`sessionStorage`), et
  pose `data-launch` ; `data-update="pending"` si en ligne et déjà contrôlée par un worker. Abandon
  au bout de 10 s quoi qu'il arrive.
- L'écran est du **HTML/CSS statique dans `index.html`** (hors de React) : il couvre la page dès le
  premier affichage, pendant le chargement du bundle, et se retire quand React est monté et que
  `data-update` est retiré.
- Habillage minimal : fond olive `#827717`, picto « le o » en crème, texte de l'étape en Circular.
  Repris par la refonte UI (`docs/specs/refonte-ui.md`).
- Les `apple-touch-startup-image` existants restent l'écran natif d'iOS avant le chargement de la
  page ; à régénérer aux couleurs du nouvel écran pour un enchaînement sans saut (lot refonte).

## Hors périmètre

- Bouton « mettre à jour » ou notification de nouvelle version : le principe est de ne rien demander.
- Accélérer l'installation (précache parallèle, moins de fichiers) : écarté par ohmyradios, Workbox
  installe en série volontairement ; l'écran qui attend règle le problème quelle que soit la durée.

## Revers acceptés

- Sur réseau lent, une ouverture qui trouve une nouvelle version garde l'écran le temps de
  l'installer, jusqu'à 30 s. Sans mise à jour, l'ouverture reste instantanée (≤ 300 ms sans écran,
  au plus 4 s avec).
- Le correctif n'agit qu'à partir du déploiement **qui suit** celui qui le contient : pendant une mise
  à jour, c'est le code de la page déjà affichée qui tourne.

## Vérification

- `yarn verify` (tests unitaires du module).
- Sur appareil (iPhone, app installée) : déployer une version A, puis une version B visiblement
  différente ; rouvrir l'app depuis l'arrière-plan → écran puis version B, sans relancer à la main.
  Puis rouvrir sans déploiement → pas d'écran.
- Dans un onglet de navigateur : aucun écran.

## Tâches

1. Config vite-plugin-pwa (`injectRegister: false`, `cleanupOutdatedCaches`, dev désactivé).
2. Module `src/pwa/` + tests unitaires.
3. Script bloquant et écran de lancement dans `index.html` ; appel dans `main.tsx`.
4. Vérification sur appareil sur deux déploiements successifs.
