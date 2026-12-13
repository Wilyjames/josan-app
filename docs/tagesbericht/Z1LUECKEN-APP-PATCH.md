# Z1LUECKEN — App.jsx, 3 lignes (13.12, Z1 étapes 6 et 7, clés `zwilling:ablauf_kontrolle_1213` et `zwilling:regler_1213`)

Les manques des étapes 6 et 7 (fiches docs/schalter/zwilling-ablauf-kontrolle-1213.md et docs/schalter/zwilling-regler-1213.md). Fichier sous arbitrage : **changement
minimal**, trois lignes existantes, aucune ligne neuve (App.jsx garde 22520 lignes ; les numéros des autres couches ne
bougent pas). Couche posée **après Z1MODULBAND**, sur trois lignes qu'aucune autre couche ne touche. Chaque extrait
« après » ne contient pas l'« avant » (_patchStand.js).

Clés AUS : `Vorausblick` rend `null` (la prop vaut `null`) ; l'entrée « Regler » n'est jamais dans le menu et
`ReglerAnsicht` rend `null`. L'écran est celui d'hier.

## Ligne 225

Les deux imports : la clé de l'étape 6 (lue au rendu de `Dispo`) et la page « Regler », à la demande (`faul`, aucun
morceau sur le chemin critique). Posés avant le commentaire de fin de la ligne.

Avant (extrait, mot pour mot) :

```js
illingWocheSchalter.js";   /* SMART CH9
```

Après :

```js
illingWocheSchalter.js"; import { kontrolleAn as zwillingVorausblickAn } from "../modules/zwillingRegler/etape6/kontrolle.js"; /* Z1 étape 6 (13.12) : Vorausblick, clé zwilling:ablauf_kontrolle_1213 */ const ZwillingReglerAnsicht=faul(()=>import("../modules/zwillingRegler/etape7/ReglerSeite.jsx").then((m)=>({default:m.ReglerAnsicht}))); /* Z1 étape 7 (13.12) : la page « Regler » du menu (chefin, master), clé zwilling:regler_1213 */   /* SMART CH9
```

## Ligne 5697

Les sources du Vorausblick, données à la Lage (`LageSchirm`) par `Dispo` : le plan, les Stammdaten, Verfügbarkeit,
Anträge, Qualifikationen, la Verwaltung (Dokumente). Clé AUS : `null`, rien n'est calculé.

Avant (extrait, mot pour mot) :

```js
s.id:null)}/><CockpitMetier
```

Après :

```js
s.id:null)} vorausblick={zwillingVorausblickAn()?()=>({weeks:data&&data.weeks,sd:data&&data.stammdaten,verf:props.verf,antraege:props.antraege,qualis:props.qualis,vw:vwAssistent}):null}/><CockpitMetier
```

## Ligne 6130

La vue `zwilling_regler` (entrée « Regler » du menu, Geschäftsführung et Administrator ; `tagesberichtMenue`) ; toute
autre vue : l'expression d'hier.

Avant (extrait, mot pour mot) :

```js
{view==="notation"&&<Stellung
```

Après :

```js
{view==="zwilling_regler"?<ZwillingReglerAnsicht/>:view==="notation"&&<Stellung
```
