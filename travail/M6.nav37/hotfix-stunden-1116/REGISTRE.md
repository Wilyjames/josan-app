# M6.nav37 — HOTFIX Stunden 16.11 : visuel CSS, écran MA « Stunden »

**Fenêtre** : M6.nav37 (corridor AUTH, maîtrise visuelle CSS).
**Je ne pose, ne déploie, n'allume rien.** Tout est mesuré sur des **builds locaux**,
sans clé `VITE_SUPABASE_*`, dans un monde de banc (PGlite en mémoire : migrations +
`seed.sql` + `demoData()`). Je n'ai ouvert ni le staging ni la prod.

## 1. Ce qui est mesuré, et contre quoi

| arbre | sha | ce que c'est |
|---|---|---|
| témoin | `852d1a0f0e` | la prod d'avant le 43 — **et la base du correctif** |
| correctif v1 | `784a64150b` | première tête `m4/hotfix-stunden-1116` |
| correctif v2 | `52ed64d87f` | tête du 16.11 : `nowrap` passé sous `:not(.st)` |

**Pourquoi le témoin est `852d1a0f0e` et non le 43 :** `git merge-base 4672bbf22b 52ed64d87f`
= `852d1a0f0e`. Le correctif est posé **sur l'ancienne prod**, pas sur le 43 : à lui seul
il ajoute **2 fichiers, 12 lignes** (`stunden-zeile.css` neuf + 1 ligne d'import dans
`Stunden.jsx`). Mesurer `52ed64d87f` contre `852d1a0f0e` isole donc le correctif **exactement**.

**Et la fusion ?** Le 43 (`852d1a0f0e` → `4672bbf22b`) ne touche **ni** `src/modules/maDesign2`
**ni** `src/styles.js` : `git diff --stat` sur ces deux chemins est **vide**. Les sources CSS de
cet écran sont donc identiques dans les deux bases, et ce que je mesure ici vaut pour la
fusion `f34665ce3d`. Réserve honnête : identité des **sources**, pas du **paquet construit** ;
et je n'exclus pas qu'un JS du 43 change *quelles* lignes paraissent — ce n'est pas mesuré ici.

## 2. Carte `read_from` déclarée (règle `6a8i`)

`read_from` de la **prod**, carte `prod-read-from-0720.json`, **540 clés**, lue le **16.11 à 07:20Z**
(carte `5p0v` de M4). Elle est posée SOUS les clés du banc. Ces bancs ne posent **aucune** clé
d'allumage : la clé déclarée est `x:stu-nie-gesetzt` (jamais écrite dans le code) — ils mesurent
l'écran **tel que la prod le rend**, pas un allumage.

## 3. Le défaut est-il atteignable dans mon monde ? — lu dans le code AVANT de mesurer

Chaîne lue dans `src/modules/maDesign2/stunden/Stunden.jsx` (gel du correctif) :

* `SRC` (l. 54) donne les libellés : `konstat: ["zählt erst nach Prüfung", "o"]` — **c'est le statut long de la capture du propriétaire** ;
* `StdRow` (l. 117) : `r.today ? ["läuft heute","o"] : SRC[r.src]` ;
* `zeile()` (l. 101) : `src = e.geplant ? "geplant" : sp.konstat ? "konstat" : …` ;
* `sp` vient de `spiegelFuer(e, befund)` (l. 182).

Le statut long n'apparaît donc **que** si le miroir porte `konstat`.

**Mon monde de banc ne le produit pas.** Mesuré, pas supposé — sur les deux arbres, aux
trois largeurs, aux deux schémas, deux passes : `nLignes = 4`,
`etatsPresents = {"läuft heute": 1, "geplant": 3}`, `nLignesSt = 0`.

Donc, pour la liste telle que mon monde la rend :
* le **défaut du propriétaire** (statut long qui écrase le nom) est **non observable, cause :
  aucune ligne ne porte `konstat` dans le seed ; `spiegelFuer` ne rend pas de `konstat`** ;
* la **réserve de CTRL sur les lignes `.st`** est **non observable, cause : `nLignesSt = 0`
  sur les 24 captures témoin** — c'est à CTRL de prouver par **lecture du CSS** que la règle
  ne touche plus `.st` (elle le fait : le sélecteur est passé à `.mx-srow:not(.st) .mx-tx b`).

Je n'écris donc **pas** « 0 défaut » : j'écris ce qui est observable, et la cause pour le reste.

## 4. Pose déclarée (méthode retenue par M4, `mlqw` § 3)

Faute de donnée, les bancs `s3`/`s4` **écrivent eux-mêmes** le texte dans le DOM :

```
texte:.mx-srow:not(.st) .mx-mst|zählt erst nach Prüfung      (s3 et s4)
texte:.mx-srow:not(.st) .mx-tx b|<nom de chantier très long> (s4 seulement)
```

**Ce que cela mesure et ne mesure pas** : cela mesure la **mise en page** d'une ligne qui
porte le libellé long. Cela ne mesure **pas** la logique qui choisit l'état, ni que la prod
produise un jour cette ligne. Le nom long posé est un **lieu** (gare, voie) — jamais une
personne (E78). Tout chiffre de la section « pose déclarée » est annoncé comme posé.

## 5. Bruit, avant de lire un seul écart

Méthode à trois termes : arbre contre lui-même (passe 1 → passe 2), des **deux** côtés,
puis arbre contre arbre. Le bruit est **nommé par la mesure**, pas choisi.

* Série témoin (prod `852d1a0f0e` ×2 passes, correctif v1 `784a64150b` ×2 passes,
  24 captures par arbre) : **bruit = le seul champ `.schritte[*]`** (la trace des étapes,
  qui porte des millisecondes). **Aucun champ de mise en page n'est bruité.**
* Les écarts donnés ci-dessous sont donc **exigés dans les deux passes** et hors bruit.

## 6. Ce que le correctif change AU REPOS (statuts courts, la liste telle que mon monde la rend)

Les 4 lignes de ma liste portent des statuts **courts** (`läuft heute`, `geplant` ×3).
Le défaut du propriétaire n'est donc pas à l'écran — mais le correctif, lui, agit déjà.

| largeur | mesure | prod `852d1a0f0e` | correctif v1 `784a64150b` |
|---|---|---|---|
| 390 | hauteur max de ligne | **60,6 px** | **88 px** |
| 390 | nom sur plusieurs lignes | 0 | 0 |
| 390 | disposition de la ligne | `flex` | `grid` `50px 208px 44px` |
| 390 | largeur du nom | 117–135 px | **208 px** |
| 360 | hauteur max de ligne | **82,3 px** | **88 px** |
| 360 | **nom sur plusieurs lignes** | **1** | **0** |
| 1440 | hauteur max de ligne | 59,1 px | 59,1 px |
| 1440 | nom : `white-space` / `overflow` / `text-overflow` | `normal` / `visible` / `clip` | `nowrap` / `hidden` / `ellipsis` |
| toutes | débordement horizontal de page | 0 | 0 |
| toutes | nom coupé (`…` visible) | 0 | 0 |

**Lecture, sans arrondir :**
1. **Le correctif répare quelque chose de visible même sans statut long** : à 360, un nom
   passait sur **2 lignes** (`hauteurMaxLigne` 82,3) ; avec le correctif il tient sur **1**.
2. **Il a un coût, et je le nomme** : à **390**, la ligne passe de **60,6 à 88 px**, soit
   **+27,4 px par ligne**, alors qu'aucun statut n'est long. Cause lue dans le CSS : la grille
   de `@media (max-width:599px)` place **toujours** `.mx-mst` en `grid-row:2`, donc la ligne a
   **toujours** deux rangées, statut court ou long. Sur une liste de 4 lignes : **+110 px**.
   Ce n'est pas un défaut caché, c'est un choix à assumer : je le mesure, M4 tranche.
3. À **1440** la géométrie ne bouge pas (59,1 px des deux côtés) : seules les trois propriétés
   de texte du nom changent. Aucun nom n'est coupé dans mon jeu (noms de 13 caractères).

## 7. La réserve de CTRL, prouvée dans le **paquet construit** (pas seulement dans la source)

CTRL demandait que la règle `nowrap` ne touche plus les lignes `.st`. Je l'ai vérifié
là où ça compte : dans le CSS **construit** du correctif v2, build local de `52ed64d87f`
(`dist/assets/App-Cd9KVg7y.css`). Les **6** règles issues de `stunden-zeile.css` y sont,
et **toutes les 6** portent `:not(.st)` :

```
.maapp.maapp .mx-srow:not(.st) .mx-tx b{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.maapp.maapp .mx-srow:not(.st){column-gap:…;row-gap:…;grid-template-columns:auto minmax(0,1fr) auto;display:grid}
.maapp.maapp .mx-srow:not(.st) .mx-sdt{grid-area:1/1/span 2;align-self:center}
.maapp.maapp .mx-srow:not(.st) .mx-tx{grid-area:1/2}
.maapp.maapp .mx-srow:not(.st) .mx-mst{grid-area:2/2;justify-self:start}
.maapp.maapp .mx-srow:not(.st) .mx-hh{grid-area:1/3/span 2;align-self:center}
```

Dans le build de la prod `852d1a0f0e`, **aucune** règle `.mx-srow:not(.st)` n'existe (0 occurrence
dans tous les `dist/assets/*.css`) : le correctif n'écrase donc rien d'existant, il ajoute.

Différence v1 → v2, lue dans la source : **un seul sélecteur**,
`.maapp.maapp .mx-srow .mx-tx b` → `.maapp.maapp .mx-srow:not(.st) .mx-tx b` (+ le commentaire).
C'est exactement la réserve de CTRL.

**Ce que cela ne prouve pas** : qu'une ligne `.st` se rende bien, puisque mon monde n'en
produit aucune (§ 3). La preuve par le CSS, ci-dessus, est ce que je peux donner ; la preuve
à l'écran demande une donnée que je n'ai pas.

## 8. Clair / sombre : ce que la mesure dit vraiment (et pourquoi `y` ne se lit pas seul)

J'allais écrire « la mise en page ne dépend pas du schéma ». Je l'ai mesuré avant de l'écrire,
et c'est **presque** vrai — pas tout à fait :

Sur les 4 fichiers de la série témoin, les 6 couples clair/sombre donnent le **même** relevé,
**sauf** les deux captures de `s1` à 390 et à 360, et **uniquement** sur le champ `y` des éléments.
L'écart y est un **décalage constant** dans toute la capture :

| fichier | capture | décalage `y` constant |
|---|---|---|
| prod `852d1a0f0e` | s1 · 390 | 987 px |
| prod `852d1a0f0e` | s1 · 360 | 1051 px |
| correctif v1 | s1 · 390 | 1097 px |
| correctif v1 | s1 · 360 | 1139 px |

Cause : `y` est relatif au cadre visible, et la seconde capture du couple est prise **page
défilée**. Tout le reste — `x`, largeurs, hauteurs, `display`, `grid-column`/`grid-row`,
nombre de lignes du nom, classes, agrégats — est **identique au champ près**. À 1440, les
couples sont identiques y compris `y` (pas de défilement).

**Deux conséquences, que je tiens :**
1. Le choix de ne faire les bancs **posés** (`s3`, `s4`, `s5`) qu'en **clair** est appuyé par cette
   mesure, pas par une intuition : le schéma ne change aucune grandeur de mise en page. Les bancs
   `s1`/`s2`, eux, restent en clair **et** en sombre, comme demandé.
2. **Le champ `y` ne se lit pas seul** dans une comparaison d'arbres : il additionne la position
   réelle et la position de défilement. Partout où un écart d'arbre ne porte que sur des `y`,
   je ne l'appelle pas un changement de mise en page. Les grandeurs que je lis sont `h`, `w`,
   `display`, `grid-*`, `zeilen`, `coupe`, et les agrégats.
