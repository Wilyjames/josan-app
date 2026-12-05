# MEINZWILLING — App.jsx, 2 lignes (05.12, M40-R17, arbitrage M3 13:20Z, voie A)

« Mein digitaler Zwilling » (clé `zwilling:mein_zwilling_1205`, fiche docs/schalter/zwilling-mein-zwilling-1205.md) :
l'écran se monte par le **morceau existant** `../modules/tagesbericht/index.js`, à la demande. Il n'y a aucun import en dur
de `components/` et aucun morceau neuf : MAX_ASSETS 140 est gardé.

Clé AUS : la vue `mein_zwilling` n'est ni dans le menu ni dans la navigation (tagesbericht/schalter.js), donc
`<MeinZwilling/>` ne se monte jamais. Le morceau n'est chargé que si la vue l'est, ce qui fait aucun chargement visible.

Couche posée **après MOBILB**, sur deux lignes qu'aucune autre couche ne touche. Ce ne sont pas des lignes neuves :
App.jsx garde 22520 lignes et les numéros cités par les autres couches ne bougent pas. Chaque extrait « après » est
construit pour ne pas contenir l'« avant », afin que la couche se lise sans ambiguïté (_patchStand.js).

## Ligne 719

La déclaration des écrans chargés à la demande : `MeinZwilling` s'ajoute **dans la même déclaration `const`** que
`SchwarzesBrett`. Le `;` final devient `,MeinZwilling=…;`.

Avant (extrait, mot pour mot) :

```js
SchwarzesBrett.jsx"));
```

Après :

```js
SchwarzesBrett.jsx")),MeinZwilling=faul(()=>import("../modules/tagesbericht/index.js").then((m)=>({default:m.MeinZwilling})));
```

## Ligne 6129

La fin du commentaire JSX de la vue précédente. L'expression de la vue se loge **dans le même conteneur**, après le
commentaire : `{/* … */view==="mein_zwilling"&&<MeinZwilling/>}`. Hors de la vue, l'expression vaut `false` et ne rend
rien, comme le conteneur d'hier.

Avant (extrait, mot pour mot) :

```js
Nur Dispo/Leitung. */}
```

Après :

```js
Nur Dispo/Leitung. */view==="mein_zwilling"&&<MeinZwilling/>}
```

Contrôle : `npx vitest run --maxWorkers=1 src/modules/tagesbericht/__tests__/app-kopplung.test.js src/modules/tagesbericht/__tests__/mein-zwilling-1205.test.jsx src/__tests__/m10-mein-zwilling-1205` ; `_patchStand` : « gesetzt », 0 fehler ; `basisSha256` = celui de la prod 2a6dfe85c4, inchangé.
