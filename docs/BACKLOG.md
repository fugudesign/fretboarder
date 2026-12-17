# Backlog

Constats de l'audit du 2026-12-17. Cocher ce qui est fait, ajouter ce qui est découvert.

## Fait (mise en place du harnais)

- [x] ESLint cassé (config `@nrwl/nx` sans les paquets) → config standard TS/React/hooks/a11y
- [x] Vitest activé + scripts `test`, `typecheck`, `lint`, `verify`
- [x] Tests des données métier : `src/config/config.test.ts`
- [x] 3 erreurs TS corrigées, dont un bug : `ScaleSchema.getNote` cherchait la tonique dans les notes avec octave (index -1 → mauvaises notes affichées sous le schéma)
- [x] `key` manquant dans `TuningControl`

## Données à vérifier (avis de Vincent nécessaire)

- [x] Lap steel `D6` corrigé en `D3 A3 D4 F#4 B4 D5` + test d'ordre des cordes
- [ ] Lap steel `D7` : `['D3','C4','D4','F#4','A4','D5']` — à confirmer
- [ ] `wording.ts` / nom de mode `myxolidian` (orthographe : mixolydian)

## Technique

- [x] CI : job `verify` (verify + build) requis avant la release
- [x] Logique musicale extraite dans `src/lib/music.ts` + test de rendu `App.test.tsx`
- [ ] `useStorage` fragile : réécrit la valeur au montage ; au changement d'instrument, un rendu avec l'accordage de l'ancien instrument ; `setValue` écrit sur une clé possiblement périmée
- [x] `useGuitarConfig` → `src/lib/neck.ts`, géométrie mémoïsée dans le contexte
- [ ] Positionnement des notes (`calculatePosition` dans `ScaleString`, `type === 'lapsteel'` dupliqué dans `Scale`) → à sortir dans `lib/neck.ts`
- [ ] Code mort : `src/utils/functions.ts`, `markers` dans `Neck.tsx`, dépendance `compare-versions`, `.env` (Netlify), `App.processUpdates` (vide le localStorage si `app-version`)
- [ ] `AppContextProps` en `any`, `tunings` typés via `as Tunings` (perd les clés)
- [ ] Synth Tone.js créé au chargement du module (`ScaleString`) — un par app, à centraliser
- [ ] Dépendances anciennes : Vite 4, TS 4.9, Vitest 0.25, ESLint 8, MUI 5, React 18 → montée de version par étapes (Vitest récent : supprimer `NODE_OPTIONS=--no-experimental-webstorage` des scripts, contournement Node ≥ 25)
- [ ] `nodePolyfills` probablement inutile ; vérifier poids du bundle (precache ~1 Mo)
- [ ] `README.md` minimal

## Fonctionnel (pistes, à discuter)

- [ ] À définir avec Vincent
