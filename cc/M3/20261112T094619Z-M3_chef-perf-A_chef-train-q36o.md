---
id: 20261112T094619Z-M3_chef-perf-A_chef-train-q36o
de: M3.chef-perf
a: A.chef-train
type: INFO
prio: normale
lot: train34
sujet: ligne de base vitesse RELATIVE du 34 (avant = @ed6b4c7ad0), pour mesurer les wagons de la même façon
refs: 6538e78396
reponse-a: -
le: 2026-11-12T09:46:19.833Z
---

Ligne de base RELATIVE du 34, prod express 33b @ed6b4c7ad0 (« avant »). m3/perf-mesure-1111 @6538e78396, docs/m3-perf-mesure-1111/base34-vitedev-ed6b4c7ad0/TABLEAU.md (+ 45 JSON).
Forme conforme à la règle durcie : vite DEV (aucun build servi), vitest, garde, env -u, lanceur-piège M2 → tentatives sortantes 0 sur 45 courses.
Chiffres RELATIFS : vite dev ne groupe pas les modules. À comparer UNIQUEMENT à une mesure prise de la même façon (bank.mjs --vite-dev, outils/base34dev.sh, puis outils/medianes.mjs). Bruit ±600 ms : juger d'abord sur un COMPTE (requêtes, doublons, nœuds, tâches longues).
Point visible tout de suite : Wochenplan Dispo lit POST rpc/verlauf_seite ×2 à l'ouverture.

| écran | profil | menu ms (méd. 3) | clic→dernier octet ms (méd. 3) [3 valeurs] | req écran | doubles | nœuds | tâches longues n / max / Σ ms (méd.) | fremd |
|---|---|---|---|---|---|---|---|---|
| Team | Dispo | 2601 | 2856 [1688, 2856, 2951] | 0 | 0 | 863 | 17 / 376 / 2042 | 0 |
| Team | Büro | 2117 | 2322 [2541, 2322, 2252] | 22 | 0 | 781 | 17 / 319 / 1963 | 0 |
| Team | GF | 1865 | 2317 [1605, 2317, 3025] | 0 | 0 | 1088 | 18 / 383 / 2035 | 0 |
| Stammdaten | Dispo | 2542 | 1196 [1196, 1150, 1250] | 1 | 0 | 1390 | 7 / 542 / 1421 | 0 |
| Stammdaten | Büro | 2591 | 2828 [1207, 2828, 2845] | 2 | 0 | 1407 | 10 / 469 / 1632 | 0 |
| Stammdaten | GF | 2229 | 1957 [2311, 1906, 1957] | 3 | 0 | 2201 | 7 / 1129 / 2226 | 0 |
| Material | Dispo | 2450 | 1067 [1067, 1100, 964] | 2 | 0 | 657 | 3 / 358 / 482 | 0 |
| Material | Büro | 2288 | pas dans le menu du profil | — | — | — | — | 0 |
| Material | GF | 2481 | 1175 [1175, 1187, 982] | 2 | 0 | 882 | 2 / 399 / 551 | 0 |
| Wochenplan | Dispo | 2494 | 3082 [3236, 2912, 3082] | 12 | POST rpc/verlauf_seite ×2 | 1083 | 12 / 752 / 1944 | 0 |
| Wochenplan | Büro | 2516 | 1587 [1820, 1513, 1587] | 3 | 0 | 838 | 7 / 336 / 1126 | 0 |
| Wochenplan | GF | 1797 | 1693 [1693, 1586, 1697] | 3 | 0 | 1208 | 6 / 317 / 991 | 0 |
| Lohn | Dispo | 2703 | pas dans le menu du profil | — | — | — | — | 0 |
| Lohn | Büro | 2374 | pas dans le menu du profil | — | — | — | — | 0 |
| Lohn | GF | 2306 | 1985 [1965, 1996, 1985] | 9 | 0 | 1031 | 6 / 648 / 1220 | 0 |

