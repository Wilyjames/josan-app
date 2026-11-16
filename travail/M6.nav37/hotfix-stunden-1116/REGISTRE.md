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
