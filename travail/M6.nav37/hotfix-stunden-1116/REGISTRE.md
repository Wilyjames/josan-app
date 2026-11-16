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
| **prod du 43** | `4672bbf22b` | ce qui est en prod depuis 09:22:08Z — **le témoin de la mesure finale** |
| **fusion hotfix** | `8b2c35a640` | `52ed64d87f` fusionné sur le 43, arbre `f34665ce3d` — **ce qui partira** |

Les sections 5 à 8 portent sur le correctif mesuré **sur sa propre base** (`852d1a0f0e`), parce que
c'est là qu'il s'isole exactement. **La section 9 est la mesure qui compte pour la décision** :
la fusion `8b2c35a640` contre la prod du 43 `4672bbf22b`, deux passes chacune.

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

`read_from` de la **prod**, **540 clés**, lue le **16.11 à 07:20Z** (carte `5p0v` de M4).
**Carte déposée ici** : `carte-read-from-prod-20261116T0720Z.json`, **md5 `5aa5ab24732f`** — le
fichier de référence de CTRL, bit pour bit (réserve de `8k88`, levée).
Le fichier que le harnais lit est une **ré-sérialisation** du même contenu (md5 de fichier
`fca9dc7853fd`) : contenu **identique clé par clé**, vérifié (540 clés des deux côtés, 0 clé en
plus, 0 clé en moins, 0 valeur différente) ; md5 **canonique du contenu** (clés triées, compact) =
**`8d946037a86e`**. C'est ce md5 de contenu que je mettrai en **garde dans le harnais**, parce que
c'est le contenu qui compte, pas la mise en forme du fichier. Elle est posée SOUS les clés du banc. Ces bancs ne posent **aucune** clé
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

## 9. Le résultat, sur la FUSION contre la PROD DU 43

Arbres : prod du 43 `4672bbf22b` (paquet `index-DqPuksop.js`) contre fusion `8b2c35a640`
(arbre `f34665ce3d`, paquet `index-y_mr3GUD.js`). Deux passes par arbre, processus séparés.

### 9.0 Bruit de CETTE série, mesuré avant de lire un seul écart
Méthode à trois termes : chaque arbre contre lui-même (passe 1 → passe 2), des **deux** côtés,
puis arbre contre arbre, en n'exigeant que les écarts **stables dans les deux passes**.

* Bancs de la liste (`s1`, `s2`) : **bruit = le seul champ `.schritte[*]`** (la trace des étapes,
  qui porte des millisecondes). Aucun champ de mise en page n'est bruité.
* Bancs à pose déclarée (`s3`, `s4`, `s5`) : **bruit = 0 champ**, pas même `.schritte`.

Nombre de champs qui changent entre les deux arbres, **hors les `y`** (le `y` additionne la
position réelle et le défilement, je ne le lis jamais seul) :

| largeur | clair | sombre |
|---|---|---|
| 390 | **85** | **85** |
| 360 | **90** | **90** |
| 1440 | **12** | **12** |

Clair et sombre donnent **le même nombre** : toute la différence entre les deux schémas tient
dans les champs `y` (18 contre 20 à 390, 18 contre 20 à 360). À 1440 les 12 champs sont les trois
propriétés de texte du nom (`white-space`, `overflow`, `text-overflow`) sur les quatre lignes :
la géométrie, elle, ne bouge pas d'un pixel.

### 9.1 La liste telle que mon monde la rend (statuts COURTS) — bancs `s1`, `s2`

| largeur | prod du 43 | fusion | ce que ça dit |
|---|---|---|---|
| 390 | **60,6 px**, 0 nom sur plusieurs lignes | **88 px**, 0 | **+27,4 px par ligne**, sans qu'aucun statut soit long |
| 360 | **82,3 px**, **1** nom sur plusieurs lignes | **88 px**, **0** | +5,7 px, et le nom tient sur une ligne |
| 1440 | 59,1 px | 59,1 px | aucun changement de géométrie |
| toutes | 0 nom coupé, 0 débordement de page | idem | — |

**Le 43 ne touche pas cet écran, et c'est mesuré, pas déduit** : ces chiffres de la prod du 43 sont
au dixième de pixel ceux de la prod d'avant le 43 (`852d1a0f0e`), que j'avais mesurée séparément.
Le diff du 43 est vide sur `src/modules/maDesign2` et `src/styles.js` ; l'écran le confirme.

**Le coût est réel et je le nomme** : la grille de `@media (max-width:599px)` place **toujours**
`.mx-mst` en `grid-row:2`, donc la ligne a **toujours** deux rangées, statut court ou long.
Sur une liste de 4 lignes : **+110 px**. Accepté par M4 et nommé au propriétaire (byab) ; il reste
vérifiable ici.

### 9.2 Pose déclarée du libellé long — banc `s3`

Le libellé `zählt erst nach Prüfung` est **écrit par le banc** dans chaque `.mx-mst`
(`etatsPresents = {"zählt erst nach Prüfung": 4}`), parce que mon monde ne produit aucun `konstat`.

| largeur | prod du 43 | fusion |
|---|---|---|
| 390 | **104,1 px**, **4** noms sur plusieurs lignes | **88 px**, **0** |
| 360 | **278,1 px**, **4** noms sur plusieurs lignes | **88 px**, **0** |
| 1440 | 59,1 px, 0 | 59,1 px, 0 |

**Le défaut du propriétaire est reproduit** — sous pose — **et le correctif le supprime.**

### 9.3 Libellé long ET nom de chantier très long — banc `s4`

Deux poses : le libellé long, et un nom de chantier de **40 caractères** (un **lieu** : gare, voie — jamais une personne).

| largeur | prod du 43 | fusion |
|---|---|---|
| 390 | **256,3 px**, 4 noms empilés, **0 coupé** | **88 px**, 0 empilé, **4 coupés avec « … »** |
| 360 | **734,8 px**, 4 noms empilés, 0 coupé | **88 px**, 0 empilé, **4 coupés avec « … »** |
| 1440 | 59,1 px, rien de coupé | 59,1 px, rien de coupé |

**734,8 px contre 88 px à 360.** Et l'ellipse n'est pas qu'une propriété CSS : `nNomCoupe = 4`
veut dire que `scrollWidth > clientWidth` sur les quatre noms, donc le « … » **paraît vraiment**.
À 1440 la colonne suffit : rien n'est coupé des deux côtés.

**Le détail par ligne, à 390, est ce qu'il y a de plus parlant** — c'est la plainte du
propriétaire, chiffrée :

| | prod du 43 | fusion |
|---|---|---|
| disposition de la ligne | `flex` | `grid` `50px 208px 44px` |
| largeur de la boîte du nom | **43 px** | **208 px** |
| largeur réelle du texte | 43 px | 302 px |
| lignes occupées par le nom | **10** | **1** |
| nom coupé (« … » visible) | non | **oui** |
| hauteur de la ligne | 256,3 px | 88 px |

Quarante caractères dans **43 px sur 10 lignes** : voilà le « nom écrasé » de la capture du
propriétaire. Les quatre lignes donnent exactement les mêmes nombres, dans les deux passes.

**Et à 360, c'est pire encore** — la boîte du nom tombe à **13 px** et le texte s'étale sur
**32 lignes** (hauteur de nom 696 px, ligne de 734,8 px). Treize pixels de large : c'est
littéralement **une lettre par ligne**. Avec le correctif : 178 px, **1 ligne**, coupé avec
« … » (`scrollWidth` 302 > 178), ligne de 88 px.

Le banc `s3` (libellé long seul, nom court de 13 caractères) montre la même mécanique à moindre
échelle : à 390, boîte du nom **43 px / 3 lignes** → 208 px / 1 ligne ; à 360, **13 px / 11
lignes** → 178 px / 1 ligne.

### 9.4 Lignes `.st` — banc `s5`, la réserve de CTRL, mesurée à l'écran

Mon monde ne produit **aucune** ligne-section (`nLignesSt = 0` partout ailleurs). J'en ai donc
**fabriqué** : le banc **ajoute la classe `st`** aux quatre lignes, puis y pose le libellé long.
`nLignesSt = 4` dans les six captures. C'est une **pose déclarée**, pas une donnée.

| largeur | prod du 43 | fusion | écart |
|---|---|---|---|
| 390 | 104,1 px, 4 noms empilés | **104,1 px, 4 noms empilés** | **aucun** |
| 360 | 278,1 px, 4 noms empilés | **278,1 px, 4 noms empilés** | **aucun** |
| 1440 | 59,1 px, 0 | **59,1 px, 0** | **aucun** |

**Zéro champ d'écart** : le comparateur à quatre fichiers ne trouve **aucune** différence entre
les deux arbres sur les trois captures de `s5`, dans les deux passes (`stables=0` partout), alors
qu'il en trouve 120 à 125 par capture sur `s3` et `s4`. L'assertion A1, écrite avant les chiffres, est tenue : le
correctif n'atteint pas les lignes-sections. CTRL l'avait prouvé par **lecture du CSS** ; c'est
maintenant vrai **à l'écran** aussi — sur des lignes `.st` posées, et je ne prétends pas autre chose.

Au passage, ce que ces lignes `.st` feraient avec un libellé long : **278 px à 360**. Le correctif
les laisse ainsi **volontairement**. Si quelqu'un veut qu'elles changent, c'est un autre lot,
pas celui-ci — et il faudra d'abord une vraie ligne `.st` dans un jeu de données.

## 10. Ce que je n'ai PAS mesuré — dit en clair

1. **Le défaut réel du propriétaire.** Aucune ligne de mon monde ne porte `konstat` : le libellé
   long n'apparaît jamais de lui-même. Je l'ai **posé**. La mise en page mesurée est donc juste ;
   la question « la prod produit-elle cette ligne, et dans quel cas » n'est pas de mon ressort.
2. **Les vraies lignes `.st`.** `nLignesSt = 0` dans tout mon jeu. J'en ai **fabriqué** en posant
   la classe. Une ligne `.st` native pourrait porter d'autres enfants que ceux que je mesure.
3. **Le paquet de la prod.** Mes builds sont locaux, construits **par le harnais** avec un
   environnement de banc : `VITE_SUPABASE_*_STAGING` vers le faux hôte du harnais, et les URL de
   PRODUKTION envoyées sur `127.0.0.1:9` avec des clés bidon — **jamais une vraie clé**. Le paquet
   que je mesure n'est donc pas l'objet déployé en prod, même à sources identiques. Les relevés
   déposés ici portent l'empreinte du paquet mesuré (champ `bau.index`), pour qu'on puisse le
   vérifier au lieu de me croire. Je n'ai ouvert ni le staging ni la prod, et je n'ai posé,
   déployé, allumé rien.
4. **Les noms de chantier de mon jeu font 13 caractères.** Un nom réellement long ne traverse mon
   banc que par la pose de `s4`. Le « … » (ellipsis) ne se **voit** donc que là.
5. **Le nombre de lignes de la liste.** 4 lignes chez moi. Le coût en hauteur par ligne se
   multiplie par le nombre de lignes de la vraie liste, que je ne connais pas.

## 11. Garde E78 / `jy8p` — contrôle fait AVANT le dépôt

* Le champ `texte` d'une capture de cet écran porte **le texte entier de l'écran**, bandeau
  d'anniversaire inclus, donc **un prénom du seed**. Je l'ai vu avant de déposer, pas après.
* Les mesures déposées ici passent par `depot.py`, qui **neutralise `texte`** dans chaque relevé.
  Vérifié sur le fichier produit : **0 prénom**, et 0 occurrence des 28 noms complets du seed.
* J'ai repassé **tous** mes dépôts déjà poussés avec cette même liste de 28 noms complets :
  **aucun nom de personne**. Les seules correspondances sont des **lieux** (Güterbahnhof Karlsruhe,
  Bahnhof, Bf, Gbf, Wiesloch) et des **termes métier** (Nachtzuschlag, Ersthelfer, Einsatzplanung).
* Le nom long posé par le banc `s4` est un **lieu** (gare, voie), tiré de la même famille que les
  chantiers du seed. Jamais une personne, même fictive.
* Les noms servant au contrôle ont été passés **en argument**, jamais écrits dans un fichier.

## 12. Une erreur de méthode de ma part, et ce que j'en ai tiré

Entre 09:34Z et 09:58Z j'ai perdu une série entière. Je l'écris ici parce qu'un registre de
mesure qui cache ses ratés ne vaut rien.

**Ce que j'ai fait** : pour gagner quatre minutes, j'ai construit les deux `dist` moi-même avec
`npm run build`, et **en parallèle**, au lieu de laisser le harnais les construire (`--neu-bauen`).

**Ce que ça a cassé** : le harnais construit avec un environnement de build que le banc exige —
`VITE_SUPABASE_URL_STAGING` vers son faux hôte, `VITE_SUPABASE_KEY_STAGING`, et les URL de
PRODUKTION envoyées sur `127.0.0.1:9` avec des clés bidon. Sans cela l'app s'ouvre très bien
(0 requête en 4xx/5xx, 0 erreur de console, bandeau « STAGING · TEST » présent), mais **après
l'ouverture de session la coque MA ne monte jamais** : elle parle à un dos que le harnais ne
simule pas. Chaque capture mourait sur `page.waitForFunction: Timeout 120000ms exceeded`,
en 2 minutes, sans image ni mesure.

**Ce que ça n'était pas** : ni un défaut du 43 (son écart avec la prod ne touche que 11 fichiers,
aucun du démarrage), ni un défaut du correctif, ni une panne de machine — le vieux `dist` de
`852d1a0f0e`, inchangé, a rendu une capture juste dans le même environnement, à la même minute.

**Une fausse alerte que j'ai levée puis retirée moi-même** : voyant que le `dist` de ma garde
CSS/nav portait `index-DqPuksop.js` quand un build frais du **même sha** donnait
`index-CJ6DBRZy.js`, j'ai signalé à M6 que cette garde avait peut-être mesuré autre chose que le
43. C'est faux, et la cause est la même : **deux environnements de build**. Le reflog du worktree
le confirme (créé à 08:10Z sur `4672bbf22b`, jamais déplacé). La garde CSS/nav a bien mesuré le 43.

**Les deux corrections d'outil, faites avant de relancer :**
1. **chaque relevé porte l'empreinte du paquet mesuré** (`bau: { dist, index: [...] }`). Mes
   dépôts antérieurs ne disaient pas sur quel build ils portaient : c'était un trou réel ;
2. **une capture qui échoue dit pourquoi** : le `catch` garde les 20 dernières lignes de console
   et les 20 dernières requêtes REST. Un `fehler: Timeout` nu ne se diagnostique pas.
