# Son : corde pincée en Web Audio, sans Tone.js

Issue : #15 — horizon « Maintenant ».

## Problème

Un clic sur une pastille joue la note avec Tone.js (`PolySynth` + oscillateur `amtriangle`, créé au
chargement de `Viewer/components/Notes.tsx`). Le son est synthétique, pareil pour tous les
instruments, et Tone.js est désormais le plus gros poids du bundle.

## Comportement attendu

- Un clic sur une pastille joue la note à sa hauteur réelle (octave comprise), avec un son de
  **corde pincée** qui s'éteint naturellement.
- **Timbre par instrument** :

  | Instrument | Durée (extinction) | Couleur                                |
  | ---------- | ------------------ | -------------------------------------- |
  | Lap steel  | longue (~4 s)      | brillante, tenue (cordes métal, barre) |
  | Guitare    | moyenne (~2,5 s)   | brillante                              |
  | Basse      | moyenne (~2,5 s)   | sombre, ronde                          |
  | Ukulélé    | courte (~1,2 s)    | douce (cordes nylon)                   |

- Les durées valent pour les notes graves : **les aigus s'éteignent plus vite**, comme sur une
  corde réelle.
- **Réalisme** : position du médiator propre à chaque instrument (harmoniques effacées selon
  l'endroit où l'on pince), et **résonances de la caisse** (filtres en cloche réglés par instrument).
- **Une note par corde** : jouer une note coupe (en fondu de 30 ms) la note précédente de la même
  corde, comme sur l'instrument ; des cordes différentes sonnent ensemble.
- Plusieurs notes rapprochées ne saturent pas (compresseur en sortie).
- **iPhone en mode silencieux** : le son joue quand même (`navigator.audioSession.type = 'playback'`
  quand le navigateur le permet) : c'est une action volontaire de l'utilisateur.
- Premier son au premier clic, sans latence perceptible (contexte audio créé ou relancé à ce
  moment, contrainte des navigateurs).

## Technique

- **Karplus-Strong** : un bruit bref passé dans une ligne de retard d'une période, moyennée à chaque
  tour (filtre passe-bas qui éteint les aigus d'abord, comme une vraie corde).
- Calculé **en JS une fois par note et par instrument**, dans un `AudioBuffer` mis en cache (~2 s à
  44,1 kHz : quelques millisecondes), joué par un `AudioBufferSourceNode`. Pas d'`AudioWorklet` :
  inutile pour une note déclenchée, et plus simple.
- **Fonctions pures testées** (`src/lib/`) :
  - `frequencyOf(note)` dans `music.ts` (La4 = 440 Hz) ;
  - `pluck(frequency, sampleRate, { decay, brightness }, random)` dans `pluck.ts` → `Float32Array`
    (bruit injectable pour des tests déterministes : période, extinction, pas de saturation).
- **Lecteur centralisé** `src/audio/player.ts` (non pur) : contexte audio paresseux, cache des
  buffers, une voix par corde, compresseur. `Notes.tsx` appelle `play(note, string, type)`.
- **Prêt pour le playback** : `play(note, string, type, when?)` accepte un instant de départ
  facultatif sur l'horloge audio (`AudioContext.currentTime`), pour programmer plus tard gammes,
  arpèges et accords à l'échantillon près. Tempo et boucle viendront avec un petit programmateur
  qui place les notes un peu à l'avance ; glissé et vibrato via `playbackRate` / `detune` de la
  source.
- **Réglages de timbre** dans `necks.ts` (`sound: { decay, brightness, pick, body }` par
  instrument) ; `decayAt` raccourcit l'extinction au-dessus de 110 Hz.
- Retrait de la dépendance `tone` ; `src/App.test.tsx` simule le lecteur au lieu de Tone.js.

## Hors périmètre

- Glissé de barre (lap steel), vibrato, réglage du volume, son des accords (#6).

## Vérification

- Tests unitaires : `frequencyOf` (La4, Mi2 de la guitare, dièses), `pluck` (période, décroissance,
  amplitude ≤ 1, déterminisme).
- Test de rendu : un clic appelle le lecteur avec la note, la corde et l'instrument.
- Écoute réelle des quatre instruments ; bundle avant / après (`yarn build`).
