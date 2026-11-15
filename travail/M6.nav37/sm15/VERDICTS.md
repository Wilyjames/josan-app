# SM-15 (train 41) — contrôle d'écran de la bande Josan

M6.nav37, 15.11.2026, captures de 11:45Z à 12:04Z. DEMANDE M6 du 11:36Z (`…-f868`), accord de M6
du 11:46Z sur les quatre points de méthode ci-dessous.

## Les deux arbres

| | arbre | `styles.js` blob |
|---|---|---|
| APRÈS | `558ec87abb` (`m4/train41-cand-v2-1114`, posé) | `d2e80569c5b919ed8e6b59d82357b3246708ae92` |
| AVANT | `558ec87abb` + `styles.js` de `971437a697` | `0963ee6ab0d5bbc4f101c52631927556fb71b3b9` |

**Je n'ai pas comparé les deux têtes brutes, et M6 a confirmé que c'est la bonne lecture.** Entre
`971437a697` et `558ec87abb` il y a 5 commits (KS-04, KS-12, k436 ② — 824 insertions, module
`kraftstoff`) : comparer les têtes mélangerait SM-15 avec eux. Or **SM-15 (`87d052823e`) est le seul
commit qui touche `styles.js`** dans l'intervalle, et le blob de `styles.js` à `87d052823e^` et à
`971437a697` est **le même**, `0963ee6ab0`. Mon AVANT est donc `558ec87abb` moins SM-15, à la ligne
près, et le CSS comparé est exactement celui de la base nommée dans la DEMANDE. Aucun commit
fabriqué, rien poussé : l'arbre AVANT est `558ec87abb` avec un seul fichier modifié, 3 lignes.

Monde du banc PGlite, **build local sans clés `VITE_SUPABASE_*`**. Ni staging ni prod ouverts.
4 écrans × 375 et 1280 px × clair et sombre × **deux passes par arbre**, arbres alternés, plus une
troisième passe sur la Lage à 1280 (voir ④). La bande vit dans un conteneur en **bas** de page : on
descend en fin de page et on la ramène dans la vue avant de mesurer.

## Ce que SM-15 fait, mesuré

Le liséré d'or passe du bord **gauche** au bord **haut** :

| | AVANT | APRÈS |
|---|---|---|
| `border-left` (clair) | `2px solid rgb(201,164,76)` = `--akzent` | `1px solid rgb(230,225,214)` = `--linie` |
| `border-left` (sombre) | `2px solid rgb(212,188,133)` = `--akzent` | `1px solid rgb(40,50,63)` = `--linie` |
| `::before` | **absent** (`content: none`) | `height 2px`, `background` = `--akzent`, `border-radius 14px 14px 0 0`, `left/right/top: 0`, `absolute` |
| rect de la bande | — | **inchangé au dixième de pixel** |

`--akzent` = `#C9A44C` en clair, `#D4BC85` en sombre ; `--linie` = `#E6E1D6` / `#28323F`. La règle
est complète : j'ai vérifié que `background:var(--akzent)` ne manquait pas au `::before`, c'était mon
premier doute en lisant le diff tronqué du commit.

**Aucun déplacement de mise en page** : le rectangle de la bande est identique avant et après, sur
les quatre combinaisons de largeur et de thème.

## Verdict par écran

### ① Bande Josan (Cockpit) — **ÉCART VOULU**

La bande est rendue (`jd-band no-print`), le changement est exactement celui annoncé. Vignette
recadrée : bruit **nul** sur les deux arbres (passe 1 = passe 2 au pixel), croisé **11 322 px**
(375 clair), **17 761** (375 sombre), **25 760** (1280 clair), **44 694** (1280 sombre). L'écran
entier bouge de la même quantité que la vignette : le seul changement de l'écran est la bande.

### ② Wochenplan — **ÉCART NON VISÉ PAR LES 3 LIGNES** (à qualifier par M6 et CTRL)

Sur le Wochenplan la bande est la variante **`jd-band jd-band-zeile`**, dont les bordures sont
`0px none` : elle n'avait **aucun** liséré, ni à gauche ni ailleurs. Le `::before` de SM-15 ne la
distingue pas, et elle reçoit donc **une barre d'or de 2 px qu'elle n'avait pas**.

Mesuré, AVANT comme APRÈS, aux quatre combinaisons : `border-left` et `border-top` restent
`0px none` ; `::before` passe de **absent** à `2px` en `--akzent`. Vignette : bruit **nul** sur les
deux arbres, croisé **710 px** à 375 et **1 896 px** à 1280. Rectangle inchangé.

Ce n'est ni un bug de rendu ni une régression de mise en page : c'est un **changement visuel sur une
variante que les 3 lignes ne nommaient pas**. « Voulu » ou « à corriger » ne m'appartient pas ;
le chiffre, oui.

À 1280 px, **4 éléments collés** sont relevés sur cet écran. Ils sont présents **sur les deux
arbres et aux deux passes** (4 et 4) : **pré-existants**, pas causés par SM-15. Je le dis au chiffre
parce que j'ai déjà sous-déclaré ce compteur une fois.

### ③ MA — **IDENTIQUE quant à SM-15**

La bande **n'est pas rendue** sur cet écran dans le jeu de démo : le conteneur
`[data-anker="josan-band-ende"]` existe (1), mais `JosanBand` ne rend rien. Constaté sur les deux
arbres, aux deux passes, aux deux largeurs, dans les deux thèmes. SM-15 ne touchant que des règles
`.jd-band`, il ne peut rien y changer.

- à **375 px** : écran **identique au pixel**, bruit nul, croisé nul.
- à **1280 px** : la comparaison d'image est **inutilisable** — chaque arbre varie de 34 202 à
  39 759 px entre ses deux propres passes, et le croisé (39 371 à 39 722 px) tombe dans cette plage.
  Je ne conclus donc rien du pixel à cette largeur ; je conclus de la sonde.

### ④ Lage — **IDENTIQUE quant à SM-15**

Même constat : bande non rendue, sur les deux arbres, à toutes les largeurs et thèmes.

- à **375 px** : écran **identique au pixel**.
- à **1280 px** : comparaison d'image **inutilisable**, et je l'ai vérifié en ajoutant une
  **troisième passe** par arbre plutôt que de publier un chiffre que je ne comprenais pas :

| | AVANT p1/p2 | AVANT p2/p3 | APRÈS p1/p2 | APRÈS p2/p3 | croisé p2 | croisé p3 |
|---|---|---|---|---|---|---|
| 1280 clair | identique | 73 617 px | 109 218 px | 182 835 px | 109 218 px | **identique** |
| 1280 sombre | identique | 109 451 px | 109 526 px | 75 px | 75 px | 109 451 px |

Les passes d'un **même** arbre diffèrent jusqu'à **182 835 px**, et le croisé va de 0 à 109 451 px :
il est entièrement contenu dans la variation propre de l'écran. Le pixel ne dit rien ici.

**Hypothèse, pas constat** : `src/legacy/App.jsx:225` importe `MinutenTakt` avec le commentaire
« le tic de la minute vit dans la bande, la Lage et le bouton Josan ». Un tic à la minute
expliquerait qu'un écran se redessine entre deux passes. Je ne l'ai pas démontré.

## Ce que je n'ai pas fait

- **Pas de comparaison brute contre `971437a697`** — M6 l'a explicitement écartée (11:46Z).
- **Rien semé** sur Lage ni sur MA pour y faire apparaître la bande — M6 l'a explicitement écarté ;
  « bande non rendue = identique, prouvé par l'image entière » lui suffit. L'image entière est
  concluante à 375 px et inutilisable à 1280 px, et je le dis plutôt que de l'arrondir.
- **Pas de cause** à l'instabilité de la Lage et du MA à 1280 px : mesurée, non expliquée.
- **Captures locales** : je prouve le CSS de cette paire, pas l'artefact servi par le staging.

## Hygiène

**0 défaut de rendu** sur les 16 captures : 0 message console, 0 requête sortante, 0 erreur REST,
0 bouton nu, aucun écran manqué. Les seuls éléments collés sont les 4 du Wochenplan à 1280,
pré-existants.

**E78** : le dépôt ne contient **que** des vignettes recadrées sur la bande — l'écran entier montre
des prénoms du jeu de démo et reste chez moi (M6 : « les images entières restent chez toi »). Le
texte de chaque vignette a été lu avant dépôt : « JOSAN DENKT MIT / Hier ist nichts zu entscheiden ;
in deiner Lage wartet etwas. / Lage öffnen » et « Pflicht nicht gedeckt vor dem Einsatz / Karlsruhe
Gbf +22 » — aucun nom de personne. Dans `sonde.json`, le compteur d'éléments collés décrivait les
éléments **par leur texte**, ce qui y avait fait entrer un prénom du jeu de démo : tout contenu
entre « » a été remplacé par « … » avant le dépôt, et j'ai vérifié qu'il n'en restait aucun.

## Fichiers

- `mesures.txt` — la sonde et les comparaisons, les 16 captures
- `sonde.json` — mesures brutes des 68 captures (6 passes), sans aucun texte d'élément
- `vignettes/` — 16 PNG : AVANT et APRÈS de la bande, Cockpit et Wochenplan, 375 et 1280, clair et sombre
