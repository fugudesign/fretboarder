# Refonte de l'interface

Issues : #10 (design, validé le 2026-12-18), #11 (cadre d'app), #12 (portrait / paysage), #13 (gaucher),
#14 (retrait de MUI), #16 (positionnement des notes) — milestone « Refonte UI ».
Référence visuelle : le canevas de design privé (lien dans l'issue #10, hors du repo).

À faire **après** `docs/specs/pwa-update.md` (#21), pour que chaque lot livré arrive sur l'app installée
dès l'ouverture.

## Principes

- Le manche d'abord : tout est organisé pour lui laisser le maximum de place.
- Trois niveaux de contrôles, chacun à sa place : **instrument** (instrument, accordage, orientation),
  **musique** (tonique, gamme), **affichage** (notes ou intervalles, taille du manche).
- Accès direct aux contrôles sur desktop ; sur mobile, rangés derrière des icônes qui ouvrent un panneau.
- Deux couleurs d'identité (olive `#827717`, crème `#F4F1E1`), thème sombre par défaut.

## Identité

- **Typo** : Circular Std (Book 500, Bold 700, Black 900), chargée depuis fonts.cdnfonts.com comme
  aujourd'hui (décidé le 2026-12-18 : pas de fichiers de police dans le repo public).
- **Logo** : « le o », le médiator en contre-forme du o de Circular Black. Picto seul dans l'app ;
  favicon et icônes PWA régénérés à partir de lui (`gen:pwa`, fond olive).
- **Photos** : les photos N&B `public/images/*-bg.png`, fondues dans le bandeau desktop (color-dodge sur
  l'olive, estompées vers le titre), une par instrument.

## Thème (variables CSS)

| Jeton   | Sombre (défaut)  | Clair               |
| ------- | ---------------- | ------------------- |
| `bg`    | `#161412`        | `#E8E7DE`           |
| `panel` | `#262320`        | `#FAF9F4`           |
| `sunk`  | `#302C28`        | `#E2E1D7`           |
| `segOn` | `#3F3A35`        | `#FFFFFF`           |
| `line`  | `#36312C`        | `#D3D1C4`           |
| `ink`   | `#F0EEE6`        | `#1B1D16`           |
| `muted` | `#ABA598`        | `#5C6052`           |
| `scrim` | `rgba(0,0,0,.6)` | `rgba(27,29,22,.4)` |

Volet tonique / gamme (desktop) : fond `panel`, comme le bloc du manche et la légende ; boutons de
tonique sur `bg` en clair, tonique choisie en blanc sur olive (les couleurs du bandeau). Citron
`#D4E157` : contours de focus. Curseurs : remplissage et bouton `ink` en sombre ; remplissage
`muted` et bouton blanc en clair.

Contraste fond / blocs (`bg` / `panel`) d'environ 1,18 dans les deux thèmes.

### Bois du manche

Trois teintes, indépendantes du thème mais plus claires en clair :

| Teinte          | Sombre    | Clair     |
| --------------- | --------- | --------- |
| Sombre (défaut) | `#1E1B18` | `#3A322C` |
| Moyen           | `#3B2620` | `#6B4A35` |
| Clair           | `#6B4426` | `#9C7350` |

Les anciens noms enregistrés (ébène, palissandre, érable) sont repris en teinte. Repères : nacre atténuée
(crème à ~17 %), entre deux cordes, au milieu des cases sur tous les instruments (lap steel compris),
double point à la 12e et 24e. Filet de 1 px autour du bois (crème 7 % en sombre, foncé 10 % en clair).

### Couleurs des notes

Par **tension** par rapport à la tonique (défaut), du froid (consonant) au chaud (appelle une
résolution) ; **par degré** en option. Tonique : carré arrondi crème, dans les deux palettes.

| Degré     | T         | b2         | 2         | b3         | 3         | 4         | b5        | 5         | b6        | 6         | b7        | 7         |
| --------- | --------- | ---------- | --------- | ---------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- | --------- |
| Tension   | `#F4F1E1` | `#D42A6A`* | `#F2852B` | `#B5C93A`  | `#3DBB8A` | `#2FB5C8` | `#EE5A2C` | `#4A90E2` | `#79C24F` | `#E8C83A` | `#F0A630` | `#E23A3A` |
| Par degré | `#F4F1E1` | `#C9971C`  | `#F2CD3C` | `#D63E4C`* | `#FF6A4D` | `#3DBBD0` | `#F07D22` | `#62B85A` | `#9A66D6` | `#C59BF0` | `#6470E6` | `#9AA6FF` |

Texte `#11130F`, sauf * en blanc. Remplace `colorsOfHTI` (`src/config/modes.ts`). Pastilles des cordes
à vide sur fond du bloc du manche (la corde ne traverse pas la pastille).

## Mise en page desktop

De haut en bas, espace de **20 px** entre et autour des modules, **24 px** à l'intérieur :

1. **Bandeau** olive avec photo : au-dessus du titre, trois `<select>` compacts — instrument,
   accordage, orientation (droitier / gaucher) ; titre = « D pentatonique majeure » (Circular Black).
2. **Volet** gris chaud accroché sous le bandeau (niveau musique) : les 12 toniques et la gamme sur une
   ligne ; une poignée en bas le replie ou le déplie.
3. **Bloc du manche** : en haut à gauche Notes / Intervalles ; en haut à droite curseurs Longueur
   (100–250 % du bloc, 1120 px au moins) et Largeur (75–150 %, écart entre cordes de 38 px à 100 %).
   Fondus de bord quand le manche déborde.
4. **Légende** sur une ligne, centrée : pastille d'intervalle, note, nom du degré.
5. **Barre d'onglets en bas** : logo à gauche, onglets centrés (Manche, Accords, Progressions,
   Harmonie, Accordeur), engrenage à droite.

**Réglages** (modale, engrenage) : thème, couleurs des notes, bois, espacement des frettes
(réaliste / régulier).

## Mise en page mobile (portrait et paysage)

- Pas de bandeau ni de module autour du manche : fond de l'app = `panel`.
- **En haut** : logo, titre de la gamme, « instrument · accordage » dessous ; bouton plein écran à
  droite.
- **Barre en bas** (fond `bg`, icônes seules) : Outils, Instrument (une guitare), Gamme, Légende,
  Affichage, Réglages. Chaque icône ouvre un **panneau** en feuille au-dessus de la barre (centré,
  440 px en paysage), Réglages compris (la modale reste au desktop) ; Outils liste les
  fonctionnalités. Feuille = `<dialog>` non modal : la barre reste active pour passer d'un panneau à
  l'autre ; voile, Échap et bouton la ferment.
- **Plein écran** : titre et barre masqués, manche agrandi, bouton de sortie flottant. Mode interne,
  sans Fullscreen API (absente des PWA iOS).
- Manche vertical défilant en portrait, horizontal en paysage ; marge invisible symétrique à celle
  des numéros de case pour qu'il paraisse centré.

## Technique

- **React 19, sans MUI ni Emotion** (#14) : `<select>` natifs, `<dialog>` pour la modale et les
  panneaux, CSS Grid, thème en variables CSS, styles en CSS Modules à côté des composants (remplacent
  les `*.styles.ts`). Le changement se fait composant par composant, sous couvert des tests.
- **Logique pure** dans `src/lib/` et testée : positionnement des notes et des repères, cas lap steel
  (#16), miroir gaucher (#13), palettes de couleurs.
- **Persistance** (`useStorage`) des nouveaux réglages : orientation, thème, couleurs, bois,
  espacement, longueur, largeur, volet replié.
- Points d'arrêt : desktop ≥ 1024 px ; en dessous, portrait ou paysage selon l'orientation.
- Hors périmètre : le contenu des onglets Accords, Progressions, Harmonie, Accordeur (#6 à #9) ;
  ils affichent un écran « bientôt ». Le son (#15) reste un lot à part.

## Lots

Chaque lot est livrable seul, `yarn verify` vert, testé sur appareil.

1. **Fondations** : React 19, variables CSS des deux thèmes, retrait de
   `config/theme.ts`.
2. **Manche** : rendu du manche (bois, repères, filet, frettes réalistes ou régulières), pastilles et
   palettes, positionnement dans `src/lib/neck.ts` (#16), gaucher (#13).
3. **Cadre desktop** : bandeau, volet, bloc du manche avec ses barres d'outils, légende, barre
   d'onglets, modale Réglages (#11). Libellés en anglais, comme le reste de l'app.
4. **Cadre mobile** : en-tête, barre d'icônes, panneaux, plein écran (#12).
5. **Nettoyage** : retrait de MUI / Emotion et des composants remplacés (#14), icônes PWA et écrans
   de démarrage iOS régénérés, écran de lancement (#21) à l'identité finale.

## Questions ouvertes

- **Nom de l'app** (#20) : l'identité sera reprise si le nom change.
