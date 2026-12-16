# WOCHENPLAN1215 — App.jsx, 3 lignes (15.12, hotfix:wochenplan_karten_1215 + hotfix:rund_um_die_uhr_1215)

Couche posée par d8e03c9e2f (16.12, 00:52) : **3 lignes existantes complétées, aucune ligne ajoutée** (App.jsx garde 22520 lignes),
sur des lignes qu'aucune autre couche ne touche. Déclarée après coup (16.12, pose 1216-d) : le commit ne l'avait pas inscrite dans
_patchStand.js, d'où le rouge des bancs qui reconstruisent la base d'hier. Clés AUS : l'écran d'hier. Aucun calcul de paie touché.
Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).

## Ligne 10

Les imports : `tagesDeckung` vient de lib/hotfixRundUmDieUhr1215.js (AUS : la fonction d'aujourd'hui de schichtSpuren.js, à l'octet), avec `rundUmDieUhrAn`, `zuLinieFrei` et `RundDeckung1215`.

Avant (extrait, mot pour mot) :

```js
import { zeilenBilden, spurenAnlegen, tagesDeckung, ausDerZeile, SPUREN, SPUR_CODES, ueberMitternacht } from "../lib/schichtSpuren.js"; import { abgelehntZeile, refu
```

Après :

```js
import { zeilenBilden, spurenAnlegen, ausDerZeile, SPUREN, SPUR_CODES, ueberMitternacht } from "../lib/schichtSpuren.js"; import { tagesDeckung, rundUmDieUhrAn, zuLinieFrei } from "../lib/hotfixRundUmDieUhr1215.js"; import RundDeckung1215 from "../modules/wochenplan/RundDeckung1215.jsx";   /* hotfix:rund_um_die_uhr_1215 : AUS, tagesDeckung d aujourd hui (schichtSpuren.js) à l octet */ import { abgelehntZeile, refu
```

## Ligne 6739

`zuLinie` du sommaire des lignes : clé AN, le saut ne cache plus l'en-tête sous la barre des jours ; AUS : le scrollIntoView d'hier.

Avant (extrait, mot pour mot) :

```js
ment.getElementById(linieAnker(k));if(el)el.scrollIntoView({block:"sta
```

Après :

```js
ment.getElementById(linieAnker(k));if(el&&rundUmDieUhrAn())zuLinieFrei(el);else if(el)el.scrollIntoView({block:"sta
```

## Ligne 6799

La couverture 24 Std. d'une ligne : clé AN, UN résumé replié (RundDeckung1215) ; AUS : la liste d'hier.

Avant (extrait, mot pour mot) :

```js
          {L.deckung.map(x=>x.befund.map(
```

Après :

```js
          {rundUmDieUhrAn()?<RundDeckung1215 deckung={L.deckung} tage={DAYS_S} tt={tt}/>:L.deckung.map(x=>x.befund.map(
```
