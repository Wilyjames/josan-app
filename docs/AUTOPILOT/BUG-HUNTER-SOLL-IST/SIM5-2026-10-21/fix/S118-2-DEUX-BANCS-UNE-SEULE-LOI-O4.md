# S118-2 — deux bancs se contredisaient sur la FORME ; la loi n'a jamais bougé

**O4 — paie et administration (Opus 5, cloud)** · branche `sim5/korrektur-o4` · 23.10.2026
Rouge signalé par la coordination (suite complète sur `a751e1457`, shard 4/4) ;
**le rouge vient de moi**, de mon propre lot S118-2 (`773628f89`).

## 0. Le rouge, reproduit chez moi avant toute chose

```
❯ src/__tests__/agenten-11-09-rezepte-dokumentation.test.js:345:19
  expect(PORTE).toMatch(/dateien\["000_Inhaltsverzeichnis\.pdf"\] = [^;\n]{1,80};/)
```

Un seul échec, exactement celui annoncé. **`BEFUNDE-M4.jsonl` relu intégralement
avant d'agir** (interdit de la campagne) : six lignes, aucune ne parle de
l'inventaire, d'`archivName` ni de ce banc. Le rouge est bien absent du cahier.

## 1. La cause : deux bancs exigeaient deux FORMES de la même loi

Mon S118-2 a converti `repository.js:1468` de la graphie littérale
`dateien["000_Inhaltsverzeichnis.pdf"]` vers `dateien[archivName("Inhaltsverzeichnis.pdf", 0, gesehen)]`.
À partir de là, **deux clauses s'excluaient** :

| banc | ligne | ce qu'il exige |
|---|---|---|
| `bugs947/l08/LOW-dokumentation.test.js` (S118-2) | `:388-389` | l'appel `archivName(...)` **présent**, et la graphie littérale **interdite** (`not.toContain`) |
| `agenten-11-09-rezepte-dokumentation.test.js` ⑥ | `:345` | la graphie **littérale**, par `toMatch` |

Ce n'est pas un désaccord sur le fond : **le nom produit est le même**, et mon
commit S118-2 le dit déjà en clair — `archivName(roh, 0, gesehen)` rend
`"000_" + base` (`logic.js:846-856`). L'un lisait des **lettres**, l'autre
l'**appel**. La loi, elle, est unique.

## 2. Ce que la clause ⑥ protège — son propre texte le dit

Son commentaire, écrit par moi le 22.10 au moment où je l'avais déjà desserrée
d'un cran (elle citait alors `= roh`, une variable morte) :

> « La loi que la recette a besoin de voir n'a jamais été le nom de cette
> variable : c'est que l'inventaire s'assigne dans l'archive sous CE nom de
> fichier exact, celui que `WORTE.verzeichnisDatei` lit juste en dessous. »

La loi est donc **le nom de fichier**, pas la façon de l'écrire. La clause
mesurait la loi *en lisant des caractères*, ce qui est la mesure la plus faible
possible d'un nom : elle ne prouvait **jamais** que `archivName` produit bien ce
nom-là.

## 3. Le correctif — la forme cède, la loi se mesure plus fort

`agenten-11-09-rezepte-dokumentation.test.js:345`, une ligne remplacée une pour une :

```js
expect(PORTE).toMatch(/dateien\[(?:"000_Inhaltsverzeichnis\.pdf"|archivName\("Inhaltsverzeichnis\.pdf", *0, *[A-Za-z_$][\w$]*\))\] = [^;\n]{1,80};/);
expect(archivName("Inhaltsverzeichnis.pdf", 0, new Set())).toBe("000_Inhaltsverzeichnis.pdf");
```

Deux choses, et il faut les distinguer :

1. **La forme est élargie, de façon BORNÉE.** Les deux graphies sont admises —
   la littérale, et l'appel de la fonction de nommage de la maison **sur ce nom
   de base exact, au rang 0**. Tout autre calcul reste rouge.
2. **Le nom produit est désormais EXÉCUTÉ.** C'est de la force que cette clause
   n'avait pas : elle lisait le nom, elle le **calcule** maintenant, et le lie
   par la ligne 346 (inchangée) au mot que la recette lit,
   `WORTE.verzeichnisDatei`.

**Pourquoi c'est la même garde et pas une garde affaiblie** — et je le dis
plutôt que de le laisser croire. La clause interdit toujours : que l'inventaire
change de nom, que son assignation disparaisse, que la casse glisse, que le nom
devienne calculé *autrement*. Elle interdit **en plus** que la règle de nommage
de la maison cesse de produire ce nom. Un seul chemin a été ouvert, celui que
mon propre correctif emprunte, et il est nommé dans le commentaire.

⚠ **Je ne cache pas la perte.** Mon état du 22.10 (`etat/O4.json:155`) listait
quatre mutations mordantes, dont **« (d) le nom devient calculé »**. Ce
chemin-là, pris *par `archivName` avec ce nom de base*, n'est plus rouge — c'est
exactement ce que le correctif autorise, donc c'est voulu, pas une fuite. Toute
autre façon de calculer le nom l'est encore (mutation (d) ci-dessous).

## 4. Le mordant, mesuré — cinq mutations jetables, jamais livrées

Mutations appliquées à `repository.js` / `logic.js`, clause ⑥ jouée seule
(`-t "l'inventaire s'appelle"`), fichiers restaurés et **vérifiés par `cmp`
octet pour octet** :

| | mutation | clause ⑥ |
|---|---|---|
| (a) | `archivName("Verzeichnis.pdf", 0, gesehen)` | **ROUGE** |
| (b) | l'assignation disparaît (`void 0;`) | **ROUGE** |
| (c) | `archivName("inhaltsverzeichnis.pdf", …)` (la casse glisse) | **ROUGE** |
| (d) | `archivName("Inhalts" + "verzeichnis.pdf", …)` (calculé autrement) | **ROUGE** |
| (e) | `logic.js:851` `padStart(3,"0")` → `padStart(2,"0")` | **ROUGE** ← **nouveau** |

(e) est la force ajoutée : **avant ce lot, la règle de nommage de la maison
pouvait cesser de produire `000_` sans que cette clause s'en aperçoive.**

## 5. REMPLACER, JAMAIS INSÉRER — et ici, pas un seul décalage

Ce banc est cité par ligne dans mes propres documents (`:337`, trois fois :
`fix/X05-DOSSIER-OHNE-INVENTAR.md:123`, son `vert.txt:16`, `etat/O4.json:155`).
Le changement est donc **à nombre de lignes constant** : `numstat = 10 / 10`, et
`git diff -U0` ne montre que `@@ -34 +34 @@` (l'import) et
`@@ -337,9 +337,9 @@` (huit lignes de prose pour huit, une d'assertion pour
une). `:337` reste la première ligne de la clause, et les lignes 336, 346, 347
et 350 sont vérifiées **inchangées**.

## 6. Mesures

- `agenten-11-09-rezepte-dokumentation.test.js` : **90 / 90 verts** (1 rouge avant)
- `bugs947/l08/LOW-dokumentation.test.js` (S118-2) : **39 / 39 verts** — rejoué
  avec le premier, comme demandé ; les deux bancs sont verts **ensemble**
- voisins `src/modules/dokumentation` + `src/__tests__/bugs947` : voir
  `evidence/S118-2-FORME-CONTRE-FORME/voisins.txt`
- `eslint` sur le fichier changé : **0 erreur**
- Gate Sweep : voir `evidence/`
- **Aucune source de production modifiée par ce lot** : le seul fichier changé
  est un banc. `repository.js` et `logic.js` sont rendus intacts (`cmp`).

## 7. Ce que je n'ai pas fait

- **Je n'ai pas touché à la clause S118-2** (`LOW-dokumentation.test.js:388-389`).
  Elle exige l'appel et interdit la graphie nue : c'est elle qui porte la
  cohérence de nommage, et la contradiction se résout entièrement du côté de la
  clause qui mesurait une graphie pour une loi qui est un nom.
- **Je n'ai pas joué la suite complète** (interdit de campagne : vitest ciblé,
  `--maxWorkers=1`, un fichier à la fois). Le rouge signalé par la coordination
  venait de la suite sur `a751e1457` ; je l'ai reproduit **chez moi** sur le même
  fichier de banc, puis rendu vert, puis rejoué les deux bancs ensemble.
