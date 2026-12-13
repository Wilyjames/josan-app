# Z1MODULBAND — App.jsx, 2 lignes (13.12, Z1 étape 5, clé `zwilling:modul_band_1213`)

La bande Zwilling en tête de chaque écran de module (fiche docs/schalter/zwilling-modul-band-1213.md). Fichier sous
arbitrage : **changement minimal**, deux lignes existantes, aucune ligne neuve (App.jsx garde 22520 lignes ; les numéros
des autres couches ne bougent pas). Couche posée **après RECHNUNGNR**, sur deux lignes qu'aucune autre couche ne touche. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).

Clé AUS : `ZwillingModulBand` rend `null` (aucun nœud) ; l'écran est celui d'hier.

## Ligne 80

L'import du composant, à côté de l'import de `VerbundenPanel` (le même morceau que la coque : aucun morceau neuf, MAX_ASSETS
gardé). Le `;` final devient ` ;` suivi de l'import.

Avant (extrait, mot pour mot) :

```js
"../modules/smart/components/VerbundenPanel.jsx";
```

Après :

```js
"../modules/smart/components/VerbundenPanel.jsx" ; import ZwillingModulBand from "../modules/zwillingRegler/etape5/ZwillingModulBand.jsx";   /* Z1 étape 5 (13.12) : la bande Zwilling sur chaque écran, clé zwilling:modul_band_1213 (AUS : rien rendu) */
```

## Ligne 5683

La bande se monte juste après la bande du Ressort, avec la vue, le profil, la file (`menueWelt`), le menu (`allow`) et
`go`.

Avant (extrait, mot pour mot) :

```js
<ZentraleBand view={view} nav={NAV} go={go}/>{view==="lage"&&
```

Après :

```js
<ZentraleBand view={view} nav={NAV} go={go}/><ZwillingModulBand view={view} drole={drole} welt={menueWelt} ansichten={allow} go={go}/>{view==="lage"&&
```
