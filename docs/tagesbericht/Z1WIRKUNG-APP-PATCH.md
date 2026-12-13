# Z1WIRKUNG — App.jsx, 2 lignes (13.12, Z1 ligne 202 ⑤ « Wirkung dieser Änderung »)

Rapport : docs/z1-rapports/q11-perf-1213.md §13. Fichier sous arbitrage : **changement minimal**, deux lignes existantes,
aucune ligne neuve (App.jsx garde 22520 lignes ; les numéros des autres couches ne bougent pas). Couche posée **après F5B**,
sur deux lignes qu'aucune autre couche ne touche. Chaque extrait « après » ne contient pas l'« avant » (_patchStand.js).
Clé `zwilling:plan_wirkung_1213` : AUS, `planWirkungMerken` rend tout de suite (rien retenu, rien monté, rien lu) — le
chemin d'écriture est celui d'hier, à l'octet (updateWeek → wocheAendern → porte Kontingent → saveWeekDebounced, 400 ms).
Aucun calcul de paie touché.

## Ligne 525

L'import de `planWirkungMerken` (lib/planung/planWirkung.js), à côté de l'import de `wochenIndex`. Le `;` final devient
` ;` suivi de l'import.

Avant (extrait, mot pour mot) :

```js
"../modules/schale/wochenziel.js";
```

Après :

```js
"../modules/schale/wochenziel.js" ; import { planWirkungMerken } from "../lib/planung/planWirkung.js";   /* Z1 ligne 202 ⑤ (13.12) : « Wirkung dieser Änderung », clé zwilling:plan_wirkung_1213 (AUS : rien) */
```

## Ligne 2410

`updateWeek` : APRÈS `saveWeekDebounced(w)` (inchangé, même ordre), l'ancienne et la nouvelle semaine sont annoncées au
bandeau ; `zurueck: updateWeek` est le même chemin, que « Rückgängig » rejoue avec l'ancienne valeur. Le `;` après
`saveWeekDebounced(w)` devient `,` (même instruction, même ordre d'évaluation).

Avant (extrait, mot pour mot) :

```js
weeks[ix]=w;saveWeekDebounced(w);
```

Après :

```js
weeks[ix]=w;saveWeekDebounced(w),planWirkungMerken({i,alt:d.weeks[ix],neu:w,zurueck:updateWeek});
```
