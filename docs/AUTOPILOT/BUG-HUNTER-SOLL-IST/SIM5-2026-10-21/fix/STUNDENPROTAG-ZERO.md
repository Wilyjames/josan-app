# `stundenProTag: 0` est une saisie, pas une absence

> Décision déléguée. Trou mesuré par Lohn (`acb92faff`, non joignable depuis mes
> branches — j'ai donc vérifié la ligne sur la source primaire plutôt que de
> reprendre un rapport que je ne peux pas lire).

## Le trou, et il tient en un opérateur

`src/modules/lohn/nachweis.js` l.1183, avant :

```js
jeTag(s.von, s.bis, (iso) => out.push({ datum: iso, kuerzel: "UP", stunden: +s.stundenProTag || stundenProTag }));
```

`stundenProTag` est le paramètre par défaut de `kategorienAusDaten` (l.1153),
qui vaut **8**. Et `||` ne distingue pas `0` de « rien » : `+0 || 8` → **8**.
Une Schulung dont la durée est **saisie à 0 h/jour** se payait donc la journée
du contrat.

## Ce n'est pas une ambiguïté de la maison — ses deux producteurs tranchent

C'est le point qui rend le remède évident, et le banc le prouve **sur leur
source** au lieu de l'affirmer :

| | où | ce qu'il dit |
|---|---|---|
| **la porte** | `verwaltung/logic.js:700-701` | la borne basse est `+x.stundenProTag >= 0` — **zéro est permis**. Le n°469 l'écrit : « une journée de formation dure entre **rien** et vingt-quatre heures » |
| **le magasin** | `verwaltung/repository.js:1798` | `s.stundenProTag == null \|\| String(s.stundenProTag).trim() === "" ? null : +s.stundenProTag` — **`null` pour vide, `0` pour un zéro saisi** ; et le commentaire : « Vide = la journée du contrat […] ; saisie = ce que la formation dure, **et la paie la suit** » |

Les deux producteurs tiennent la différence. Le consommateur la perdait. Le
remède n'est donc pas d'inventer une règle : c'est d'appliquer **au
consommateur le test que le magasin applique déjà**.

## Le remplacement, une ligne pour une ligne

```js
stunden: s.stundenProTag == null || String(s.stundenProTag).trim() === ""
  || !Number.isFinite(+s.stundenProTag) ? stundenProTag : +s.stundenProTag
```

Le test est **celui du magasin, repris tel quel** — une seule question, posée
une fois (leçon n°275), et surtout pas un troisième dialecte de « vide » dans
une maison qui en a déjà un.

`nachweis.js` : **1373 lignes avant, 1373 après.** Le fichier est cité **149
fois** par numéro de ligne dans `docs`, dont **20 fois la seule l.211** — rien
n'est inséré, une ligne est remplacée sur place.

## `Number.isFinite` n'est pas de la décoration

C'est le piège de ce correctif, et il mérite d'être nommé : **l'ancien `||`
était juste par accident sur deux cas**, et un remède naïf les aurait cassés.

| saisie | ancien `+s \|\| 8` | remède naïf `== null ? 8 : +s` | le remède posé |
|---|---|---|---|
| `0` | **8** ✗ | `0` ✓ | `0` ✓ |
| `""` | `8` ✓ | **0** ✗ | `8` ✓ |
| `"   "` | `8` ✓ | **0** ✗ | `8` ✓ |
| `"abc"` | `8` ✓ | **NaN** ✗ | `8` ✓ |
| `null` / absent | `8` ✓ | `8` ✓ | `8` ✓ |
| `4` / `"6"` | `4` / `6` ✓ | ✓ | ✓ |

Les cas ⑤ et ⑥ du banc gardent ces deux replis. Ils étaient **verts avant le
correctif** : c'est justement ce qu'il faut prouver avant de toucher la ligne.

## Une interaction vérifiée plutôt que supposée : le plancher de 8 h

Une journée UP à 0 h pourrait-elle être rattrapée par le plancher
(« toute journée travaillée de 8 h ou moins se paie 8 h », `MINDEST_PFLICHT_AB`) ?
**Non, et c'est mesuré** : `nachweis.js:640` n'appelle `mindestJeTag` que sur
`zeilen.filter((z) => z.art === "einsatz")`. Une ligne de catégorie n'est pas un
`einsatz`. Cela recoupe la règle écrite, qui dit elle-même
« catégories (Urlaub/Krank) et Büro n'entrent pas »
(`fix/FEATURE-ISTZEITEN-VOLET4-PLANCHER.md`). Le 0 reste 0.

## Rouge d'abord, et les gardes déjà vertes

```
 × ① LE TROU : une durée saisie à 0 h/jour ne doit pas se payer la journée du contrat
 × ⑦ une saisie en TEXTE numérique est une durée — le magasin en écrit
 × ⑧ `kategorienVerlauf` hérite du même jugement — il délègue, il ne recopie pas
 × ⑨ LA MAISON DISTINGUE DÉJÀ LES DEUX CAS — prouvé sur ses deux producteurs
 Test Files  1 failed (1)      Tests  4 failed | 6 passed (10)
```

Après : **10/10 vert.** Le cas ⑩ garde l'invariant du fichier par son acte —
1374 éléments de ligne, et les **trois lignes les plus citées** relues là où les
documents les citent (l.211, l.571, l.491).

Le cas ⑧ compte : `kategorienVerlauf` (l.1251) **délègue** à
`kategorienAusDaten` (l.1281) au lieu de recopier la boucle, donc le correctif
l'atteint sans un mot de plus. S'il avait recopié, il y aurait eu deux trous et
je n'en aurais bouché qu'un.

## La réserve du commit est levée : les voisins sont verts

`a0a535e20` a été poussé en disant que la suite voisine tournait encore et que
ce qu'elle révélerait serait à moi. Elle est revenue :

```
 Test Files  285 passed (285)
      Tests  3333 passed (3333)
```

`src/modules/lohn` + `src/modules/verwaltung` + `src/modules/durchfuehrung` —
c'est-à-dire les **consommateurs** de `kategorienAusDaten` **et les deux
producteurs** du champ. Aucune journée de catégorie ailleurs ne comptait sur les
8 h que `||` posait.

## Aucun libellé, donc aucune langue

Le correctif ne pose **aucun texte** : il change un nombre d'heures. Il n'y a
donc rien à traduire, et je le dis pour qu'on ne cherche pas cinq langues
absentes.
