# RECHNUNGNR — App.jsx, 3 lignes (06.12, M10-L, mission 21 point 4 ; « oui de principe » de M3, inbox/M10 06:00Z)

Audit des circuits du 04.12 (équipe B), défaut transmis B2 T1. Statistik : retirer la Nr. d'un Kasten (`setKasten` avec une
Nr. vide) déclenche, par `auditZuordnung`, la cascade `rechnungRepository.aufheben` **sans** `nr`. Sur un Kasten dont la Nr.
vient du plan (aucune entrée `state:rechnungzuordnung`), la porte sort muette : aucun Verlauf, alors que l'écran efface la Nr.

Clé client `ln:rechnung_aufheben_nr_1206` (fiche docs/schalter/ln-rechnung-aufheben-nr-1206.md, la même que le Postfach).
Clé AUS : l'objet passé à `aufheben` est celui d'hier, clé par clé ; `altNr` est lue et transmise mais jamais utilisée.
Rien n'est rendu : l'écran AUS est celui d'hier à l'octet.

Couche posée **après MEINZWILLING**, sur trois lignes qu'aucune autre couche ne touche. Ce ne sont pas des lignes neuves :
App.jsx garde 22520 lignes. Chaque extrait « après » est construit pour ne pas contenir l'« avant » (_patchStand.js).
Le « oui » final de M3 se donne hunk par hunk à la pose.

## Ligne 17071

La cascade de `auditZuordnung` (retrait) : sous la clé AN, la Nr. retirée de la cible (`z.altNr`) part avec l'appel.

Avant (extrait, mot pour mot) :

```js
grund:"In der Statistik manuell entfernt"});
```

Après :

```js
grund:"In der Statistik manuell entfernt",...((()=>{try{return schalterAn("ln:rechnung_aufheben_nr_1206");}catch{return false;}})()&&clean(z.altNr||"")?{nr:clean(z.altNr)}:{})});   /* M10-L 06.12 (B2 T1) : AN = la Nr. retirée part (Verlauf + motif) ; AUS = l'appel d'hier · rot-g 10.12 : la clé lue sous try/catch, comme chaque schalterAn d'App.jsx (banc t41 ④) — une carte illisible vaut AUS */
```

(rot-g, 10.12 : l'« après » suit la ligne vivante — la lecture de la clé passe sous try/catch, banc t41 ④ ; l'« avant » ne change pas.)

## Ligne 17347

En tête de `setKasten`, l'ancienne Nr. du Kasten est lue dans `data` AVANT `updateWeek` (lecture seule).

Avant (extrait, mot pour mot) :

```js
(r,nr)=>{if(!updateWeek)
```

Après :

```js
(r,nr)=>{const altNr=clean((((data.weeks[r.wi]||{}).blocks||[])[r.bi]||{}).rechnr||"");if(!updateWeek)
```

## Ligne 17353

La cible donnée à `auditZuordnung` porte l'ancienne Nr.

Avant (extrait, mot pour mot) :

```js
title:r.title}],clean(nr));
```

Après :

```js
title:r.title,altNr}],clean(nr));
```

Contrôle : `npx vitest run --maxWorkers=2 src/__tests__/m10-b-transmis-1206/app-rechnung-aufheben-nr.test.js src/modules/tagesbericht/__tests__/app-kopplung.test.js` ; `_patchStand` : « gesetzt », 0 fehler ; `basisSha256` inchangé.
