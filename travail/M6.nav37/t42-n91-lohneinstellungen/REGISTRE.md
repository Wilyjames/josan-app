# n°91 (P49) — visuel de l'écran Lohneinstellungen

M6.nav37 — 16.11.2026 03:30Z (`date -u`)

## Ce qui a été mesuré

| | |
|---|---|
| Arbre | `4ef273fec5` « P49 Lohneinstellungen n°91 : les 5 montants passent par euro » |
| Base | le gel `98134ac433` — `katalog.js` y est **identique** à `4ef273fec5^` (`276edbe8d6`), donc le dist du gel sert de base |
| Écran | Lohn → onglet **Einstellungen** (`[data-anker="lohn.reiter-einstellungen"]`) |
| Clé AUS | `lohn:einstellungen` — `aus` puis `ein` |
| Largeurs | 375 (téléphone) et 1280 (PC), schéma clair |
| Passes | 2 par arbre (méthode à trois termes) |
| Harnais | `rendu-38-n91.mjs`, jeu `n91`, sonde `N91_TPL` |
| Build | local, clés `VITE_SUPABASE_*_STAGING` factices. Aucune pose, aucun déploiement, ni staging ni prod. |

La sonde lit **l'état de l'écran** : pour chacun des 5 identifiants elle prend
`tr[data-einstellung="<id>"]`, en extrait les suites chiffre/€ de l'`innerText`,
plus la boîte et le style calculé ; et elle compte en plus ce qui ne doit pas
bouger (lignes du tableau, débordement, coupes, éléments hors écran, boutons
éteints sans motif, console, requêtes sortantes).

## Les 5 montants, lus à l'écran

| id | gel `98134ac433` | n91 `4ef273fec5` |
|---|---|---|
| `A18-eur-max` | `100 €` | **`100,00 €`** |
| `A15-vma` | `14 €` | **`14,00 €`** |
| `A15-ln-vma-satz` | `8 €` | **`8,00 €`** |
| `A15-aussendienst` | `8 €` | **`8,00 €`** |
| `F1-minijob` | `603 €` | **`603,00 €`** |

Même lecture en 375 et en 1280, et même lecture aux deux passes.

### L'unité a survécu

Première lecture, la sonde s'arrêtait au `€` et laissait tomber le suffixe. Passe
supplémentaire avec la sonde élargie à l'unité (`rendu-38-n91u.mjs`), sur les deux
arbres : `A18-eur-max` lit **`100 €/h` → `100,00 €/h`**. Le `/h` est toujours là.
Les quatre autres lignes n'ont pas de suffixe, ni avant ni après.

## Rien d'autre ne bouge

Comparaison champ par champ de toute la mesure, récursive : **5 écarts en tout**,
les 5 montants ci-dessus. Tout le reste est identique :

| | 375 | 1280 |
|---|---|---|
| lignes du tableau | 34 = 34 | 34 = 34 |
| hauteurs des 5 lignes | 90 / 90 / 90 / 90 / 138,1 px, des deux côtés | 123,6 / 142,2 / 123,6 / 105 / 226 px, des deux côtés |
| largeur de ligne | 2057,4 px = 2057,4 px | 902 px = 902 px |
| `deborde` (page) | 0 = 0 | 0 = 0 |
| coupes | 0 = 0 | 4 = 4 |
| hors écran | 318 = 318 | 0 = 0 |
| éléments visibles | 422 = 422 | 444 = 444 |
| boutons éteints sans motif | 0 = 0 | 0 = 0 |
| console | vide des deux côtés | vide des deux côtés |
| requêtes sortantes | aucune des deux côtés | aucune des deux côtés |

## Bruit

| comparaison | écarts |
|---|---|
| gel contre lui-même (p1/p2) | **0** sur les 4 bancs |
| n91 contre lui-même (p1/p2) | **0** sur les 4 bancs |
| gel contre n91, passe 1 | 5 (les montants) |
| gel contre n91, passe 2 | 5 (les montants), **les mêmes** |

Le bruit est nul : les 5 écarts sont donc réels, et il n'y en a pas d'autre.

## La clé AUS tient

Clé `lohn:einstellungen` = `aus` : l'onglet Einstellungen est **absent** de l'écran
(le pas `[data-anker="lohn.reiter-einstellungen"]` est noté « absent »), 0 ligne de
tableau. Les bancs clé-éteinte des deux arbres sont **identiques champ par champ**.
Le nouveau format ne se voit que clé allumée.

## Ce que je n'ai pas mesuré

- Le **calcul** : la sonde lit l'affichage du bureau, pas les lignes de paie. Les
  5 valeurs elles-mêmes (100 / 14 / 8 / 8 / 603) sont inchangées ; seul leur
  format d'affichage change. Je ne l'ai pas vérifié côté calcul.
- Le **schéma sombre** : non mesuré (le changement est textuel, pas de couleur).
- Les **autres lignes** du catalogue qui portent un `€` par un autre chemin :
  comptées (34 lignes, identiques), pas lues une par une.

## Observation pré-existante, pas introduite par n91

En 375 px, 318 éléments sont hors de l'écran, et la ligne mesure 2057,4 px pour un
écran de 375 : le tableau des réglages défile horizontalement dans son cadre
(`deborde` de la page = 0, donc la page elle-même ne déborde pas). **Même compte
exactement des deux côtés** : ce n'est pas n91. À signaler au corridor de la
largeur, pas à ce visuel.

## Fichiers

- `rendu-38-n91.mjs` — le harnais exact utilisé
- `mesures/n91-gel42.json`, `mesures/n91-gel42-p2.json` — base, 2 passes
- `mesures/n91-n91.json`, `mesures/n91-n91-p2.json` — arbre, 2 passes
- `rendu-38-n91u.mjs` + `mesures/n91u-gel42.json`, `mesures/n91u-n91.json` — passe à l'unité
