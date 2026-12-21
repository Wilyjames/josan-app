# V394 — App.jsx, 5 lignes (13.12, ligne 394 « Verlauf ehrlich »)

Lot V394 (z1/v394-verlauf-1213, 48482a6821 et 9244e8294d, CONFORME chez t6, rapport 03b373b785). Couche déclarée à la
fusion (Z1 FUSION) : **5 lignes existantes modifiées, aucune ligne ajoutée** (App.jsx garde 22520 lignes), posée après
Z1WIRKUNG, sur des lignes qu'aucune autre couche ne touche. Clé `zwilling:verlauf_ehrlich_1213` : AUS, les helpers rendent
l'entrée telle quelle (`fuelPrognoseEhrlich(pg) === pg`, `anomalieBasisReicht() === true`, pas de champ `verlauf`) — les écrans
d'hier, à l'octet. Aucun calcul de paie touché. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).

## Ligne 418

L'import de `fuelPrognoseEhrlich` et `anomalieBasisReicht` (modules/kraftstoff/prognoseVerlauf.js), glissé dans la ligne d'imports de Kraftstoff.

Avant (extrait, mot pour mot) :

```js
gic.js"; import KraftstoffWaecht
```

Après :

```js
gic.js"; import { fuelPrognoseEhrlich, anomalieBasisReicht } from "../modules/kraftstoff/prognoseVerlauf.js"; import KraftstoffWaecht
```

## Ligne 15263

La Prognose de Kraftstoff passe par `fuelPrognoseEhrlich` : clé AUS, l'objet rendu est celui d'hier, à l'octet.

Avant (extrait, mot pour mot) :

```js
fuelPrognose(data,fuelwk,week&&week.tag);if(!pg)ret
```

Après :

```js
fuelPrognoseEhrlich(fuelPrognose(data,fuelwk,week&&week.tag));if(!pg)ret
```

## Ligne 15277

Sous la Prognose : « Noch zu wenig Verlauf » quand moins de 3 semaines calculées (clé AN) ; AUS : la phrase d'hier.

Avant (extrait, mot pour mot) :

```js
        {!pg.hatBasis
```

Après :

```js
        {pg.verlauf?<div className="hint" style={{marginTop:"var(--sp-2)"}} data-verlauf-ehrlich="zu_wenig">{tt(pg.verlauf.text)}</div>:!pg.hatBasis
```

## Ligne 15286

Le badge « Anomalie + » ne s'allume que si la base de comparaison suffit (`anomalieBasisReicht`, AUS : toujours vrai).

Avant (extrait, mot pour mot) :

```js
rec&&avg>0&&r.rec.km>avg
```

Après :

```js
rec&&avg>0&&anomalieBasisReicht(known.length)&&r.rec.km>avg
```

## Ligne 15718

Material, Baustelle sans historique suffisant : « Noch zu wenig Verlauf » (clé AN) ; AUS : la phrase d'hier.

Avant (extrait, mot pour mot) :

```js
           {!vs.length&&
```

Après :

```js
           {vs.verlauf?<div className="hint" data-verlauf-ehrlich={vs.verlauf.kein?"kein":"zu_wenig"}>{tt(vs.verlauf.text)}</div>:!vs.length&&
```
