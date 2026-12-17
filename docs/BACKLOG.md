# Backlog

Constats de l'audit du 2026-12-17. Cocher ce qui est fait, ajouter ce qui est découvert.

## Fait (mise en place du harnais)

- [x] ESLint cassé (config `@nrwl/nx` sans les paquets) → config standard TS/React/hooks/a11y
- [x] Vitest activé + scripts `test`, `typecheck`, `lint`, `verify`
- [x] Tests des données métier : `src/config/config.test.ts`
- [x] 3 erreurs TS corrigées, dont un bug : `ScaleSchema.getNote` cherchait la tonique dans les notes avec octave (index -1 → mauvaises notes affichées sous le schéma)
- [x] `key` manquant dans `TuningControl`

## Données à vérifier (avis de Vincent nécessaire)

- [ ] Lap steel `D6` : `['D3','A3','D3','F#3','B4','D4']` — D3 en double et B4 une octave trop haut ?
- [ ] Lap steel `D7` : `['D3','C4','D4','F#4','A4','D5']` — à confirmer
- [ ] `wording.ts` / nom de mode `myxolidian` (orthographe : mixolydian)

## Technique

- [ ] CI : aucune vérification avant release → ajouter un job `yarn verify` (et build) avant semantic-release
- [ ] Logique musicale dans les composants (`ScaleString`, `ScaleSchema`, `appContext.modeNotes`) → extraire dans `src/lib/` (fonctions pures testées) : notes d'une corde, intervalle d'une note, notes d'un mode
- [ ] `useStorage` fragile : réécrit la valeur au montage ; au changement d'instrument, un rendu avec l'accordage de l'ancien instrument ; `setValue` écrit sur une clé possiblement périmée
- [ ] `useGuitarConfig` n'est pas un hook → renommer/déplacer (`getNeckGeometry`), mémoïser
- [ ] Code mort : `src/utils/functions.ts`, `markers` dans `Neck.tsx`, dépendance `compare-versions`, `.env` (Netlify), `App.processUpdates` (vide le localStorage si `app-version`)
- [ ] `AppContextProps` en `any`, `tunings` typés via `as Tunings` (perd les clés)
- [ ] Synth Tone.js créé au chargement du module (`ScaleString`) — un par app, à centraliser
- [ ] Dépendances anciennes : Vite 4, TS 4.9, Vitest 0.25, ESLint 8, MUI 5, React 18 → montée de version par étapes
- [ ] `nodePolyfills` probablement inutile ; vérifier poids du bundle (precache ~1 Mo)
- [ ] `README.md` minimal

## Fonctionnel (pistes, à discuter)

- [ ] À définir avec Vincent
