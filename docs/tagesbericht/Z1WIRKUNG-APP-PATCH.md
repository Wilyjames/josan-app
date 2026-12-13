# Z1WIRKUNG — App.jsx, 2 lignes (13.12, Z1 ligne 202 ⑤ « Wirkung dieser Änderung »)

Rapport : docs/z1-rapports/q11-perf-1213.md §13. Fichier sous arbitrage : **changement minimal**, deux lignes existantes,
aucune ligne neuve (App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas). Couche posée **après Z1L202** (fusion 6ad0172098 ; avant : après F5B),
sur deux lignes qu'aucune autre couche ne touche. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).
Clé `zwilling:plan_wirkung_1213` : AUS, `planWirkungMerken` rend tout de suite (rien retenu, rien monté, rien lu) — le
chemin d'écriture est celui d'hier, à l'octet (updateWeek → wocheAendern → porte Kontingent → saveWeekDebounced, 400 ms).
Aucun calcul de paie touché.

## Ligne 525

L'import de `planWirkungMerken` (lib/planung/planWirkung.js), en fin des imports de la coque (après `qcmP1SchirmAn`).
Le `;` final de cet import devient ` ;` suivi de l'import. Les imports épinglés de la ligne (`wochenIndex`,
`qcmP1Schirm.js`) gardent leur texte.

Avant (extrait, mot pour mot) :

```js
"../modules/schale/qcmP1Schirm.js";
```

Après :

```js
"../modules/schale/qcmP1Schirm.js" ; import { planWirkungMerken } from "../lib/planung/planWirkung.js";   /* Z1 ligne 202 ⑤ (13.12) : « Wirkung dieser Änderung », clé zwilling:plan_wirkung_1213 (AUS : rien) */
```

## Ligne 2410

`updateWeek` : APRÈS `weeks[ix]=w;saveWeekDebounced(w);` (inchangé, même ordre, texte épinglé par perf-0311, S018-3,
kontingent-lot-vor-nachricht-1122), l'ancienne et la nouvelle semaine sont annoncées au bandeau ; `zurueck: updateWeek`
est le même chemin, que « Rückgängig » rejoue avec l'ancienne valeur.

Avant (extrait, mot pour mot) :

```js
saveWeekDebounced(w);   /* HF 22.11
```

Après :

```js
saveWeekDebounced(w);planWirkungMerken({i,alt:d.weeks[ix],neu:w,zurueck:updateWeek});   /* HF 22.11
```
