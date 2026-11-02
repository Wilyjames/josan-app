# K7 · Le triage des fautifs du juge d'écran

Écrit par le lot K7 le 12.10.2026, sur l'ordre de mobilisation transmis par la session du test : « tu prends le triage des 715 autre ». Mesuré sur le socle `origin/v2-socle` = `3b96d032b`, mergé dans `lauf4-k7-woche3`. Commande : `TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs`, puis `--tag <jour>` pour chaque jour.

## 1. Le fait principal : il n'y a pas d'« autre »

Le juge rend **4 857 lignes de faute**, et les douze motifs ci dessous les prennent **toutes**. Aucune ne tombe hors famille. Les 715 « autre » de la table du test ne sont pas une cause inconnue : ce sont ces mêmes motifs, que la table ne nommait pas encore.

Le compte a aussi bougé avec le socle : le juge rend maintenant **7 236 gestes, 2 653 jouables pour de bon, 7 de plus à blanc, 3 128 à reprendre, 0 faute de schéma** (3 525 à reprendre sur la tête précédente).

## 2. La table

| Motif | Lignes | Gestes | Jours | Portes distinctes | À qui |
|---|---|---|---|---|---|
| A1a recette absente, et aucun gabarit ne déclare la porte | 1 574 | 1 574 | 15, du 26.11 au 15.12 | 513 | **K9 d'abord** (défaut §4), puis le lot du jour : `rezept.familie` ou `rezept.schritte` |
| A1b recette absente, et la porte citée n'est pas au registre | 84 | 84 | 12, du 26.11 au 09.12 | 2 | **BEFUNDE + le lot du jour** (§5) |
| A2 famille de recette hors catalogue | 6 | 6 | 1, le 09.12 | 2 | **K9** (défaut §4) |
| B essai interdit sans ancre d'action | 1 461 | 1 461 | 15, du 26.11 au 15.12 | 497 | le lot du jour : `rezept.anker` |
| C essai par la base sans `eingabe.basis` | 513 | 513 | 15, du 26.11 au 15.12 | 492 | le lot du jour : la table ou la rpc de la porte |
| D WRONG ACTOR sans `eingabe.basis` | 497 | 497 | 15, du 26.11 au 15.12 | 487 | le lot du jour : la base doit être essayée aussi |
| E1 lecteur : écran qui n'existe pas | 489 | 419 | 11, du 26.11 au 15.12 | 88 | le lot du jour : nommer une vue réelle |
| E2 lecteur : section de menu au lieu d'une vue | 124 | 109 | 9, du 26.11 au 09.12 | 19 | le lot du jour : nommer la vue |
| E3 lecteur : titre de vue tronqué ou ambigu | 81 | 69 | 5, du 26.11 au 04.12 | 12 | le lot du jour : le titre entier, ou l'id |
| E4 lecteur : onglet du Mitarbeiter mal adressé | 21 | 21 | 5, du 26.11 au 05.12 | 13 | le lot du jour : la forme `ma:<onglet>` |
| E5 lecteur mitarbeiter sans konto | 2 | 1 | 1, le 27.11 | 1 | le lot du jour : le compte de l'homme qui lit |
| F pas de recette de sorte inconnue | 5 | 5 | 2, du 02 au 04.12 | 1 | le lot du jour : la forme des pas (`klick`, `geh`, `warte`) |
| **autre** | **0** | **0** | | | |

## 3. À qui, par lot

| Lot | A1a | A1b | A2 | B | C | D | E1 | E2 | E3 | E4 | E5 | F | Total |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| kontrolle | 1 573 | 84 | | 1 461 | 513 | 497 | 489 | 124 | 81 | 21 | 2 | 5 | 4 850 |
| v3 | 1 | | 6 | | | | | | | | | | 7 |
| woche3 et stoerung (ce lot) | | | | | | | | | | | | | **0** |
| deckung, regression, kontrolle hors ces jours | | | | | | | | | | | | | 0 |

Autrement dit : **4 850 des 4 857 lignes sont du lot `kontrolle`**, et les sept autres de `v3`. Le lot de ce compte rendu n'en porte aucune, sur aucun de ses sept jours.

Par jour, pour le lot qui tient `kontrolle` : 26.11 : 1 079, 27.11 : 390, 28.11 : 691, 29.11 : 662, 30.11 : 640, 01.12 : 35, 02.12 : 86, 03.12 : 271, 04.12 : 537, 05.12 : 49, 06.12 : 98, 07.12 : 131, 08.12 : 63, 09.12 : 103, 15.12 : 22.

## 4. Ce qui est outil, et va à K9 : le catalogue des recettes n'est jamais lu

**Le juge ne charge jamais son catalogue de gabarits quand `--rezepte` n'est pas donné.** Mesuré, et la cause tient en une ligne.

`scripts/v10/lauf4/ecran/pruefen.mjs:210` appelle `katalogLesen(arg("--rezepte", undefined))`. Or `arg` est déclaré `(n, d = null) => …` : lui passer `undefined` fait prendre le défaut du paramètre, donc `d` vaut **`null`**, et c'est `null` qui part au catalogue. Et `katalogLesen(dir = REZEPTE_DIR)` (`rezepte.mjs:59`) n'applique son défaut que pour `undefined` : avec `null`, il va à `existsSync(null)`, qui rend `false` sans rien dire, et rend un catalogue vide.

Mesure de la preuve, les deux commandes côte à côte sur le même arbre :

| Commande | Catalogue | À reprendre | Lignes de faute |
|---|---|---|---|
| `pruefen.mjs` | aucune ligne « catalogue : … » | 3 128 | 4 857 |
| `pruefen.mjs --rezepte scripts/v10/lauf4/ecran/rezepte` | `catalogue : 1 famille(s)`, suivi du tiret long du code et de `rz-dok-lohn-senden` | 3 124 | 4 853 |

Quatre gestes sortent des fautifs pour la seule famille que le dossier porte aujourd'hui. L'effet du jour est donc petit, mais la conséquence ne l'est pas : **tout gabarit écrit désormais serait ignoré**, et les 1 580 lignes des familles A1a et A2 disent « aucun gabarit ne déclare la porte » ou « la famille n'est pas au catalogue (0 famille(s) chargée(s)) » alors que le catalogue n'a pas été ouvert. Les six lignes de A2 sont même fausses pour l'une d'elles : la famille `rz-dok-lohn-senden` qu'elle nomme EST au catalogue.

Correctif d'une ligne, à K9 : passer `arg("--rezepte")` sans second argument, ou écrire `katalogLesen(arg("--rezepte") || undefined)`. Ce lot ne touche pas aux outils d'un autre lot.

## 5. Ce qui est app ou registre, et va aux BEFUNDE : deux portes qui n'en sont pas

Deux noms cités comme `tor` par le lot `kontrolle` ne sont pas au registre des portes (`src/diagnose/gate-sweep.json`) :

| Nom cité | Lignes | Ce que la mesure dit |
|---|---|---|
| `rechte.schreibrechtSetzen` | 82 | `grep` sur `src/` : aucune définition, aucun appel. Le nom n'existe nulle part dans le code, et aucune porte de droits n'est au registre (`schreibrechtSetzen`, `rechtUmschalten`, `rechteStandard` : aucune). |
| `logEreignis (src/lib/verlauf.js)` | 2 | Le nom cité porte son chemin entre parenthèses : c'est une forme de citation, pas un nom de porte. `logEreignis` est la fonction de journal de la maison, pas une porte du registre. |

C'est la même classe que le défaut 24 du compte rendu `K7.md`, trouvé sur `App.cycVerf` : une fonction d'écran ou de bibliothèque citée comme porte. Pour chacune, deux choses à trancher et qui ne sont pas de cette main : le lot `kontrolle` doit cesser de la citer comme porte, et la maison doit dire si la matrice des droits d'écriture a une porte de registre, auquel cas elle y entre.

## 6. Ce qui reste du ressort des lots des jours

Les familles B, C, D, E1 à E5 et F, soit **2 692 lignes sur 2 601 gestes**, sont de la recette : une ancre d'action à nommer, une base à nommer, une vue à nommer au lieu d'une section de menu, un onglet de Mitarbeiter à écrire sous sa forme adressable, un compte de lecteur, une forme de pas. Toutes appartiennent au lot `kontrolle`, sauf rien. Elles se corrigent dans les fichiers de ce lot, et ce lot ci ne les touche pas.

La famille A1a (1 574 lignes, 513 portes) attend d'abord le correctif du §4 : tant que le catalogue n'est pas lu, on ne sait pas lesquelles de ces 513 portes ont déjà leur gabarit. Le juge doit être relancé après, et le reste réparti.

## 7. Ce que ce lot a mesuré de lui même

Sur ses sept jours, `woche3` et `stoerung` rendent **0 geste à reprendre**, avant comme après le merge. Les 102 fautifs que le juge nomme sur ces mêmes dates appartiennent aux lots `deckung` et `kontrolle`, et le socle a depuis fermé la part de `deckung`.
