# FretBoarder

PWA React qui affiche une gamme/mode sur le manche d'un instrument à cordes (guitare, lap steel, basse, ukulélé). Usage principal : pratique de la lap steel. Clic sur une note = son (Tone.js). Préférences persistées en localStorage.

Principes produit : très simple, pas d'usine à gaz ; desktop autant que mobile (portrait et paysage) ; style léger, moderne sans être mainstream.

## Commandes

- `yarn start` : dev (http://localhost:4200)
- `yarn verify` : typecheck + lint + tests — à lancer après tout changement, avant de dire "fait"
- `yarn test` / `yarn typecheck` / `yarn lint` séparément si besoin ciblé ; `yarn build` seulement si on touche au build/PWA
- Passer par `yarn <script>` : non réécrit par rtk, sortie complète. Un `npx eslint`/`npx tsc` direct est filtré par rtk (il a déjà masqué des erreurs) → `rtk proxy npx …`

## Carte du code (lire seulement ce qui concerne la tâche)

- `src/config/` — données métier pures : `notes.ts` (notes avec/sans octave), `modes.ts` (intervalles, modes, couleurs), `tunings.ts`, `necks.ts` (géométrie + accordages par instrument), `wording.ts` (libellés UI)
- `src/lib/` — logique pure testée : `music.ts` (notes d'une corde, `scaleOf`, `noteAt`, `intervalBetween`), `neck.ts` (géométrie frettes/cordes)
- `src/contexts/appContext.tsx` — état global (instrument, accordage, tonique, mode, affichage) + valeurs dérivées mémoïsées (`geometry`, `modeNotes`, `modeIntervals`)
- `src/hooks/useStorage.ts` — useState persisté sous clé fixe ; l'accordage est stocké par id et par instrument (`app-user-tunings`), résolu depuis `NeckConfig.tunings`
- `src/components/Viewer/` — rendu du manche : `Neck` (SVG), `Notes` (pastilles note/intervalle par-dessus)
- `src/components/Desktop/`, `src/components/Mobile/` — les deux cadres (`Layout` choisit selon la largeur) : bandeau, légende, modale Réglages / en-tête, barre d'icônes, panneaux
- `src/components/controls/` — primitives partagées (`Segmented`, `Slider`)
- Types globaux ambiants dans `src/types/*.d.ts` (`Tuning`, `NeckConfig`…)

## Conventions

- TS strict, sans librairie d'UI : éléments natifs (`<select>`, `<dialog>`), CSS Modules (`*.module.css` à côté du composant), thème en variables CSS (`src/theme.css`), imports absolus `src/...`
- Prettier : 100 colonnes, simple quotes
- Commits Conventional Commits (semantic-release sur `main` → CHANGELOG + merge vers `release`) : `feat:` déclenche une version mineure, `fix:` un patch
- Lap steel : notes placées *sur* la frette (barre), pas entre deux frettes (`onFret` de `NeckConfig`, géré dans `src/lib/neck.ts`)
- Logique musicale : la garder dans des fonctions pures testées (`*.test.ts` à côté), pas dans les composants (`src/lib/`)
- Tests : unitaires à côté du fichier ; `src/App.test.tsx` = rendu complet en jsdom (Tone.js mocké), à étendre pour toute régression visible

## Travail économe en tokens

- Ne pas relire tout le projet : partir de la carte ci-dessus, `grep` ciblé, lire par plages de lignes
- Suivi = GitHub Issues (labels `idée`/`feature`/`tech`/`données`/`bug`, milestones « Refonte UI », « Socle technique ») : `gh issue list`, puis `gh issue view N` sur la seule issue traitée — ne pas ré-analyser le code pour retrouver la dette
- Nouvelle idée ou dette découverte → `gh issue create --project FretBoarder` 
- Kanban = projet GitHub « FretBoarder » (fugudesign, n° 5) : colonnes Status À faire / En cours / Fait, bandes par champ Horizon (Maintenant / Ensuite / Plus tard)
  - nouvelle issue : Status « À faire » automatique, Horizon vide → le renseigner (« Plus tard » par défaut, sauf décision de Vincent) ; changer d'horizon est une décision de Vincent ; quand « Maintenant » n'a plus rien à faire, proposer ce qui monte depuis « Ensuite »
  - « En cours » et « Fait » sont automatiques, via le circuit par pull request :
  - une branche par issue (`feat/…`, `fix/…`, `docs/…`), jamais de commit direct sur `main`
  - PR dès le début, avec `Closes #N` dans la description → l’issue passe « En cours »
  - titre de PR en Conventional Commits : fusion par écrasement (`gh pr merge --squash`), le titre devient le message du commit lu par semantic-release
  - fusion → issue fermée → « Fait »
- Grosse feature : spec courte `docs/specs/<feature>.md` liée à l'issue, validée avant d'implémenter
- Une tâche = un objectif ; petits commits ; pas de refactor opportuniste hors périmètre
- Pas de sous-agents sauf demande explicite
