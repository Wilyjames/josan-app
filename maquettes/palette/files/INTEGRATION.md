# Mitarbeiter-App · Palette à intégrer

Source : le prototype « Mitarbeiter-App » validé par Wilfrid. Seule la palette est livrée ici, pas le prototype.
La barre « Moment / Netz / Ansicht » du prototype ne servait qu'à piloter la maquette. Elle est **exclue** de ces fichiers et ne doit pas entrer dans l'app.

## Fichiers

| Fichier | Contenu | Destination proposée |
|---|---|---|
| `ma-app-tokens.js` | Les jetons qui manquent à la maison, tous tirés de `C` (`src/styles/tokens.js`) ou dérivés par `color-mix`. Aucun hex neuf. | `src/styles/ma-app-tokens.js` |
| `ma-app-komponenten.css` | Toutes les règles des composants, mobile d'abord. Bloc `max-width:1023px` (téléphone et tablette), bloc `min-width:1024px` (bureau). | dans un module `src/styles/ma-app.js` (`export const MA_APP_CSS = \`…\``) |
| `ma-app-komponenten-druck.css` | Le papier du Leistungsnachweis et l'aperçu PDF (`.mx-pf*`, `.mx-dk-paper`). Valeurs fixes, comme tous les documents imprimés de la maison. | même module, à part |
| `ma-app-komponenten-optional.css` | 4 dégradés fonctionnels : anneau de progression et masques de défilement horizontal. **N'entre pas sans l'accord de B** (plafond des dégradés). | voir « Points ouverts » |
| `ma-app-tokens.json` | Tableau prototype → jeton maison (couleurs, typo, formes, couleurs posées en JS). | référence |
| `img/*.jpg` | Le téléphone complet, écran par écran, de haut en bas. | référence visuelle |
| `img/dk-*.jpg` | Le bureau complet (à partir de 1024 px), les 6 onglets, de haut en bas. | référence visuelle |

Bureau : les règles se trouvent dans le bloc `@media (min-width:1024px)` de `ma-app-komponenten.css`. Elles couvrent la page en 2 colonnes (1,25fr / 1fr), les marges de 32 px, le titre en 26 px, le sheet devenu fenêtre centrée de 520 px et le toast en bas.

Pour la colonne de menu (`.mx-side`) : l'app a déjà la sienne (charte du menu). Ne prendre `.mx-side` que si A le décide ; sinon, seuls le contenu et la grille comptent.

Branchement, comme `MA_START_CSS` dans `src/styles/qualitaet.js` :

```js
import { MA_APP_TOKENS_CSS } from "./ma-app-tokens.js";
import { MA_APP_CSS } from "./ma-app.js";
export const QUALITAET_CSS = MA_START_CSS + MA_APP_TOKENS_CSS + MA_APP_CSS + MATERIAL_UX_CSS + `…`;
```

## Règles déjà respectées (vérifiées sur les fichiers)

- 0 taille de police hors FS_SKALA (hors papier imprimé).
- 0 couleur écrite en dur dans une règle. 0 `rgba`. 0 dégradé dans le fichier principal. 0 `!important`. 0 graisse 700 ou 900 : 700 devient `var(--fw-stark)`, 600 devient `var(--fw-text)`.
- Tout est rattaché à `.maapp`. Aucun sélecteur global.
- Chaque classe porte le préfixe `mx-` : `.mx-btn`, `.mx-row`, `.mx-hero`, etc. Aucune collision avec les classes existantes (`.card`, `.btn`, `.row` de la feuille principale).
- Les modificateurs gardent leur nom court sur l'élément préfixé : `.mx-btn.gold`, `.mx-due.u`, `.mx-sheet.on`.
- Animations : `mx-flash` et `mx-pfl`, coupées sous `prefers-reduced-motion`.
- Le halo radial du héros est remplacé par une ombre intérieure, comme dans `ma-start.js`. Aucun dégradé neuf.
- Le bouton or est un aplat `--akzent`. Pour retrouver le dégradé de la marque, ajouter la classe existante `.btn-prim`.

## Contrôle de fidélité

La feuille convertie, avec les tailles encore en px (avant le passage sur FS_SKALA), a été rendue à la place de la feuille du prototype, puis comparée pixel par pixel avec le prototype (écart compté au-delà de 24 niveaux) :

| Vue | Écart |
|---|---|
| Bureau, 1440 px, 6 onglets | 0,9 à 3,3 %. Stunden : 8 %, à cause du halo devenu ombre. |
| Téléphone, 390 px, 5 onglets | 1,1 à 4,3 % |

L'écart restant vient de trois choix voulus, rien d'autre :
- la graisse 700 passe à 800 (`--fw-stark`) ;
- il n'y a plus de halo radial ;
- le bouton or est un aplat.

## Correspondances à connaître

- Couleurs posées en JS dans le prototype : la table `COL` et les couleurs des canaux d'équipe. Leur jeton figure dans `ma-app-tokens.json → js_farbzuordnung`. Pas de hex dans le JSX : uniquement `var(--…)`.
- Variables locales par élément, conservées telles quelles :
  - `--c` et `--c-s` : couleur et fond de la tuile d'icône `.mx-tic` ;
  - `--bc` : couleur de bordure par statut ;
  - `--p` : pourcentage de l'anneau.
- Positionnement : `.mx-tabbar`, `.mx-sheet`, `.mx-scrim` et `.mx-toast` sont en `absolute`, parce qu'ils vivaient dans le cadre du téléphone. Dans l'app réelle, passer en `position:fixed`, avec les marges `env(safe-area-inset-*)` sur la barre d'onglets et le sheet.
- La barre d'état (`.mx-status`, l'heure et les ●●●) et le cadre de l'appareil (`.device`, `.screen`) appartiennent à la maquette. Ils ne s'intègrent pas.
- Le module Team (onglet Team) est un module à part (`team.html` dans le prototype), avec sa propre feuille. Il n'est pas dans ces fichiers. L'image `img/team.jpg` montre le rendu attendu.
- Tailles de police : la règle de B est « aucune taille hors FS_SKALA ». Les 294 tailles en px du prototype sont donc passées sur le palier le plus proche :

  | Prototype | Jeton |
  |---|---|
  | ≤ 9,5 px | `--fs-3xs` |
  | 10 à 10,5 px | `--fs-xxs` |
  | 11 à 11,5 px | `--fs-xs` |
  | 12 à 12,5 px | `--fs-sm` |
  | 13 à 13,5 px | `--fs-md` |
  | 14 à 16 px | `--fs-lg` |
  | 17 à 18 px | `--fs-xl` |
  | 19 à 20 px | `--fs-2xl` |
  | 21 à 24 px | `--fs-3xl` |
  | 25 à 28 px | `--fs-4xl` |
  | au-delà | `--fs-5xl` |

  L'échelle de la maison change sous 640 px et, pour la MA-App, jusqu'à 1024 px (bloc EXT-11). Le rendu exact dépend donc de ce contexte : il faut le remesurer dans l'app. Seul le papier imprimé (`-druck.css`) garde ses px, comme tous les documents imprimés.

## Points ouverts (ne pas trancher seul)

1. `ma-app-komponenten-optional.css` : l'anneau `conic-gradient` et les 3 masques de défilement. Il y a deux voies :
   - accord de B pour qu'ils entrent malgré le plafond ;
   - sinon, l'anneau en SVG (`stroke-dasharray`) et les masques retirés, avec une barre de défilement visible à la place.
2. Le mode sombre : le prototype est « bewusst nur hell ». Les jetons sémantiques (`--tinte`, `--flaeche`, `--grund`, `--st-*`) basculent tout seuls. Les éléments nachtblau restent fixes. Il faut passer le banc sombre (`scripts/r363/ma-start-premium-bank.mjs` sert de modèle).
3. Les données : les images montrent MA-13, MA-14… Ce sont des données de démonstration. Aucune donnée réelle.

## Décision de A / Wilfrid (08.11, 02:48Z)
Menu de gauche sur bureau : `.mx-side` de la palette EST repris, comme sur les images dk-* (logo JOSAN et les 6 onglets). Décision de Wilfrid, réponse A.
