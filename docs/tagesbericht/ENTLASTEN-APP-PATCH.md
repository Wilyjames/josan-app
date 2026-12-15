# ENTLASTEN — App.jsx, 2 lignes (15.12, hotfix:entlasten_1215)

Couche du couloir U (reprise/u-1215) : **2 lignes existantes complétées, aucune ligne ajoutée** (App.jsx garde 22520 lignes),
posée après V394, sur des lignes qu'aucune autre couche ne touche. Clé `hotfix:entlasten_1215` : AUS, le registre des blocs
repliés est vide et `faltenOeffnenFuer` ne fait rien (rend 0) — l'écran d'hier, à l'octet. Aucun calcul de paie touché.
Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js). Fiche : docs/schalter/hotfix-entlasten-1215.md.

## Ligne 523

L'import de `faltenOeffnenFuer` (lib/hotfixEntlasten1215.js), glissé dans la ligne d'imports de DispoFalten, avant le commentaire.

Avant (extrait, mot pour mot) :

```js
zwillingBlase.js"; // 06.11
```

Après :

```js
zwillingBlase.js"; import { faltenOeffnenFuer } from "../lib/hotfixEntlasten1215.js"; // 06.11
```

## Ligne 4686

`zumAnker` du Wochenplan : un bloc replié qui porte l'ancre s'ouvre d'abord (clé AN) ; AUS : registre vide, rien.

Avant (extrait, mot pour mot) :

```js
      const el=document.querySelector
```

Après :

```js
      faltenOeffnenFuer(a);const el=document.querySelector
```
