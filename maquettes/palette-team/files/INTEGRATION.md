# Team · Palette à intégrer (module Kommunikation → Team)

Source : la vue Team de la maquette « Josan Kommunikation », validée par le propriétaire. Team y occupe toute la page et remplace Mitteilungen, Anträge et Showroom. Chats, Mitteilungen, Postfach, Aufgaben, Anträge et Anforderungen sont des rubriques de Team.
Seule la palette est livrée ici, pas le prototype. La barre latérale et la Kopfleiste de l'app restent comme elles sont ; elles ne sont pas dans ces fichiers.

## Fichiers

| Fichier | Contenu | Destination proposée |
|---|---|---|
| `team-tokens.js` | Les jetons `--tm-*` qui manquent à la maison, tous tirés de `C` (`src/styles/tokens.js`). Aucun hex neuf. | `src/styles/team-tokens.js` |
| `team-komponenten.css` | Toute la feuille Team (1 458 règles), sous `.teamapp`. Mobile, tablette et bureau (rubriques en haut, liste à gauche, chat à droite). | module `src/styles/team.js` (`export const TEAM_CSS = \`…\``) |
| `team-komponenten-mit-verlaeufen.css` | La même feuille, avec ses 30 dégradés à leur place (avatars, images de groupe, bandeau). **Remplace** le fichier principal, elle ne s'y ajoute pas. **N'entre pas sans l'accord de B** (plafond des dégradés). | voir « Points ouverts » |
| `team-tokens.json` | Correspondances : variables Team → jetons, les 226 couleurs de la feuille, les tailles → FS_SKALA, les couleurs posées en JS. | référence |
| `img/ph-*.jpg` | Le téléphone (390 px) : Chats, chat ouvert, Mitteilungen, Postfach, Aufgaben, Anträge, Anforderungen. | référence visuelle |
| `img/dk-*.jpg` | Le bureau (1440 px) : Team dans le cockpit, puis les 8 rubriques. | référence visuelle |

Branchement, sur le modèle de `MA_START_CSS` dans `src/styles/qualitaet.js` :

```js
import { TEAM_TOKENS_CSS } from "./team-tokens.js";
import { TEAM_CSS } from "./team.js";
export const QUALITAET_CSS = MA_START_CSS + TEAM_TOKENS_CSS + TEAM_CSS + /* … */ ``;
```

La racine du module Team reçoit la classe `teamapp` et une hauteur définie (Team remplit la zone de contenu sous la Kopfleiste : `height:100%` dans un parent qui a une hauteur, ou `height:calc(100dvh - <Kopfleiste>)`). Les règles `html` / `body` / `:root` de Team ont été ramenées sur `.teamapp`.

## Règles respectées (vérifiées sur les fichiers)

- 0 couleur écrite en dur dans une règle : 522 hex et 105 `rgba` remplacés par `var(--…)`, par `color-mix` entre deux jetons, ou par `color-mix(… , transparent)` pour la transparence.
- 0 dégradé dans le fichier principal : chacun est devenu un aplat de sa première couleur, à la même place, pour que la cascade ne change pas.
- 0 graisse en dur : 700 devient `var(--fw-stark)`, 600 et 650 deviennent `var(--fw-text)`.
- Toutes les tailles de texte sont sur FS_SKALA. Une seule exception : 64 px pour le grand avatar de groupe (`.av.xl`), qui n'est pas du texte.
- La police passe par `var(--jf)` : `--f` de Team pointe sur `--jf`.
- Tout est rattaché à `.teamapp` ; aucun sélecteur global.

## Contrôle de fidélité

La feuille convertie, avec les jetons de la maison, a été rendue à la place de la feuille Team, puis comparée pixel par pixel à l'original. L'écart est compté au-delà de 24 niveaux.

| Vue | Écart |
|---|---|
| Bureau, 1440 px, 8 rubriques | 2,9 à 5,9 % |
| Téléphone, 390 px, 7 vues | 0,6 à 11 % |

L'écart vient presque uniquement des paliers FS_SKALA : un texte qui gagne ou perd ½ px s'enroule autrement. Les couleurs vives de la source (vert, bleu ou rouge criards) deviennent les statuts sourds de la maison. C'est voulu, et le ΔE de chaque couleur est donné dans `team-tokens.json`.

## Points ouverts (à trancher par A ou B)

1. **`!important` : 401 conservés.** Team est écrit comme une couche qui surcharge sa propre feuille de base. Sans les `!important`, l'écart monte à 12–19 %, et des blocs changent de place. On ne peut donc pas les retirer sans réécrire la cascade. Si le banc `p0.design-premium` interdit `!important`, il faut une dérogation pour `.teamapp` ou une passe de réécriture à part.
2. **Noms de classes non préfixés.** Le JS de Team construit son HTML avec `.row`, `.app`, `.rail`, `.m`, `.av`, etc. Les renommer casserait ce JS. Le préfixe `.teamapp` empêche Team de déborder sur l'app. En revanche, il ne protège pas Team des règles globales de `styles.js` qui portent les mêmes noms (`.row`, `.card`…) : à vérifier à l'intégration, à 390, 768, 1024 et 1440 px, dans les deux thèmes.
3. **Thème sombre** : Team est clair. Les jetons de la maison basculent en sombre. Les `--tm-*` (navy, blanc) restent fixes. À regarder une fois l'intégration faite.
4. **Couleurs dans le JS** (`AVC`, `NAMEC`, `STC`, `WALLS`, `TOPIC_C`, `ABTC`, `GPRE`, `col:` dans FORMS / TODO / ANTR_T / REQT / MINI / menu Anhängen, variables inline `--c`, `--ab`, `--h`, `--qc`) : la correspondance vers les jetons est dans `team-tokens.json → js_farbzuordnung`. Dans le JSX, mettre uniquement `var(--…)`, aucun hex. `GPRE` dessine des dégradés SVG : il dépend de la même décision B que le point des dégradés.

## Données

Captures prises sur la maquette anonymisée : MA-n, BS-0nn. Aucun nom réel, aucun téléphone, aucun taux.
