# VORSPEICHERN — App.jsx, 2 lignes (14.12, AUTO-KOMM, audit AUTO-GELD #90 « Wirkung vor dem Speichern »)

Fiche : docs/schalter/concept-impakt-vor-speichern-1214.md. **Changement minimal**, deux lignes existantes, aucune ligne neuve
(App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas). Couche déclarée après Z1R7 dans `_patchStand.js`,
sur deux lignes qu'AUCUNE autre couche ne touche (l.265 et l.10948 ; les lignes de Z1R7, 266 et 10947, restent intactes).
Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).
Clé `concept:impakt_vor_speichern_1214` : AUS, `WirkungVorab` rend `null` (rien rendu, rien calculé). Le chemin d'écriture du
Wochenplan ne change pas (décision DOK, voie B). Aucun calcul de paie touché.

## Ligne 265

L'import de `WirkungVorab` (zwillingRegler/vorSpeichern/WirkungVorab.jsx), en fin de l'import de BilanzWoche. Le `;` final de cet
import devient ` ;` suivi de l'import (même forme que Z1WIRKUNG l.525).

Avant (extrait, mot pour mot) :

```js
BilanzWoche.jsx";
```

Après :

```js
BilanzWoche.jsx" ; import WirkungVorab from "../modules/zwillingRegler/vorSpeichern/WirkungVorab.jsx";
```

## Ligne 10948

Le volet « Vor dem Speichern » en tête de la ligne qui suit « + Mitarbeiter » (l.10947, Z1R7), avant le commentaire JSX du
tiroir (U1.3), sous la même condition `!nurLesen` que le bouton. `week`, `bi`, `d` : ceux de la ligne (PlanEdit).

Avant (extrait, mot pour mot) :

```js
            {/* U1.3
```

Après :

```js
            {!nurLesen&&<WirkungVorab week={week} bi={bi} d={d}/>}{/* U1.3
```
