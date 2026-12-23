# ZWSTEUERUNG — App.jsx, 2 lignes (23.12, compte 4 Z2, clé `zwilling:nach_planspiel_1223`)

L'écran neuf « Zwilling-Steuerung » (fiche docs/schalter/zwilling-nach-planspiel-1223.md) derrière l'entrée du menu qui existe
déjà. Fichier sous arbitrage : **changement minimal**, deux lignes existantes, aucune ligne neuve (App.jsx garde 22520 lignes).
Couche posée **après Z1LUECKEN**, sur deux de ses lignes : chaque « avant » est un extrait de l'« après » de Z1LUECKEN.

Clé AUS : la même page qu'hier (`ReglerAnsicht`) est chargée ; elle ne lit pas la prop `meinsAuf`.

## Ligne 225

La page se choisit au chargement du morceau : clé AN l'écran neuf, sinon celle d'hier. Un seul des deux morceaux est chargé.

Avant (extrait, mot pour mot) :

```js
const ZwillingReglerAnsicht=faul(()=>import("../modules/zwillingRegler/etape7/ReglerSeite.jsx").then(
```

Après :

```js
import { steuerungNeuAn } from "../modules/zwillingNeu/steuerung/schalter.js"; const ZwillingReglerAnsicht=faul(()=>steuerungNeuAn()?import("../modules/zwillingNeu/steuerung/Eingang.jsx"):import("../modules/zwillingRegler/etape7/ReglerSeite.jsx").then(
```

## Ligne 6130

La porte vers « Mein digitaler Zwilling » (« Was auf mich wartet ») : le même `go` que le menu, donc les mêmes droits.

Avant (extrait, mot pour mot) :

```js
<ZwillingReglerAnsicht/>
```

Après :

```js
<ZwillingReglerAnsicht meinsAuf={()=>go("mein_zwilling")}/>
```
