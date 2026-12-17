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
- [x] `useStorage` simplifié (clé fixe) ; accordage stocké par id → plus de rendu avec l'accordage de l'instrument précédent, corrections de données prises en compte, migration des anciennes clés
- [x] `useGuitarConfig` → `src/lib/neck.ts`, géométrie mémoïsée dans le contexte
- [ ] Positionnement des notes (`calculatePosition` dans `ScaleString`, `type === 'lapsteel'` dupliqué dans `Scale`) → à sortir dans `lib/neck.ts`
- [x] Code mort supprimé (`utils/functions.ts`, `markers`, `processUpdates`, types inutilisés) + dépendances inutilisées (`compare-versions`, `vite-plugin-node-polyfills`, `vite-plugin-eslint`, `@vitest/ui`, `@vitest/coverage-c8`, `react-test-renderer`)
- [x] `AppContextProps` en `any` → `PropsWithChildren`
- [ ] `tunings` typés via `as Tunings` (perd les clés)
- [ ] Synth Tone.js créé au chargement du module (`ScaleString`) — un par app, à centraliser
- [x] Outillage : Vite 8, Vitest 5, TypeScript 6.0, ESLint 9 (flat config), Prettier 3, PWA 2 ; Sass retiré
- [ ] TypeScript 7 (natif Go) : attendre que typescript-eslint le supporte (< 6.1 actuellement) ; ESLint 10 : attendre eslint-plugin-react / jsx-a11y
- [ ] React 19 + sortie de MUI : avec la refonte UI
- [ ] Bundle JS ~670 Ko (MUI + Emotion + Tone.js) → à réduire avec la migration UI
- [ ] `README.md` minimal

## Fonctionnel (pistes, à discuter)

- [ ] À définir avec Vincent
